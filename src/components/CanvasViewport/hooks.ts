import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	useSyncExternalStore,
	type ChangeEvent,
	type PointerEvent,
	type RefObject,
} from "react"
import { EMPTY_SIZE, TEXT_PADDING } from "common/constant"
import { CANVAS_MARGIN } from "./constant"
import { writeSettings } from "common/settings"
import {
	coalescedPoints,
	discardFrame,
	drawThumbnail,
	fittedBox,
	modifiersOf,
	paneOffset,
	pointOf,
	resizedDocument,
	screenToImage,
	thumbnailBox,
	thumbToImage,
	visibleRect,
} from "./common"
import { getCursor, reportCursor, subscribeCursor } from "engine/cursor"
import { getOverlayState, subscribeOverlay } from "engine/overlay"
import { paint } from "engine/PaintEngine"
import { useAppDispatch } from "store/hooks"
import { zoomAround } from "store/slices/viewSlice"
import type { OverlayState, Size } from "types/engine.types"
import type {
	Point,
	Rect,
	ToolId,
	ZoomDirection,
	ZoomFocus,
} from "types/store.types"
import type {
	CanvasPointerEvent,
	HandlePosition,
	NativePointer,
	PointerBatch,
	RulerOrientation,
	ThumbnailCorner,
} from "./types"

/**
 * live handle drag, kept in a ref to stop pointer moves re-rendering
 */
interface ResizeSession {
	pointerId: number
	handle: HandlePosition
	/**
	 * where the pointer went down, in client pixels
	 */
	start: Point
	/**
	 * the paper the drag has reached, committed when the pointer lifts
	 */
	size: Size
}

interface ThumbnailResize {
	corner: ThumbnailCorner
	/**
	 * the width the panel stands at, which the drag carries on from
	 */
	width: number
	doc: Size
	/**
	 * the largest the panel may grow, which the drawing area sets
	 */
	max: Size
	onResize: (width: number) => void
}

/**
 * live thumbnail grip drag, kept in a ref to stop pointer moves re-rendering
 */
interface ThumbnailResizeSession {
	pointerId: number
	/**
	 * where the pointer went down, in client pixels
	 */
	start: Point
	/**
	 * the width the grip began at, and the one it has reached
	 */
	width: number
	next: number
}

/**
 * live text box drag, kept in a ref to stop pointer moves re-rendering
 */
interface TextDragSession {
	pointerId: number
	start: Point
	/**
	 * the corner the box sat at when the drag began, in image pixels
	 */
	origin: Point
}

const HAS_RAW_POINTER =
	typeof window !== "undefined" && "onpointerrawupdate" in window

/**
 * wheel travel in pixels that counts as one notch. a mouse sends a whole
 * notch at a time; a trackpad pinch sends many small ones that add up here.
 */
const WHEEL_NOTCH = 50

const THUMBNAIL_PULL: Record<ThumbnailCorner, Point> = {
	nw: { x: -1, y: -1 },
	ne: { x: 1, y: -1 },
	se: { x: 1, y: 1 },
	sw: { x: -1, y: 1 },
}

/**
 * the engine draws outside react, and this is often enough to follow a stroke
 * without costing a frame of it
 */
const THUMBNAIL_INTERVAL_MS = 100

/**
 * keeps the engine's surface in step with the document and the viewport.
 * the engine owns the canvas bitmaps, react only sets their css size
 */
export function useSurface(width: number, height: number) {
	const baseRef = useRef<HTMLCanvasElement>(null)
	const previewRef = useRef<HTMLCanvasElement>(null)
	const overlayRef = useRef<HTMLCanvasElement>(null)
	const paneRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const base = baseRef.current
		const preview = previewRef.current
		const overlay = overlayRef.current
		if (!base || !preview || !overlay) return

		paint.attach({ base, preview, overlay })
		return () => paint.detach()
	}, [])

	useEffect(() => {
		paint.resizeDocument({ width, height })
	}, [width, height])

	// it follows the pane rather than the document
	useEffect(() => {
		const pane = paneRef.current
		if (!pane) return

		const observer = new ResizeObserver(entries => {
			const box = entries[entries.length - 1]?.contentRect
			if (!box) return
			paint.surface.resizeOverlay({ width: box.width, height: box.height })
		})
		observer.observe(pane)
		return () => observer.disconnect()
	}, [])

	return { baseRef, previewRef, overlayRef, paneRef }
}

