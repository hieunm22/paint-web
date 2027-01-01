import { ORIGIN } from "common/constant"
import { hexToRgba } from "engine/color"
import { clampRect, constrainToAxis, segmentBounds } from "engine/geometry"
import { bresenham, stampReplace } from "engine/raster"
import { stampSegment } from "engine/tools/common"
import { drawSquareCursor } from "engine/tools/cursorArt"
import type {
	HistoryLabel,
	Modifiers,
	Tool,
	ToolContext,
} from "types/engine.types"
import type { Point } from "types/store.types"

/**
 * erasing in Paint paints color 2, it does not cut a hole. the right button
 * turns it into a color replacer that only repaints pixels holding color 1.
 */
export class EraserTool implements Tool {
	readonly id = "eraser"

	get label(): HistoryLabel {
		return { key: "history.label.eraser" }
	}
	private origin: Point = ORIGIN
	private last: Point = ORIGIN

	begin(pt: Point, mods: Modifiers, ctx: ToolContext) {
		this.origin = pt
		this.last = pt
		this.paint(pt, pt, mods, ctx)
	}

	update(pts: Point[], mods: Modifiers, ctx: ToolContext) {
		for (const raw of pts) {
			const pt = mods.shift ? constrainToAxis(this.origin, raw) : raw
			this.paint(this.last, pt, mods, ctx)
			this.last = pt
		}
	}

	private paint(a: Point, b: Point, mods: Modifiers, ctx: ToolContext) {
		if (!mods.secondary) {
			stampSegment(ctx, a, b, ctx.color2)
			return
		}

		const dirty = clampRect(segmentBounds(a, b, ctx.size), ctx.doc)
		if (!dirty) return

		ctx.markDirty(dirty)
		const region = ctx.surface.readRegion(dirty)
		if (!region) return

		const from = hexToRgba(ctx.color1)
		const to = hexToRgba(ctx.color2)
		bresenham(a, b, (x, y) => {
			const center = { x: x - dirty.x, y: y - dirty.y }
			stampReplace(region, center, ctx.size, from, to)
		})
		ctx.surface.writeRegion(region, dirty.x, dirty.y)
	}

	paintOverlay(screen: Point, ctx: ToolContext) {
		drawSquareCursor(ctx.overlay, screen, Math.max(1, ctx.size * ctx.zoom))
	}
}
