import { shapeDefs } from "common/common"
import type { ShapeKind, StrokeStyle } from "types/store.types"

/**
 * the Fill menu shows "no fill" where Outline shows "no outline"
 */
const NO_FILL_KEY = "ribbon.stroke.none-fill"

export function maxGalleryRow(
	total: number,
	cols: number,
	visibleRows: number,
): number {
	return Math.max(0, Math.ceil(total / cols) - visibleRows)
}

export function shapeHasInterior(shape: ShapeKind): boolean {
	return shapeDefs()[shape].fillable
}

/**
 * the Fill menu names its `none` entry differently from the Outline menu.
 */
export function strokeStyleKey(
	id: StrokeStyle,
	baseKey: string,
	isFill: boolean,
): string {
	return id === "none" && isFill ? NO_FILL_KEY : baseKey
}