/**
 * tells the engine what the viewport shows. a large picture, or one zoomed far
 * in, keeps only that part in the dom, and a scroll has to carry the window
 */
export function useVirtualView(
	viewportRef: RefObject<HTMLDivElement>,
	zoom: number,
) {
	useEffect(() => {
		const el = viewportRef.current
		if (!el) return

		const report = () => {
			const scroll = { x: el.scrollLeft, y: el.scrollTop }
			const size = { width: el.clientWidth, height: el.clientHeight }
			paint.surface.setView(visibleRect(scroll, size, zoom), zoom)
		}

		report()
		el.addEventListener("scroll", report, { passive: true })
		const observer = new ResizeObserver(report)
		observer.observe(el)

		return () => {
			el.removeEventListener("scroll", report)
			observer.disconnect()
		}
	}, [viewportRef, zoom])
}

/**
 * a move must not re-render the app. memoized to keep one handler identity
 */
export function usePointerTools(
	zoom: number,
	paneRef: RefObject<HTMLDivElement>,
	previewRef: RefObject<HTMLCanvasElement>,
) {
	const batch = useRef<PointerBatch>({
		points: [],
		mods: { secondary: false, shift: false, alt: false, ctrl: false },
		frame: null,
		pointerId: null,
		penActive: false,
		pressure: null,
		rect: null,
	})

	const tools = useMemo(() => {
		const draw = () => {
			const held = batch.current
			held.frame = null
			if (!held.points.length) return

			paint.update(held.points, held.mods)
			held.points = []
		}
		const discard = () => {
			const held = batch.current
			if (held.frame !== null) cancelAnimationFrame(held.frame)
			held.frame = null
			held.points = []
			held.pointerId = null
			held.pressure = null
			held.rect = null
		}

		/**
		 * the positions of one event, queued for the frame that draws them
		 */
		const sample = (e: NativePointer, rect: DOMRect) => {
			const held = batch.current
			const points = coalescedPoints(e, rect, zoom, held)
			held.points.push(...points)
			held.mods = modifiersOf(e)
			if (held.frame === null) held.frame = requestAnimationFrame(draw)
		}

		/**
		 * a palm on the tablet is a touch beside a pen, and draws nothing
		 */
		const rejected = (e: NativePointer | CanvasPointerEvent) =>
			batch.current.penActive && e.pointerType === "touch"

		/**
		 * an event from a finger that joined a gesture another pointer owns
		 */
		const foreign = (e: CanvasPointerEvent) =>
			batch.current.pointerId !== null &&
			batch.current.pointerId !== e.pointerId

		return {
			/**
			 * chromium reports between frames, ahead of the next pointermove
			 */
			raw: (e: NativePointer) => {
				const held = batch.current
				const rect = held.rect
				if (
					!rect ||
					!paint.isDrawing ||
					rejected(e) ||
					held.pointerId !== e.pointerId
				) {
					return
				}

				sample(e, rect)
			},

			props: {
				onPointerDown: (e: CanvasPointerEvent) => {
					if ((e.button !== 0 && e.button !== 2) || rejected(e)) return

					discard()
					const held = batch.current
					held.pointerId = e.pointerId
					held.penActive = e.pointerType === "pen"
					held.rect = e.currentTarget.getBoundingClientRect()
					e.currentTarget.setPointerCapture(e.pointerId)
					paint.begin(pointOf(e, zoom, held), modifiersOf(e))
				},
				onPointerMove: (e: CanvasPointerEvent) => {
					if (rejected(e)) return

					const held = batch.current
					const rect = e.currentTarget.getBoundingClientRect()
					const drawing = paint.isDrawing && !foreign(e)
					// a raw listener has already queued these positions
					const points =
						drawing && HAS_RAW_POINTER
							? []
							: coalescedPoints(e.nativeEvent, rect, zoom, held)
					const at =
						points[points.length - 1] ??
						screenToImage(
							e.clientX,
							e.clientY,
							rect,
							zoom,
							paint.surface.viewBox,
						)
					reportCursor(at)
					paint.hover(at, paneOffset(e, paneRef))
					if (!drawing || !points.length) return

					held.points.push(...points)
					held.mods = modifiersOf(e)
					if (held.frame === null) held.frame = requestAnimationFrame(draw)
				},
				onPointerUp: (e: CanvasPointerEvent) => {
					if (rejected(e) || foreign(e)) return

					discardFrame(batch.current)
					draw()
					const held = batch.current
					paint.end(pointOf(e, zoom, held), modifiersOf(e))
					held.pointerId = null
					held.penActive = false
					held.pressure = null
					held.rect = null
				},
				onPointerCancel: () => {
					discard()
					batch.current.penActive = false
					paint.cancel()
				},
				onPointerLeave: () => {
					paint.hover(null, null)
					if (!paint.isDrawing) reportCursor(null)
				},
				// right-drag paints color 2, which the context menu would interrupt
				onContextMenu: (e: CanvasPointerEvent) => e.preventDefault(),
			},
		}
	}, [zoom, paneRef, previewRef])

	useEffect(() => {
		const canvas = previewRef.current
		if (!canvas || !HAS_RAW_POINTER) return

		const onRaw = (e: Event) => tools.raw(e as NativePointer)
		canvas.addEventListener("pointerrawupdate", onRaw)
		return () => canvas.removeEventListener("pointerrawupdate", onRaw)
	}, [tools, previewRef])

	return tools.props
}

