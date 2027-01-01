import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type PointerEvent as ReactPointerEvent,
	type RefObject,
} from "react"
import {
	canUseCamera,
	captureFrame,
	openCamera,
	stopCamera,
	wasRefused,
} from "common/camera"
import { stemOf } from "common/format"
import { printLayout } from "common/print"
import { writeSettings } from "common/settings"
import { documentName } from "store/common"
import {
	clampDragOffset,
	clampRgba,
	clampScale,
	clampSkew,
	fromChannels,
	fromHsl,
	fromPixels,
	levelAt,
	linkedValue,
	scaleOf,
	toneAt,
	toPixels,
	wholeOf,
	within,
} from "./common"
import { imageObjectUrl } from "engine/codec"
import { hexToRgba, rgbaToHex } from "engine/color"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { setMonochrome } from "store/slices/docSlice"
import { closeDialog } from "store/slices/uiSlice"
import type { EmptyVoid, PrintLayout } from "types/common.types"
import type { RGBA, Size, WinHsl } from "types/engine.types"
import type { ImageFormat } from "types/store.types"
import type {
	ColorMode,
	DragBase,
	EditColorsValue,
	Point,
	ResizeUnit,
	SizeUnit,
} from "./types"

/**
 * live drag state, kept in a ref to stop pointer moves from re-rendering
 */
interface DragSession {
	pointerId: number
	start: Point
	origin: Point
	base: DragBase
}

/**
 * what the Save As dialog collects before it hands over to the picker
 */
interface SaveAsForm {
	name: string
	format: ImageFormat
	quality: number
	setName: (name: string) => void
	setFormat: (format: ImageFormat) => void
	setQuality: (quality: number) => void
}

/**
 * the sheet the preview draws, with the picture already encoded for it
 */
interface PrintPreview {
	/**
	 * object url of the whole picture, empty until it has been encoded
	 */
	src: string
	layout: PrintLayout
	doc: Size
}

/**
 * the live camera behind the From camera dialog
 */
interface CameraSession {
	videoRef: RefObject<HTMLVideoElement>
	/**
	 * translation key of what went wrong, or null while all is well
	 */
	errorKey: string | null
	/**
	 * true once a frame is running, which is what arms the Capture button
	 */
	ready: boolean
	capture: EmptyVoid
}

/**
 * what the dialog does with the frame it just took
 */
type CameraCapture = (blob: Blob) => void

interface EditColorsForm extends EditColorsValue {
	hex: string
	setHsl: (next: Partial<WinHsl>) => void
	setRgb: (next: Partial<RGBA>) => void
	/**
	 * a click in the hue field, as fractions across it and down it
	 */
	pickTone: (across: number, down: number) => void
	/**
	 * a click down the luminance bar
	 */
	pickLevel: (down: number) => void
	pick: (hex: string) => void
}

/**
 * a click or drag anywhere in a color field, as fractions of its box
 */
type FieldPick = (across: number, down: number) => void

/**
 * what Image Properties collects; only OK hands it to the engine
 */
interface ImagePropertiesForm {
	unit: SizeUnit
	colors: ColorMode
	width: number
	height: number
	setUnit: (unit: SizeUnit) => void
	setColors: (mode: ColorMode) => void
	setWidth: (value: number) => void
	setHeight: (value: number) => void
	apply: () => void
}

/**
 * what Resize and Skew collects; only OK hands it to the engine
 */
interface ResizeSkewForm {
	unit: ResizeUnit
	horizontal: number
	vertical: number
	ratio: boolean
	skewH: number
	skewV: number
	setUnit: (unit: ResizeUnit) => void
	setHorizontal: (value: number) => void
	setVertical: (value: number) => void
	setRatio: (on: boolean) => void
	setSkewH: (value: number) => void
	setSkewV: (value: number) => void
	apply: () => void
}

const NO_OFFSET: Point = { x: 0, y: 0 }

