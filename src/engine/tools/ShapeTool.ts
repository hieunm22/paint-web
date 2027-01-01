import {
	BOX_CURSORS,
	MOVE_CURSOR,
	ORIGIN,
	SHAPE_LABEL_KEYS,
} from "common/constant"
import { shapeDefs } from "common/common"
import { fillStyledPath, strokeStyledPath, styleSpec } from "engine/brushes"
import {
	boundsOfPoints,
	boxHandles,
	clampPoint,
	clampRect,
	constrainToAxis,
	inflateRect,
	insideRect,
	nearestGrip,
	rectFromPoints,
	remapPoints,
	resizeBox,
	squareFromPoints,
} from "engine/geometry"
import { reportDraft } from "engine/overlay"
import { buildCurvePath, buildPolygonPath, buildShapePath } from "engine/shapes"
import type {
	HistoryLabel,
	Modifiers,
	Tool,
	ToolContext,
} from "types/engine.types"
import type {
	Point,
	Rect,
	ShapeKind,
	ToolId,
} from "types/store.types"

/**
 * the shape sitting on preview, still editable until it is baked
 */
interface ShapeDraft {
	kind: ShapeKind
	/**
	 * the right button swaps the outline and fill colors
	 */
	swapped: boolean
	box: Rect
	/**
	 * the ends of a line or a curve, which a box cannot describe
	 */
	from: Point
	to: Point
	controls: Point[]
	points: Point[]
	/**
	 * a polygon still collecting corners
	 */
	open: boolean
}

const CURVE_BENDS = 2

const CLOSE_REACH = 6

type Mode = "draw" | "move" | "resize" | "bend" | "vertex"

function fillable(kind: ShapeKind): boolean {
	return shapeDefs()[kind].fillable
}

function near(a: Point, b: Point): boolean {
	return Math.hypot(a.x - b.x, a.y - b.y) <= CLOSE_REACH
}

export class ShapeTool implements Tool {
	readonly id: ToolId = "shape"

	private draft: ShapeDraft | null = null
	private mode: Mode | null = null
	private anchor: Point = ORIGIN
	private origin: Rect = { x: 0, y: 0, w: 0, h: 0 }
	private grip = 0

	private gripAt(pt: Point, ctx: ToolContext): number {
		const draft = this.draft
		if (!draft || draft.open) return -1

		return nearestGrip(this.handles(), pt, ctx.zoom)
	}

	private gripCursor(grip: number): string {
		const draft = this.draft
		const boxed = draft && draft.kind !== "line" && draft.kind !== "curve"

		return (boxed && BOX_CURSORS[grip]) || MOVE_CURSOR
	}

	private handles(): Point[] {
		const draft = this.draft
		if (!draft) return []
		if (draft.kind === "line" || draft.kind === "curve") {
			return [draft.from, draft.to, ...draft.controls]
		}

		return boxHandles(draft.box)
	}

	private paint(ctx: ToolContext, guides = true) {
		const draft = this.draft
		if (!draft) return

		const { preview } = ctx
		ctx.surface.clearPreview()
		let path: Path2D
		if (draft.kind === "line" || draft.kind === "curve") {
			path = buildCurvePath(draft.from, draft.to, draft.controls)
		} else if (draft.kind === "polygon") {
			path = buildPolygonPath(draft.points, !draft.open)
		} else {
			path = buildShapePath(draft.kind, draft.box) ?? new Path2D()
		}
		const stroke = draft.swapped ? ctx.color2 : ctx.color1
		const fill = draft.swapped ? ctx.color1 : ctx.color2

		if (ctx.fill !== "none" && fillable(draft.kind)) {
			fillStyledPath(
				{
					target: preview,
					spec: styleSpec(ctx.fill),
					color: fill,
					width: ctx.size,
					fade: 1,
				},
				path,
			)
		}
		// a line and a curve have no interior, and no outline setting either
		if (ctx.outline !== "none" || !fillable(draft.kind)) {
			strokeStyledPath(
				{
					target: preview,
					spec: styleSpec(ctx.outline),
					color: stroke,
					width: ctx.size,
					fade: 1,
				},
				path,
			)
		}

		reportDraft(
			guides
				? { bounds: draft.open ? null : draft.box, handles: this.handles() }
				: null,
		)
	}

	private place(box: Rect) {
		const draft = this.draft
		if (!draft) return

		const [from, to] = remapPoints([draft.from, draft.to], draft.box, box)
		draft.controls = remapPoints(draft.controls, draft.box, box)
		draft.points = remapPoints(draft.points, draft.box, box)
		draft.from = from
		draft.to = to
		draft.box = box
	}

	private unfinished(draft: ShapeDraft): boolean {
		if (!shapeDefs()[draft.kind].multiStep) return false

		return draft.kind === "polygon"
			? draft.open
			: draft.controls.length < CURVE_BENDS
	}

