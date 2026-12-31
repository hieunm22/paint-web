import type { RGBA, WinHsl } from "types/engine.types"

export interface Point {
	x: number
	y: number
}

/**
 * the dialog's untransformed box, captured when a drag starts
 */
export interface DragBase {
	left: number
	top: number
	width: number
	height: number
}

/**
 * what Image Properties measures the paper in
 */
export type SizeUnit = "inches" | "centimeters" | "pixels"

export type ColorMode = "color" | "black-and-white"

/**
 * Resize takes either a percentage of the current size or a pixel count
 */
export type ResizeUnit = "percent" | "pixels"

/**
 * one color told both ways. the channels stay exact while the coarser hsl
 * drives the field and the bar, which is the split the Windows dialog makes
 */
export interface EditColorsValue {
	hsl: WinHsl
	rgb: RGBA
}