export function useZoomFocus(focus: ZoomFocus | null) {
	const viewportRef = useRef<HTMLDivElement>(null)

	useLayoutEffect(() => {
		const el = viewportRef.current
		if (!el || !focus) return

		const anchor = focus.anchor ?? {
			x: el.clientWidth / 2,
			y: el.clientHeight / 2,
		}
		el.scrollLeft = focus.x * focus.zoom + CANVAS_MARGIN - anchor.x
		el.scrollTop = focus.y * focus.zoom + CANVAS_MARGIN - anchor.y
	}, [focus])

	return viewportRef
}

/**
 * Ctrl+wheel, or Cmd+wheel, steps the zoom about the pixel under the pointer.
 */
export function useWheelZoom(
	viewportRef: RefObject<HTMLDivElement>,
	zoom: number,
) {
	const dispatch = useAppDispatch()

	useEffect(() => {
		const el = viewportRef.current
		if (!el) return

		let travel = 0
		const onWheel = (e: WheelEvent) => {
			if (!e.ctrlKey && !e.metaKey) return

			e.preventDefault()
			// a wheel reporting in lines or pages is a notch on its own
			const notch = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? WHEEL_NOTCH : 1
			travel += e.deltaY
			if (Math.abs(travel) < notch) return

			const direction: ZoomDirection = travel < 0 ? "in" : "out"
			travel = 0
			const rect = el.getBoundingClientRect()
			const anchor = { x: e.clientX - rect.left, y: e.clientY - rect.top }
			const at = {
				x: (el.scrollLeft + anchor.x - CANVAS_MARGIN) / zoom,
				y: (el.scrollTop + anchor.y - CANVAS_MARGIN) / zoom,
			}
			dispatch(zoomAround({ direction, at, anchor }))
		}

		el.addEventListener("wheel", onWheel, { passive: false })
		return () => el.removeEventListener("wheel", onWheel)
	}, [viewportRef, zoom, dispatch])
}

/**
 * guidance one tool drew must not outlive the switch to another
 */
export function useOverlayReset(tool: ToolId) {
	useEffect(() => paint.clearOverlay(), [tool])
}

/**
 * holds what is typed in the text box and hands it to the engine, which keeps
 * it until something bakes it. the box follows the text down as it grows
 */
export function useTextBox(zoom: number) {
	const ref = useRef<HTMLTextAreaElement>(null)
	const [value, setValue] = useState("")

	const onChange = useCallback(
		(e: ChangeEvent<HTMLTextAreaElement>) => {
			setValue(e.target.value)
			paint.setTextValue(e.target.value)

			// scrollHeight is screen pixels and the box is image ones
			const el = ref.current
			if (el) {
				paint.growTextBox(Math.ceil(el.scrollHeight / zoom) + TEXT_PADDING * 2)
			}
		},
		[zoom],
	)

	return { ref, value, onChange }
}

/**
 * drags the open text box by the band around it.
 * one dispatch per pointer move would re-render the app
 */
