import type { CSSProperties, RefObject } from "react"
import { MAX_DIMENSION } from "common/constant"
import { CANVAS_MARGIN } from "./constant"
import { isSecondaryButton } from "common/platform"
import { paint } from "engine/PaintEngine"
import { penPressure, penTilt, smoothPressure } from "engine/pressure"
import type { Modifiers, Size, StrokePoint } from "types/engine.types"
import type { Point, Rect, TextOptions } from "types/store.types"
import type {
	CanvasPointerEvent,
	HandlePosition,
	NativePointer,
	PointerBatch,
} from "./types"

/**
 * the frame around the viewed part of the picture
 */
const THUMBNAIL_FRAME = "#d00000"

/**
 * the smallest either side of the thumbnail may be dragged to, in css pixels
 */
const THUMBNAIL_MIN = 80

/**
 * minor tick spacings in image pixels, finest first; a major tick is ten
 */
const RULER_STEPS = [10, 20, 50, 100, 200, 500, 1000]

/**
 * the fewest screen pixels between minor ticks before the ruler steps up
 */
const RULER_MIN_SPACING = 5

/**
 * from this zoom the grid draws one cell per image pixel, as Paint does
 */
const GRID_PIXEL_ZOOM = 4

/**
 * further out a cell takes the first step that spans this many screen pixels
 */
const GRID_STEPS = [1, 2, 4, 5, 8, 10, 20, 40, 80]
const GRID_MIN_SPACING = 10

interface RulerTick {
	/**
	 * position in screen pixels, canvas margin already added
	 */
	pos: number
	/**
	 * tick length
	 */
	size: number
	/**
	 * numeric label, present on major ticks only
	 */
	label: number | null
}

/**
 * css size of a document-space layer at the current zoom
 */
export function zoomedSize(width: number, height: number, zoom: number): Size {
	return { width: width * zoom, height: height * zoom }
}

/**
 * image pixels per grid cell
 */
export function gridCell(zoom: number): number {
	if (zoom >= GRID_PIXEL_ZOOM) return 1

	const step = GRID_STEPS.find(s => s * zoom >= GRID_MIN_SPACING)
	return step ?? GRID_STEPS[GRID_STEPS.length - 1]
}

/**
 * ticks stay apart when the picture is far out
 */
export function rulerStep(zoom: number): number {
	const fits = RULER_STEPS.find(step => step * zoom >= RULER_MIN_SPACING)
	return fits ?? RULER_STEPS[RULER_STEPS.length - 1]
}

/**
 * a label every tenth, a taller mark every fifth.
 */
export function buildRulerTicks(length: number, zoom: number): RulerTick[] {
	const ticks: RulerTick[] = []
	const minor = rulerStep(zoom)

	for (let v = 0; v <= length; v += minor) {
		const isMajor = v % (minor * 10) === 0
		const isMid = v % (minor * 5) === 0

		ticks.push({
			pos: v * zoom + CANVAS_MARGIN,
			size: isMajor ? 12 : isMid ? 8 : 4,
			label: isMajor && v > 0 ? v : null,
		})
	}

	return ticks
}

/**
 * converts client pixels to image pixels. `box` is the part of the picture the
 * drawing canvas holds, whose corner is the paper's only when it holds it all.
 */
export function screenToImage(
	clientX: number,
	clientY: number,
	rect: Pick<DOMRect, "left" | "top">,
	zoom: number,
	box: Rect,
): Point {
	return {
		x: box.x + Math.floor((clientX - rect.left) / zoom),
		y: box.y + Math.floor((clientY - rect.top) / zoom),
	}
}

/**
 * an image-space box placed over the canvas, which scales with the zoom
 */
export function overlayBox(rect: Rect, zoom: number): CSSProperties {
	return {
		left: rect.x * zoom,
		top: rect.y * zoom,
		width: rect.w * zoom,
		height: rect.h * zoom,
	}
}

/**
 * an image-space outline written in the svg overlay's screen pixels
 */
export function lassoPoints(points: Point[], zoom: number): string {
	return points.map(p => `${p.x * zoom},${p.y * zoom}`).join(" ")
}

/**
 * a handle sits centered on its point, whatever the zoom
 */
export function overlayGrip(point: Point, zoom: number): CSSProperties {
	return { left: point.x * zoom, top: point.y * zoom }
}

/**
 * the text box plus the band that drags it. the band is screen pixels on every
 * side, which is why this cannot go through `overlayBox`.
 */
export function textFrameBox(
	rect: Rect,
	zoom: number,
	band: number,
): CSSProperties {
	return {
		left: rect.x * zoom - band,
		top: rect.y * zoom - band,
		width: rect.w * zoom + band * 2,
		height: rect.h * zoom + band * 2,
		padding: band,
	}
}

/**
 * the two rules css draws for us, which the bake then repeats by hand
 */
export function textDecoration(options: TextOptions): string {
	const rules = [
		options.underline && "underline",
		options.strikethrough && "line-through",
	].filter(Boolean)

	return rules.length ? rules.join(" ") : "none"
}

/**
 * the top left image pixel a scrolled viewport is showing, which is where a
 * paste lands. the canvas sits a fixed margin inside the scrolling box.
 */
export function visiblePixel(
	scrollLeft: number,
	scrollTop: number,
	zoom: number,
): Point {
	return {
		x: Math.max(0, Math.floor((scrollLeft - CANVAS_MARGIN) / zoom)),
		y: Math.max(0, Math.floor((scrollTop - CANVAS_MARGIN) / zoom)),
	}
}

/**
 * the part of the picture a scrolled viewport shows, in image pixels
 */
