import { faPencil } from "@fortawesome/free-solid-svg-icons"
import { ORIGIN } from "common/constant"
import { constrainToAxis } from "engine/geometry"
import { stampSegment } from "engine/tools/common"
import { drawCursor } from "engine/tools/cursorArt"
import type {
	CursorArt,
	HistoryLabel,
	Modifiers,
	Tool,
	ToolContext,
} from "types/engine.types"
import type { Point } from "types/store.types"

const PENCIL_CURSOR: CursorArt = {
	icon: faPencil,
	size: 20,
	hotX: 0.04,
	hotY: 0.95,
}

/**
 * one pixel wide at size 1, no antialiasing at any size
 */
export class PencilTool implements Tool {
	readonly id = "pencil"

	get label(): HistoryLabel {
		return { key: "history.label.pencil" }
	}
	private origin: Point = ORIGIN
	private last: Point = ORIGIN

	begin(pt: Point, mods: Modifiers, ctx: ToolContext) {
		this.origin = pt
		this.last = pt
		stampSegment(ctx, pt, pt, colorFor(mods, ctx))
	}

	update(pts: Point[], mods: Modifiers, ctx: ToolContext) {
		const color = colorFor(mods, ctx)

		for (const raw of pts) {
			const pt = mods.shift ? constrainToAxis(this.origin, raw) : raw
			stampSegment(ctx, this.last, pt, color)
			this.last = pt
		}
	}

	paintOverlay(screen: Point, ctx: ToolContext) {
		drawCursor(ctx.overlay, PENCIL_CURSOR, screen)
	}
}

/**
 * left button paints color 1, right button color 2
 */
function colorFor(mods: Modifiers, ctx: ToolContext): string {
	return mods.secondary ? ctx.color2 : ctx.color1
}