/**
 * the quality slider runs on whole percent and only jpeg and webp read it
 */
const DEFAULT_QUALITY = 92

/**
 * what a dialog may hand the keyboard to, which is what Tab cycles through
 */
const FOCUSABLE =
	"button, input, select, textarea, summary, [href], [tabindex]:not([tabindex='-1'])"

/**
 * lets a dialog be dragged by its title bar. offset is a transform delta, leaving
 * the overlay free to center the dialog on open with nothing measured first
 */
export function useDialogDrag() {
	const dialogRef = useRef<HTMLDivElement>(null)
	const session = useRef<DragSession | null>(null)
	const [offset, setOffset] = useState<Point>(NO_OFFSET)

	const onPointerDown = useCallback(
		(e: ReactPointerEvent<HTMLDivElement>) => {
			const dialog = dialogRef.current
			// ignore secondary buttons, and let the close button keep its click
			if (
				!dialog ||
				e.button !== 0 ||
				(e.target as HTMLElement).closest("button")
			)
				return

			const rect = dialog.getBoundingClientRect()
			session.current = {
				pointerId: e.pointerId,
				start: { x: e.clientX, y: e.clientY },
				origin: offset,
				base: {
					left: rect.left - offset.x,
					top: rect.top - offset.y,
					width: rect.width,
					height: rect.height,
				},
			}
			e.currentTarget.setPointerCapture(e.pointerId)
		},
		[offset],
	)

	const onPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
		const drag = session.current
		if (!drag || drag.pointerId !== e.pointerId) return

		const raw = {
			x: drag.origin.x + (e.clientX - drag.start.x),
			y: drag.origin.y + (e.clientY - drag.start.y),
		}
		setOffset(
			clampDragOffset(raw, drag.base, {
				width: window.innerWidth,
				height: window.innerHeight,
			}),
		)
	}, [])

	const onPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
		if (session.current?.pointerId === e.pointerId) session.current = null
	}, [])

	return {
		dialogRef,
		offset,
		handleProps: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
		},
	}
}

/**
 * Tab wraps at either end, Enter confirms, Escape cancels,
 * and whatever was focused before gets focus back
 */
export function useDialogFocus(dialogRef: RefObject<HTMLElement>) {
	const dispatch = useAppDispatch()

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return

		const opener = document.activeElement as HTMLElement | null
		const reachable = () =>
			[...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
				el => !el.hasAttribute("disabled") && el.getClientRects().length > 0,
			)
		const footerButtons = () =>
			[
				...dialog.querySelectorAll<HTMLButtonElement>(
					".dialog__footer .dialog__btn",
				),
			].filter(button => !button.disabled)

		reachable()[0]?.focus()

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				// the canvas listens for Escape as well, and must not also act
				e.preventDefault()
				e.stopPropagation()
				const buttons = footerButtons()
				buttons[buttons.length - 1]?.click()
				return
			}
			if (e.key === "Enter" || e.code === "NumpadEnter") {
				const target = e.target
				if (
					target instanceof Element &&
					target.closest("button, select, a, summary")
				) {
					e.stopPropagation()
					return
				}
				e.preventDefault()
				e.stopPropagation()
				const button = footerButtons().find(btn =>
					btn.classList.contains("dialog__btn--primary"),
				)
				button && button?.click()
				return
			}
			if (e.key !== "Tab") return

			const items = reachable()
			const edge = e.shiftKey ? items[0] : items[items.length - 1]
			if (!items.length || document.activeElement !== edge) return

			e.preventDefault()
			;(e.shiftKey ? items[items.length - 1] : items[0]).focus()
		}

		dialog.addEventListener("keydown", onKeyDown)
		return () => {
			dialog.removeEventListener("keydown", onKeyDown)
			opener?.focus()
		}
	}, [dialogRef, dispatch])
}

/**
 * the sheet behind Print preview. the picture is encoded once, while the
 * layout is worked out again on every change Page setup makes
 */
