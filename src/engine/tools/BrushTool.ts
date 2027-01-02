import { BRUSH_SPECS, SPRAY_INTERVAL_MS } from "common/constant"
import { brushSpread, brushWidth, paintSegment } from "engine/brushes"
import { clampRect, segmentBounds } from "engine/geometry"
import { pressureSpec } from "engine/pressure"
import type {
	BrushSpec,
	HistoryLabel,
	Modifiers,
	StrokePoint,
	Tool,
	ToolContext,
} from "types/engine.types"
import type { BrushKind } from "types/store.types"

const BRUSH_LABEL_KEYS: Record<BrushKind, string> = {
	brush: "ribbon.brushes.brush",
	calligraphy1: "ribbon.brushes.calligraphy1",
	calligraphy2: "ribbon.brushes.calligraphy2",
	airbrush: "ribbon.brushes.airbrush",
	oil: "ribbon.brushes.oil",
	crayon: "ribbon.brushes.crayon",
	marker: "ribbon.brushes.marker",
	"natural-pencil": "ribbon.brushes.natural-pencil",
	watercolor: "ribbon.brushes.watercolor",
}

const BRUSH_FULL_SPEED = 14

const BRUSH_DRY_LENGTH = 600

const ORIGIN: StrokePoint = { x: 0, y: 0, pressure: null, tilt: null }

/**
 * the nine brushes, one tool driven by a table of parameters. paint builds up
 * on preview across the gesture, which is what lets a low opacity darken.
 */
export class BrushTool implements Tool {
	readonly id = "brush"
	private kind: BrushKind = "brush"

	get label(): HistoryLabel {
		return {
			key: "history.label.brush-detail",
			detailKey: BRUSH_LABEL_KEYS[this.kind],
		}
	}
	private last: StrokePoint = ORIGIN
	private travelled = 0
	private spraying: ReturnType<typeof setInterval> | null = null

	begin(pt: StrokePoint, mods: Modifiers, ctx: ToolContext) {
		this.kind = ctx.brush
		this.last = pt
		this.travelled = 0
		this.paint(pt, pt, mods, ctx)

		if (!BRUSH_SPECS[ctx.brush].spray) return
		this.spraying = setInterval(() => {
			this.paint(this.last, this.last, mods, ctx)
		}, SPRAY_INTERVAL_MS)
	}

	update(pts: StrokePoint[], mods: Modifiers, ctx: ToolContext) {
		for (const pt of pts) {
			this.paint(this.last, pt, mods, ctx)
			this.last = pt
		}
	}

	end() {
		this.stopSpraying()
	}

	cancel() {
		this.stopSpraying()
	}

	private paint(
		a: StrokePoint,
		b: StrokePoint,
		mods: Modifiers,
		ctx: ToolContext,
	) {
		if (ctx.opacity === 0) return

		// the segment is painted as the pen was holding it when it arrived
		const spec = pressureSpec(BRUSH_SPECS[ctx.brush], b)
		const width = brushWidth(spec, ctx.size)
		const gap = Math.hypot(b.x - a.x, b.y - a.y)
		this.travelled += gap

		const spread = brushSpread(spec, width)
		const dirty = clampRect(segmentBounds(a, b, spread * 2), ctx.doc)
		if (!dirty) return

		ctx.markDirty(dirty)
		paintSegment(
			{
				target: ctx.preview,
				spec,
				color: mods.secondary ? ctx.color2 : ctx.color1,
				width,
				fade: this.fade(spec, gap) * ctx.opacity,
			},
			a,
			b,
		)
	}

	/**
	 * a natural pencil goes pale as the hand speeds up, an oil brush as the
	 * stroke runs on
	 */
	private fade(spec: BrushSpec, gap: number): number {
		let fade = 1
		if (spec.speed) {
			const [slow, fast] = spec.speed
			const rate = Math.min(1, gap / BRUSH_FULL_SPEED)
			fade = (slow + (fast - slow) * rate) / spec.alpha
		}
		if (spec.dry) {
			const spent = Math.min(1, this.travelled / BRUSH_DRY_LENGTH)
			fade *= 1 - (1 - spec.dry) * spent
		}

		return fade
	}

	private stopSpraying() {
		if (this.spraying === null) return

		clearInterval(this.spraying)
		this.spraying = null
	}
}
