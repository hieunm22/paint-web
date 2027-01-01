import { faEyeDropper } from "@fortawesome/free-solid-svg-icons"
import { rgbaToHex } from "engine/color"
import { contains } from "engine/geometry"
import { drawCursor } from "engine/tools/cursorArt"
import { pickerPicked } from "store/actions"
import type {
	CursorArt,
	HistoryLabel,
	Modifiers,
	Tool,
	ToolContext,
} from "types/engine.types"
import type { Point } from "types/store.types"

const PICKER_CURSOR: CursorArt = {
	icon: faEyeDropper,
	size: 20,
	hotX: 0.04,
	hotY: 0.95,
}

export class PickerTool implements Tool {
	readonly id = "picker"

	get label(): HistoryLabel {
		return { key: "history.label.picker" }
	}

	begin(pt: Point, mods: Modifiers, ctx: ToolContext) {
		if (!contains(ctx.doc, pt)) return

		const pixel = ctx.surface.readPixel(pt.x, pt.y)
		if (!pixel) return

		const hex = rgbaToHex(pixel)
		ctx.dispatch(
			pickerPicked({ which: mods.secondary ? "color2" : "color1", hex }),
		)
	}

	paintOverlay(screen: Point, ctx: ToolContext) {
		drawCursor(ctx.overlay, PICKER_CURSOR, screen)
	}
}