export function useTextBoxDrag(box: Rect, zoom: number) {
	const session = useRef<TextDragSession | null>(null)

	const onPointerDown = useCallback(
		(e: PointerEvent<HTMLDivElement>) => {
			// a click on the text itself belongs to the textarea, not to the band
			if (e.target !== e.currentTarget || e.button !== 0) return

			// keeps the caret in the textarea while the border is dragged
			e.preventDefault()
			session.current = {
				pointerId: e.pointerId,
				start: { x: e.clientX, y: e.clientY },
				origin: { x: box.x, y: box.y },
			}
			e.currentTarget.setPointerCapture(e.pointerId)
		},
		[box.x, box.y],
	)

	const onPointerMove = useCallback(
		(e: PointerEvent<HTMLDivElement>) => {
			const drag = session.current
			if (!drag || drag.pointerId !== e.pointerId) return

			paint.moveTextBox(
				drag.origin.x + (e.clientX - drag.start.x) / zoom,
				drag.origin.y + (e.clientY - drag.start.y) / zoom,
			)
		},
		[zoom],
	)

	const onPointerUp = useCallback((e: PointerEvent<HTMLDivElement>) => {
		if (session.current?.pointerId === e.pointerId) session.current = null
	}, [])

	return {
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onPointerCancel: onPointerUp,
	}
}

/**
 * drags the paper's edge. a size per move would redraw the app
 */
export function useDocumentResize(doc: Size, zoom: number) {
	const previewRef = useRef<HTMLDivElement>(null)
	const session = useRef<ResizeSession | null>(null)

	const show = useCallback(
		(size: Size | null) => {
			const el = previewRef.current
			if (!el) return

			el.style.display = size ? "block" : "none"
			if (!size) return

			el.style.width = `${size.width * zoom}px`
			el.style.height = `${size.height * zoom}px`
		},
		[zoom],
	)

	const onPointerDown = useCallback(
		(handle: HandlePosition) => (e: PointerEvent<HTMLElement>) => {
			if (e.button !== 0) return

			e.currentTarget.setPointerCapture(e.pointerId)
			session.current = {
				pointerId: e.pointerId,
				handle,
				start: { x: e.clientX, y: e.clientY },
				size: doc,
			}
			show(doc)
		},
		[doc, show],
	)

	const onPointerMove = useCallback(
		(e: PointerEvent<HTMLElement>) => {
			const drag = session.current
			if (!drag || drag.pointerId !== e.pointerId) return

			drag.size = resizedDocument(drag.handle, doc, {
				x: (e.clientX - drag.start.x) / zoom,
				y: (e.clientY - drag.start.y) / zoom,
			})
			show(drag.size)
		},
		[doc, zoom, show],
	)

	const onPointerUp = useCallback(
		(e: PointerEvent<HTMLElement>) => {
			const drag = session.current
			if (!drag || drag.pointerId !== e.pointerId) return

			session.current = null
			show(null)
			paint.resizeCanvas(drag.size)
			// the size the user chose by hand outlives the document
			writeSettings({ pageSize: drag.size })
		},
		[show],
	)

	return {
		previewRef,
		handleProps: (handle: HandlePosition) => ({
			onPointerDown: onPointerDown(handle),
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
		}),
	}
}

/**
 * keeps the thumbnail painted and lets its frame scroll the viewport. neither
 * the timer nor a drag goes through react
 */
export function useThumbnail(
	zoom: number,
	scrollRef: RefObject<HTMLDivElement>,
	box: Size,
) {
	const ref = useRef<HTMLCanvasElement>(null)

	const draw = useCallback(() => {
		const target = ref.current?.getContext("2d")
		const scroller = scrollRef.current
		if (target && scroller) drawThumbnail(target, scroller, zoom, box)
	}, [zoom, scrollRef, box])

	// a resize empties the bitmap, and waiting for the next tick to fill it blinks
	useLayoutEffect(draw, [draw])

	useEffect(() => {
		const timer = setInterval(draw, THUMBNAIL_INTERVAL_MS)

		return () => clearInterval(timer)
	}, [draw])

	const scrollTo = useCallback(
		(e: PointerEvent<HTMLCanvasElement>) => {
			const scroller = scrollRef.current
			const fit = fittedBox(paint.surface.documentSize, box)
			if (!scroller || !fit) return

			const rect = e.currentTarget.getBoundingClientRect()
			const at = thumbToImage(
				{ x: e.clientX - rect.left, y: e.clientY - rect.top },
				paint.surface.documentSize,
				fit,
			)
			scroller.scrollLeft =
				at.x * zoom + CANVAS_MARGIN - scroller.clientWidth / 2
			scroller.scrollTop =
				at.y * zoom + CANVAS_MARGIN - scroller.clientHeight / 2
		},
		[zoom, scrollRef, box],
	)

	return {
		ref,
		onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
			e.currentTarget.setPointerCapture(e.pointerId)
			scrollTo(e)
		},
		onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
			if (e.buttons) scrollTo(e)
		},
	}
}