	/**
	 * the next click on an unfinished shape adds a corner or a curve bend
	 */
	private extend(draft: ShapeDraft, at: Point) {
		if (!draft.open) {
			this.mode = "bend"
			draft.controls.push(at)
			return
		}

		const first = draft.points[0]
		const last = draft.points[draft.points.length - 1]
		// the second click of a double click lands on the corner just placed
		if (near(at, first) || near(at, last)) {
			draft.open = false
			this.mode = null
			return
		}
		draft.points.push(at)
		draft.box = boundsOfPoints(draft.points) ?? draft.box
		this.mode = "vertex"
	}

	begin(pt: Point, mods: Modifiers, ctx: ToolContext) {
		const at = clampPoint(pt, ctx.doc)
		const draft = this.draft

		if (draft) {
			const grip = this.gripAt(at, ctx)
			if (grip >= 0) {
				this.mode = "resize"
				this.grip = grip
				this.origin = draft.box
				this.anchor = at
				return
			}
			if (this.unfinished(draft)) {
				this.extend(draft, at)
				this.paint(ctx)
				return
			}
			if (insideRect(draft.box, at)) {
				this.mode = "move"
				this.anchor = at
				this.origin = draft.box
				return
			}
		}

		this.mode = "draw"
		this.anchor = at
		this.draft = {
			kind: ctx.shape,
			swapped: mods.secondary,
			box: { x: at.x, y: at.y, w: 0, h: 0 },
			from: at,
			to: at,
			controls: [],
			points: [at],
			open: ctx.shape === "polygon",
		}
		if (this.draft.open) this.mode = "vertex"
		this.paint(ctx)
	}

	cancel(ctx: ToolContext) {
		this.draft = null
		this.mode = null
		ctx.surface.clearPreview()
		reportDraft(null)
	}

	commit(ctx: ToolContext) {
		const draft = this.draft
		if (!draft) return

		if (draft.open) draft.open = false
		this.paint(ctx, false)
		const dirty = clampRect(inflateRect(draft.box, ctx.size + 2), ctx.doc)
		if (dirty) ctx.markDirty(dirty)
		this.draft = null
		this.mode = null
		reportDraft(null)
	}

	cursorAt(pt: Point, ctx: ToolContext): string | null {
		const draft = this.draft
		if (!draft) return null

		// the first drag draws the shape out rather than resizing it
		if (this.mode === "resize") return this.gripCursor(this.grip)
		if (this.mode) return this.mode === "move" ? MOVE_CURSOR : null
		if (draft.open) return null

		const grip = this.gripAt(pt, ctx)
		if (grip >= 0) return this.gripCursor(grip)

		return insideRect(draft.box, pt) ? MOVE_CURSOR : null
	}

	end(pt: Point, _mods: Modifiers, ctx: ToolContext) {
		const draft = this.draft
		if (!draft) return

		if (this.mode === "vertex") {
			const at = clampPoint(pt, ctx.doc)
			draft.points[draft.points.length - 1] = at
		}

		if (this.mode === "draw" && !draft.box.w && !draft.box.h) {
			this.cancel(ctx)
			return
		}
		this.mode = null
		this.paint(ctx)
	}

	hitTest(pt: Point, ctx: ToolContext): boolean {
		const draft = this.draft
		if (!draft) return false
		if (this.unfinished(draft)) return true

		return this.gripAt(pt, ctx) >= 0 || insideRect(draft.box, pt)
	}

	isPending(): boolean {
		return this.draft !== null
	}

	get label(): HistoryLabel {
		const kind = this.draft?.kind
		if (!kind) return { key: "history.label.shape" }

		return {
			key: "history.label.shape-detail",
			detailKey: SHAPE_LABEL_KEYS[kind],
		}
	}

	repaint(ctx: ToolContext) {
		if (this.draft) this.paint(ctx)
	}

	update(pts: Point[], mods: Modifiers, ctx: ToolContext) {
		const draft = this.draft
		const raw = pts[pts.length - 1]
		if (!draft || !raw) return

		const at = clampPoint(raw, ctx.doc)
		if (this.mode === "draw" || this.mode === "vertex") {
			if (draft.kind === "line" || draft.kind === "curve") {
				draft.to = mods.shift ? constrainToAxis(draft.from, at) : at
				draft.box = rectFromPoints(draft.from, draft.to)
			} else if (draft.open) {
				draft.points[draft.points.length - 1] = at
				draft.box = boundsOfPoints(draft.points) ?? draft.box
			} else {
				const corner = mods.shift ? squareFromPoints(this.anchor, at) : at
				draft.box = rectFromPoints(this.anchor, corner)
			}
		} else if (this.mode === "move") {
			this.place({
				...draft.box,
				x: this.origin.x + (at.x - this.anchor.x),
				y: this.origin.y + (at.y - this.anchor.y),
			})
		} else if (this.mode === "resize") {
			this.place(resizeBox(this.origin, this.grip, at))
		} else if (this.mode === "bend") {
			draft.controls[draft.controls.length - 1] = at
		}

		this.paint(ctx)
	}
}