export function usePrintPreview(): PrintPreview {
	const setup = useAppSelector(s => s.print)
	const width = useAppSelector(s => s.doc.width)
	const height = useAppSelector(s => s.doc.height)
	const [src, setSrc] = useState("")

	useEffect(() => {
		const image = paint.readDocument()
		if (!image) return

		let url = ""
		let live = true
		void imageObjectUrl(image).then(next => {
			url = next
			if (live) setSrc(next)
			else URL.revokeObjectURL(next)
		})

		return () => {
			live = false
			if (url) URL.revokeObjectURL(url)
		}
	}, [])

	const doc = { width, height }
	return { src, doc, layout: printLayout(doc, setup) }
}

/**
 * runs the camera for as long as the dialog is open. the stream is stopped on
 * the way out, or the light beside the lens stays on over the whole session
 */
export function useCamera(onCapture: CameraCapture): CameraSession {
	const videoRef = useRef<HTMLVideoElement>(null)
	const streamRef = useRef<MediaStream | null>(null)
	const [errorKey, setErrorKey] = useState<string | null>(null)
	const [ready, setReady] = useState(false)

	useEffect(() => {
		if (!canUseCamera()) {
			setErrorKey(
				window.isSecureContext
					? "dialog.from-camera.unavailable"
					: "dialog.from-camera.insecure",
			)
			return
		}

		let live = true
		openCamera()
			.then(stream => {
				if (!live) {
					stopCamera(stream)
					return
				}

				streamRef.current = stream
				const video = videoRef.current
				if (video) {
					video.srcObject = stream
					void video.play()
				}
				setReady(true)
			})
			.catch((error: unknown) => {
				if (!live) return

				setErrorKey(
					wasRefused(error)
						? "dialog.from-camera.denied"
						: "dialog.from-camera.unavailable",
				)
			})

		return () => {
			live = false
			stopCamera(streamRef.current)
			streamRef.current = null
		}
	}, [])

	const capture = () => {
		const video = videoRef.current
		if (!video) return

		captureFrame(video)
			.then(onCapture)
			.catch(() => setErrorKey("dialog.from-camera.unavailable"))
	}

	return { videoRef, errorKey, ready, capture }
}

/**
 * holds the Save As fields; the picker only sees them once OK is pressed
 */
export function useSaveAsForm(
	fileName: string,
	initialFormat: ImageFormat,
): SaveAsForm {
	const [name, setName] = useState(() => stemOf(documentName(fileName)))
	const [format, setFormat] = useState(initialFormat)
	const [quality, setQuality] = useState(DEFAULT_QUALITY)

	return { name, format, quality, setName, setFormat, setQuality }
}

/**
 * going through the channels instead would lose the hue every time a color reaches black
 */
export function useEditColorsForm(start: string): EditColorsForm {
	const [value, setValue] = useState<EditColorsValue>(() =>
		fromChannels(hexToRgba(start)),
	)

	return {
		...value,
		hex: rgbaToHex(value.rgb),

		setHsl: next => setValue(prev => fromHsl({ ...prev.hsl, ...next })),

		setRgb: next =>
			setValue(prev => fromChannels(clampRgba({ ...prev.rgb, ...next }))),

		pickTone: (across, down) =>
			setValue(prev => fromHsl(toneAt(across, down, prev.hsl.l))),

		pickLevel: down =>
			setValue(prev => fromHsl({ ...prev.hsl, l: levelAt(down) })),

		pick: hex => {
			const channels = hexToRgba(hex)
			setValue(fromChannels(channels))
		},
	}
}

/**
 * drags a color field, reporting where the pointer sits inside its box. a
 * drag that leaves the box keeps reporting its edge rather than wrapping
 */