/**
 * the visible drawing area, which is as large as the thumbnail may ever grow
 */
export function usePaneSize(scrollRef: RefObject<HTMLDivElement>): Size {
	const [size, setSize] = useState<Size>(EMPTY_SIZE)

	useLayoutEffect(() => {
		const pane = scrollRef.current
		if (!pane) return

		const measure = () =>
			setSize({ width: pane.clientWidth, height: pane.clientHeight })
		const watch = new ResizeObserver(measure)
		watch.observe(pane)
		measure()

		return () => watch.disconnect()
	}, [scrollRef])

	return size
}

export function useThumbnailResize({
	corner,
	doc,
	max,
	width,

	onResize,
}: ThumbnailResize) {
	const session = useRef<ThumbnailResizeSession | null>(null)

	return {
		onPointerDown: (e: PointerEvent<HTMLElement>) => {
			if (e.button !== 0) return

			e.currentTarget.setPointerCapture(e.pointerId)
			session.current = {
				pointerId: e.pointerId,
				start: { x: e.clientX, y: e.clientY },
				width,
				next: width,
			}
		},
		onPointerMove: (e: PointerEvent<HTMLElement>) => {
			const drag = session.current
			if (!drag || drag.pointerId !== e.pointerId) return

			// each grip enlarges the panel when dragged away from its own corner
			const pull = THUMBNAIL_PULL[corner]
			const byX = (e.clientX - drag.start.x) * pull.x
			const byY = doc.height
				? ((e.clientY - drag.start.y) * pull.y * doc.width) / doc.height
				: 0

			drag.next = thumbnailBox(
				doc,
				drag.width + (Math.abs(byX) > Math.abs(byY) ? byX : byY),
				max,
			).width
			onResize(drag.next)
		},
		onPointerUp: (e: PointerEvent<HTMLElement>) => {
			const drag = session.current
			if (!drag || drag.pointerId !== e.pointerId) return

			session.current = null
			writeSettings({ thumbnailWidth: drag.next })
		},
	}
}

/**
 * the red mark Paint runs along both rulers at the pointer. the position goes
 * straight onto the node, which keeps a pointer move out of react's hands
 */
export function useRulerAlignment(orientation: RulerOrientation, zoom: number) {
	const markerRef = useRef<HTMLDivElement>(null)
	const scaleRef = useRef<SVGSVGElement>(null)

	useLayoutEffect(() => {
		const marker = markerRef.current
		const scale = scaleRef.current
		const ruler = marker?.parentElement
		const canvas = ruler?.closest(".canvas")
		const viewport = canvas?.querySelector(".canvas__viewport")
		const frame = canvas?.querySelector<HTMLElement>(".canvas__frame")
		if (!marker || !scale || !ruler || !viewport || !frame) return
		let origin = 0
		const translate = (pos: number) =>
			orientation === "h" ? `translateX(${pos}px)` : `translateY(${pos}px)`

		const move = () => {
			const at = getCursor()
			if (!at) {
				marker.style.display = "none"
				return
			}

			const pos = (orientation === "h" ? at.x : at.y) * zoom + origin
			marker.style.display = "block"
			marker.style.transform = translate(pos)
		}

		const align = () => {
			const paper = frame.getBoundingClientRect()
			const edge = ruler.getBoundingClientRect()
			origin =
				orientation === "h"
					? paper.left + frame.clientLeft - edge.left
					: paper.top + frame.clientTop - edge.top
			scale.style.transform = translate(origin - CANVAS_MARGIN)
			move()
		}
		const observer = new ResizeObserver(align)
		observer.observe(viewport)
		observer.observe(frame)
		observer.observe(ruler)
		viewport.addEventListener("scroll", align, { passive: true })
		const unsubscribe = subscribeCursor(move)
		align()

		return () => {
			observer.disconnect()
			viewport.removeEventListener("scroll", align)
			unsubscribe()
		}
	}, [orientation, zoom])

	return { markerRef, scaleRef }
}

/**
 * a drag has to redraw them without dispatching on every pointer move
 */
export function useOverlayState(): OverlayState {
	return useSyncExternalStore(subscribeOverlay, getOverlayState)
}
