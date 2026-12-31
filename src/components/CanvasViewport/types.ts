import type { PointerEvent } from "react"
import type { Modifiers, StrokePoint } from "types/engine.types"

/**
 * the three edges Paint lets a document be dragged by
 */
export type HandlePosition = "e" | "s" | "se"

/**
 * the one along the top, or the one down the side
 */
export type RulerOrientation = "h" | "v"

/**
 * the four corners of the thumbnail a drag may take hold of
 */
export type ThumbnailCorner = "ne" | "nw" | "se" | "sw"

export type CanvasPointerEvent = PointerEvent<HTMLCanvasElement>

/**
 * the browser's own pointer event, which react shadows with its synthetic one
 */
export type NativePointer = globalThis.PointerEvent

/**
 * pointer positions waiting for the next frame. a pen reports up to 1000 times
 * a second, and drawing each batch as it lands repeats work within a frame
 */
export interface PointerBatch {
	points: StrokePoint[]
	mods: Modifiers
	frame: number | null
	/**
	 * the pointer that began the gesture; a second one is not part of it
	 */
	pointerId: number | null
	/**
	 * a pen in the gesture wins, and the palm resting beside it is ignored
	 */
	penActive: boolean
	/**
	 * the smoothed force carried from one sample to the next
	 */
	pressure: number | null
	/**
	 * the canvas box, measured once a gesture rather than once a sample
	 */
	rect: DOMRect | null
}
