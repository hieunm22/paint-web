import type { CSSProperties } from "react"
import { MAX_DIMENSION, MM_PER_INCH } from "common/constant"
import { HUE_MAX, LEVEL_MAX, UNIT_STEP } from "./constant"
import { rgbaToWinHsl, winHslToRgba } from "engine/color"
import type { PrintLayout } from "types/common.types"
import type { RGBA, WinHsl } from "types/engine.types"
import type {
	DragBase,
	EditColorsValue,
	Point,
	ResizeUnit,
	SizeUnit,
} from "./types"

interface Viewport {
	width: number
	height: number
}

const EDGE_GAP = 4

const MAX_SKEW = 89

/**
 * how much of the dialog must stay on screen to remain grabbable
 */
const MIN_VISIBLE = 28

const CM_PER_INCH = MM_PER_INCH / 10

function clamp(value: number, min: number, max: number): number {
	return max < min ? min : Math.min(Math.max(value, min), max)
}

/**
 * it may hang off the left or right edge, but never far enough that the
 * title bar leaves the viewport
 */
export function clampDragOffset(
	offset: Point,
	base: DragBase,
	viewport: Viewport,
): Point {
	const left = clamp(
		base.left + offset.x,
		EDGE_GAP - base.width + MIN_VISIBLE,
		viewport.width - MIN_VISIBLE,
	)
	const top = clamp(
		base.top + offset.y,
		EDGE_GAP,
		viewport.height - MIN_VISIBLE,
	)

	return { x: left - base.left, y: top - base.top }
}

/**
 * what the field on one axis reads for a size left as it is
 */
export function wholeOf(unit: ResizeUnit, side: number): number {
	return unit === "percent" ? 100 : side
}

/**
 * the factor a field asks for, whichever unit it is written in
 */
export function scaleOf(unit: ResizeUnit, value: number, side: number): number {
	return unit === "percent" ? value / 100 : side ? value / side : 1
}

/**
 * the other field under a locked aspect ratio. percentages simply match; a
 * pixel count follows the side it is tied to.
 */
export function linkedValue(
	unit: ResizeUnit,
	value: number,
	from: number,
	to: number,
): number {
	if (unit === "percent") return value

	return from ? Math.max(1, Math.round((value * to) / from)) : value
}

/**
 * a shear stops short of 90 degrees, where the matrix loses its inverse
 */
export function clampSkew(value: number): number {
	return clamp(value, -MAX_SKEW, MAX_SKEW)
}

/**
 * keeps a resize inside what the app will open again. a factor of zero or less
 * has no picture in it, and the cap is the same one the open path enforces.
 */
export function clampScale(scale: number, side: number): number {
	if (!(scale > 0) || !side) return 1

	return Math.min(scale, MAX_DIMENSION / side)
}

/**
 * pixels in one unit at the given dpi, which counts them per inch
 */
function pixelsPerUnit(unit: SizeUnit, dpi: number): number {
	if (unit === "pixels") return 1

	return unit === "inches" ? dpi : dpi / CM_PER_INCH
}

/**
 * a side read in the chosen unit, to the precision its field shows
 */
export function fromPixels(px: number, unit: SizeUnit, dpi: number): number {
	const scale = 1 / UNIT_STEP[unit]
	return Math.round((px / pixelsPerUnit(unit, dpi)) * scale) / scale
}

/**
 * the paper a field asks for, in whole pixels within what the app opens
 */
export function toPixels(value: number, unit: SizeUnit, dpi: number): number {
	const px = Math.round(value * pixelsPerUnit(unit, dpi))
	if (!Number.isFinite(px)) return 1

	return clamp(px, 1, MAX_DIMENSION)
}

/**
 * hue wraps at the top of its scale; saturation and luminance stop there
 */
export function clampHsl({ h, l, s }: WinHsl): WinHsl {
	return {
		h: ((Math.round(h) % HUE_MAX) + HUE_MAX) % HUE_MAX,
		s: clamp(Math.round(s), 0, LEVEL_MAX),
		l: clamp(Math.round(l), 0, LEVEL_MAX),
	}
}

export function clampRgba({ b, g, r }: RGBA): RGBA {
	return {
		r: clamp(Math.round(r), 0, 255),
		g: clamp(Math.round(g), 0, 255),
		b: clamp(Math.round(b), 0, 255),
		a: 255,
	}
}

/**
 * hsl holds 240 steps and would round them away
 */
export function fromChannels(rgb: RGBA): EditColorsValue {
	return { hsl: rgbaToWinHsl(rgb), rgb }
}

/**
 * the other way round, for the field and the bar, which speak in tones
 */
export function fromHsl(tone: WinHsl): EditColorsValue {
	const hsl = clampHsl(tone)
	return { hsl, rgb: winHslToRgba(hsl) }
}

export function within(fraction: number): number {
	return Math.max(0, Math.min(1, fraction))
}

/**
 * the tone a click in the hue field lands on. black and white carry no hue,
 * and picking one there brings the luminance back to the middle to show it.
 */
export function toneAt(across: number, down: number, lum: number): WinHsl {
	const showsHue = lum > 0 && lum < LEVEL_MAX

	return {
		h: across * HUE_MAX,
		s: (1 - down) * LEVEL_MAX,
		l: showsHue ? lum : LEVEL_MAX / 2,
	}
}

/**
 * the luminance bar runs from black at the bottom to white at the top
 */
export function levelAt(down: number): number {
	return (1 - down) * LEVEL_MAX
}

/**
 * what the typed text means, or the value already there when it means nothing
 */
export function parseLevel(text: string, current: number): number {
	const value = Number.parseInt(text, 10)
	return Number.isFinite(value) ? value : current
}

/**
 * millimeters in, css pixels out
 */
export function sheetStyle(layout: PrintLayout, scale: number): CSSProperties {
	return {
		width: layout.pageWidth * scale,
		height: layout.pageHeight * scale,
	}
}

/**
 * where the picture sits on that sheet, counted from the paper's own corner
 */
export function stampStyle(layout: PrintLayout, scale: number): CSSProperties {
	return {
		left: (layout.boxX + layout.x) * scale,
		top: (layout.boxY + layout.y) * scale,
		width: layout.width * scale,
		height: layout.height * scale,
	}
}