export function useFieldPick(onPick: FieldPick) {
	const report = useCallback(
		(e: ReactPointerEvent<HTMLDivElement>) => {
			const box = e.currentTarget.getBoundingClientRect()
			onPick(
				within((e.clientX - box.left) / box.width),
				within((e.clientY - box.top) / box.height),
			)
		},
		[onPick],
	)

	return {
		onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
			e.currentTarget.setPointerCapture(e.pointerId)
			report(e)
		},
		onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
			if (e.buttons) report(e)
		},
	}
}

export function useImagePropertiesForm(
	size: Size,
	dpi: number,
	monochrome: boolean,
): ImagePropertiesForm {
	const dispatch = useAppDispatch()
	const [unit, setUnitState] = useState<SizeUnit>("pixels")
	const [colors, setColors] = useState<ColorMode>(
		monochrome ? "black-and-white" : "color",
	)
	const [width, setWidth] = useState(size.width)
	const [height, setHeight] = useState(size.height)

	const setUnit = (next: SizeUnit) => {
		if (next === unit) return

		const pxWidth = toPixels(width, unit, dpi)
		const pxHeight = toPixels(height, unit, dpi)
		setUnitState(next)
		setWidth(fromPixels(pxWidth, next, dpi))
		setHeight(fromPixels(pxHeight, next, dpi))
	}

	return {
		unit,
		colors,
		width,
		height,
		setUnit,
		setColors,
		setWidth,
		setHeight,

		apply: () => {
			const paper = {
				width: toPixels(width, unit, dpi),
				height: toPixels(height, unit, dpi),
			}
			// a paper the browser cannot hold leaves the dialog up to be corrected
			if (!paint.resizeCanvas(paper)) return

			const toMono = colors === "black-and-white"
			if (toMono && !monochrome) paint.toBlackAndWhite()
			// back to color leaves the pixels as they are, as Paint does
			if (!toMono && monochrome) dispatch(setMonochrome(false))
			// like a handle drag, the size chosen here is what New opens on
			writeSettings({ pageSize: paper })
			dispatch(closeDialog())
		},
	}
}

/**
 * holds Resize and Skew. `size` is what the numbers describe, which is the
 * selection when one is up and the whole picture when none is
 */
export function useResizeSkewForm(size: Size): ResizeSkewForm {
	const dispatch = useAppDispatch()
	const [unit, setUnitState] = useState<ResizeUnit>("percent")
	const [ratio, setRatio] = useState(true)
	const [horizontal, setH] = useState(() => wholeOf("percent", size.width))
	const [vertical, setV] = useState(() => wholeOf("percent", size.height))
	const [skewH, setSkewH] = useState(0)
	const [skewV, setSkewV] = useState(0)

	/**
	 * switching unit restates the same size rather than keeping the digits
	 */
	const setUnit = (next: ResizeUnit) => {
		if (next === unit) return

		const scaleX = scaleOf(unit, horizontal, size.width)
		const scaleY = scaleOf(unit, vertical, size.height)
		setUnitState(next)
		const wholeH = wholeOf(next, size.width)
		const wholeV = wholeOf(next, size.height)
		setH(Math.round(wholeH * scaleX))
		setV(Math.round(wholeV * scaleY))
	}

	return {
		unit,
		horizontal,
		vertical,
		ratio,
		skewH,
		skewV,
		setUnit,
		setRatio,
		setSkewH: value => setSkewH(clampSkew(value)),
		setSkewV: value => setSkewV(clampSkew(value)),

		setHorizontal: value => {
			setH(value)
			if (ratio) setV(linkedValue(unit, value, size.width, size.height))
		},

		setVertical: value => {
			setV(value)
			if (ratio) setH(linkedValue(unit, value, size.height, size.width))
		},

		apply: () => {
			const rawX = scaleOf(unit, horizontal, size.width)
			const rawY = scaleOf(unit, vertical, size.height)
			paint.transform({
				scaleX: clampScale(rawX, size.width),
				scaleY: clampScale(rawY, size.height),
				skewH: clampSkew(skewH),
				skewV: clampSkew(skewV),
			})
			dispatch(closeDialog())
		},
	}
}
