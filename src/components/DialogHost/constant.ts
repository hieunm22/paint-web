import type { SizeUnit } from "./types"

/**
 * whole pixels, hundredths of the others
 */
export const UNIT_STEP: Record<SizeUnit, number> = {
	inches: 0.01,
	centimeters: 0.01,
	pixels: 1,
}

/**
 * hue wraps at 240 rather than reaching it, the way Windows counts it
 */
export const HUE_MAX = 240

/**
 * top of the saturation and luminance scales, and of the fields drawn for them
 */
export const LEVEL_MAX = 240