export function visibleRect(scroll: Point, view: Size, zoom: number): Rect {
	const at = visiblePixel(scroll.x, scroll.y, zoom)

	return { x: at.x, y: at.y, w: view.width / zoom, h: view.height / zoom }
}

export function thumbnailBox(doc: Size, width: number, max: Size): Size {
	if (!doc.width || !doc.height) return { width, height: width }

	const wide = Math.max(THUMBNAIL_MIN, max.width)
	const high = Math.max(THUMBNAIL_MIN, max.height)
	const tall = (width * doc.height) / doc.width
	const grow = Math.max(1, THUMBNAIL_MIN / width, THUMBNAIL_MIN / tall)
	const shrink = Math.min(1, wide / (width * grow), high / (tall * grow))

	return {
		width: Math.round(width * grow * shrink),
		height: Math.round(tall * grow * shrink),
	}
}

/**
 * the picture centered in the thumbnail box, its proportions kept
 */
export function fittedBox(doc: Size, box: Size): Rect | null {
	if (!doc.width || !doc.height) return null

	const scale = Math.min(box.width / doc.width, box.height / doc.height)
	const w = Math.max(1, Math.round(doc.width * scale))
	const h = Math.max(1, Math.round(doc.height * scale))

	return {
		x: Math.round((box.width - w) / 2),
		y: Math.round((box.height - h) / 2),
		w,
		h,
	}
}

/**
 * an image-space box in the coordinates of the fitted thumbnail
 */
export function boxToThumb(rect: Rect, doc: Size, fit: Rect): Rect {
	const sx = fit.w / doc.width
	const sy = fit.h / doc.height

	return {
		x: fit.x + rect.x * sx,
		y: fit.y + rect.y * sy,
		w: rect.w * sx,
		h: rect.h * sy,
	}
}

/**
 * the paper a handle drag would leave behind. only the right and bottom edges
 * move, which keeps the picture in the corner it is anchored to.
 */
export function resizedDocument(
	handle: HandlePosition,
	doc: Size,
	delta: Point,
): Size {
	return {
		width: clampSide(doc.width + (handle.includes("e") ? delta.x : 0)),
		height: clampSide(doc.height + (handle.includes("s") ? delta.y : 0)),
	}
}

function clampSide(value: number): number {
	const rounded = Math.round(value)
	return Math.max(1, Math.min(MAX_DIMENSION, rounded))
}

/**
 * where a click in the thumbnail lands on the picture
 */
export function thumbToImage(at: Point, doc: Size, fit: Rect): Point {
	return {
		x: ((at.x - fit.x) / fit.w) * doc.width,
		y: ((at.y - fit.y) / fit.h) * doc.height,
	}
}

export function discardFrame(held: PointerBatch): void {
	if (held.frame !== null) cancelAnimationFrame(held.frame)
	held.frame = null
}

/**
 * the picture scaled into the box, with the viewed part framed in red
 */
export function drawThumbnail(
	target: CanvasRenderingContext2D,
	scroller: HTMLDivElement,
	zoom: number,
	box: Size,
): void {
	const doc = paint.surface.documentSize
	const fit = fittedBox(doc, box)
	target.clearRect(0, 0, box.width, box.height)
	if (!fit) return

	paint.surface.drawInto(target, fit)

	const view = boxToThumb(
		visibleRect(
			{ x: scroller.scrollLeft, y: scroller.scrollTop },
			{ width: scroller.clientWidth, height: scroller.clientHeight },
			zoom,
		),
		doc,
		fit,
	)
	target.save()
	target.strokeStyle = THUMBNAIL_FRAME
	target.lineWidth = 1
	const width = Math.min(view.w, fit.w)
	const height = Math.min(view.h, fit.h)
	target.strokeRect(
		Math.round(view.x) + 0.5,
		Math.round(view.y) + 0.5,
		Math.round(width),
		Math.round(height),
	)
	target.restore()
}

/**
 * pointer position in the overlay's own css pixels
 */
export function paneOffset(
	e: CanvasPointerEvent,
	paneRef: RefObject<HTMLDivElement>,
): Point | null {
	const pane = paneRef.current?.getBoundingClientRect()
	return pane ? { x: e.clientX - pane.left, y: e.clientY - pane.top } : null
}

/**
 * one position with what the pen reported about the touch.
 * a filter needs the sample before this one
 */
function strokePoint(
	e: NativePointer,
	rect: DOMRect,
	zoom: number,
	held: PointerBatch,
): StrokePoint {
	held.pressure = smoothPressure(
		held.pressure,
		penPressure(e.pointerType, e.pressure),
	)

	return {
		...screenToImage(e.clientX, e.clientY, rect, zoom, paint.surface.viewBox),
		pressure: held.pressure,
		tilt: penTilt(e.pointerType, e.tiltX, e.tiltY),
	}
}

export function pointOf(
	e: CanvasPointerEvent,
	zoom: number,
	held: PointerBatch,
): StrokePoint {
	const rect = e.currentTarget.getBoundingClientRect()
	return strokePoint(e.nativeEvent, rect, zoom, held)
}

/**
 * a pen fires far faster than the display refreshes; the browser holds the
 * intermediate positions back and hands them over with the event
 */
export function coalescedPoints(
	e: NativePointer,
	rect: DOMRect,
	zoom: number,
	held: PointerBatch,
): StrokePoint[] {
	const batch = e.getCoalescedEvents?.() ?? []
	const events = batch.length ? batch : [e]

	return events.map(ev => strokePoint(ev, rect, zoom, held))
}

export function modifiersOf(
	e: NativePointer | CanvasPointerEvent,
): Modifiers {
	return {
		secondary: isSecondaryButton(e.button, e.ctrlKey),
		shift: e.shiftKey,
		alt: e.altKey,
		ctrl: e.ctrlKey,
	}
}
