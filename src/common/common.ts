import { DEG } from "common/constant"
import type { ShapeSegment, ShapeSubpath } from "types/engine.types"
import type { Point, ShapeKind } from "types/store.types"

/**
 * one gallery shape, drawn in the unit box and scaled into the drag box
 */
interface ShapeDef {
	/**
	 * null when the shape follows drawn points rather than a box
	 */
	outline: ShapeSubpath[] | null
	/**
	 * true when the shape has an interior that Fill can paint
	 */
	fillable: boolean
	/**
	 * curve and polygon
	 */
	multiStep: boolean
}


const OVAL_TAIL_FROM = 160
const OVAL_TAIL_TO = 125

const CLOUD_BUMPS = 9
const CLOUD_BULGE = 0.5

const ARROW_RIGHT: Point[] = [
	at(0, 0.3),
	at(0.55, 0.3),
	at(0.55, 0),
	at(1, 0.5),
	at(0.55, 1),
	at(0.55, 0.7),
	at(0, 0.7),
]

const ARROW_DOWN = ARROW_RIGHT.map(p => at(p.y, p.x))

function arc(
	center: Point,
	radius: Point,
	from: number,
	to: number,
): ShapeSegment[] {
	const { x: cx, y: cy } = center
	const { x: rx, y: ry } = radius
	const segments: ShapeSegment[] = []
	let angle = from
	let a = from * DEG

	while (angle < to) {
		angle = Math.min((Math.floor(angle / 90) + 1) * 90, to)
		const b = angle * DEG
		const alpha = (4 / 3) * Math.tan((b - a) / 4)
		const pa = at(cx + rx * Math.cos(a), cy + ry * Math.sin(a))
		const pb = at(cx + rx * Math.cos(b), cy + ry * Math.sin(b))
		const c1 = at(
			pa.x - alpha * rx * Math.sin(a),
			pa.y + alpha * ry * Math.cos(a),
		)
		const c2 = at(
			pb.x + alpha * rx * Math.sin(b),
			pb.y - alpha * ry * Math.cos(b),
		)
		segments.push({ to: pb, c1, c2 })
		a = b
	}

	return segments
}

function at(x: number, y: number): Point {
	return { x, y }
}

function ellipse(cx: number, cy: number, rx: number, ry: number): ShapeSubpath {
	const center = at(cx, cy)
	const radius = at(rx, ry)
	return {
		start: at(cx + rx, cy),
		segments: arc(center, radius, 0, 360),
		closed: true,
	}
}

function mirror(points: Point[], axis: "x" | "y"): Point[] {
	return points.map(p => (axis === "x" ? at(1 - p.x, p.y) : at(p.x, 1 - p.y)))
}

function polyline(points: Point[], closed = true): ShapeSubpath {
	const [start, ...rest] = points
	return { start, segments: rest.map(to => ({ to })), closed }
}

function roundedBox(
	top: number,
	bottom: number,
	rx: number,
	ry: number,
	tail: Point[] = [],
): ShapeSubpath {
	const radius = at(rx, ry)

	return {
		start: at(rx, top),
		segments: [
			{ to: at(1 - rx, top) },
			...arc(at(1 - rx, top + ry), radius, -90, 0),
			{ to: at(1, bottom - ry) },
			...arc(at(1 - rx, bottom - ry), radius, 0, 90),
			...tail.map(to => ({ to })),
			{ to: at(rx, bottom) },
			...arc(at(rx, bottom - ry), radius, 90, 180),
			{ to: at(0, top + ry) },
			...arc(at(rx, top + ry), radius, 180, 270),
		],
		closed: true,
	}
}

function star(points: number, inner: number): ShapeSubpath {
	const corners: Point[] = []

	for (let i = 0; i < points * 2; i++) {
		const radius = i % 2 ? 0.5 * inner : 0.5
		const angle = (-90 + (i * 180) / points) * DEG
		const corner = at(
			0.5 + radius * Math.cos(angle),
			0.5 + radius * Math.sin(angle),
		)
		corners.push(corner)
	}

	return polyline(corners)
}

/**
 * the 23 gallery shapes; line, curve and polygon follow drawn points.
 */
export function shapeDefs(): Record<ShapeKind, ShapeDef> {
	const cloudCorners: Point[] = []
	for (let i = 0; i < CLOUD_BUMPS; i++) {
		const angle = ((i * 360) / CLOUD_BUMPS) * DEG
		const corner = at(
			0.5 + 0.4 * Math.cos(angle),
			0.34 + 0.3 * Math.sin(angle),
		)
		cloudCorners.push(corner)
	}

	const cloudSegments: ShapeSegment[] = []
	for (let i = 0; i < CLOUD_BUMPS; i++) {
		const a = cloudCorners[i]
		const b = cloudCorners[(i + 1) % CLOUD_BUMPS]
		const mx = (a.x + b.x) / 2 - 0.5
		const my = (a.y + b.y) / 2 - 0.34
		const radial = Math.hypot(mx, my) || 1
		const bulge = CLOUD_BULGE * Math.hypot(b.x - a.x, b.y - a.y)
		const ox = (mx / radial) * bulge
		const oy = (my / radial) * bulge

		cloudSegments.push({
			to: b,
			c1: at(a.x + (b.x - a.x) * 0.25 + ox, a.y + (b.y - a.y) * 0.25 + oy),
			c2: at(a.x + (b.x - a.x) * 0.75 + ox, a.y + (b.y - a.y) * 0.75 + oy),
		})
	}

	const ovalStart = at(
		0.5 + 0.5 * Math.cos(OVAL_TAIL_FROM * DEG),
		0.39 + 0.39 * Math.sin(OVAL_TAIL_FROM * DEG),
	)
	const ovalCenter = at(0.5, 0.39)
	const ovalRadius = at(0.5, 0.39)
	const ovalTo = OVAL_TAIL_TO + 360
	const ovalArc = arc(ovalCenter, ovalRadius, OVAL_TAIL_FROM, ovalTo)

	return {
		line: { outline: null, fillable: false, multiStep: false },
		curve: { outline: null, fillable: false, multiStep: true },
		oval: {
			outline: [ellipse(0.5, 0.5, 0.5, 0.5)],
			fillable: true,
			multiStep: false,
		},
		rect: {
			outline: [polyline([at(0, 0), at(1, 0), at(1, 1), at(0, 1)])],
			fillable: true,
			multiStep: false,
		},
		"rounded-rect": {
			outline: [roundedBox(0, 1, 0.14, 0.14)],
			fillable: true,
			multiStep: false,
		},
		polygon: { outline: null, fillable: true, multiStep: true },
		"right-triangle": {
			outline: [polyline([at(0, 0), at(0, 1), at(1, 1)])],
			fillable: true,
			multiStep: false,
		},
		triangle: {
			outline: [polyline([at(0.5, 0), at(1, 1), at(0, 1)])],
			fillable: true,
			multiStep: false,
		},
		diamond: {
			outline: [polyline([at(0.5, 0), at(1, 0.5), at(0.5, 1), at(0, 0.5)])],
			fillable: true,
			multiStep: false,
		},
		pentagon: {
			outline: [
				polyline([
					at(0.5, 0),
					at(1, 0.4),
					at(0.81, 1),
					at(0.19, 1),
					at(0, 0.4),
				]),
			],
			fillable: true,
			multiStep: false,
		},
		hexagon: {
			outline: [
				polyline([
					at(0.28, 0),
					at(0.72, 0),
					at(1, 0.5),
					at(0.72, 1),
					at(0.28, 1),
					at(0, 0.5),
				]),
			],
			fillable: true,
			multiStep: false,
		},
		"arrow-right": {
			outline: [polyline(ARROW_RIGHT)],
			fillable: true,
			multiStep: false,
		},
		"arrow-left": {
			outline: [polyline(mirror(ARROW_RIGHT, "x"))],
			fillable: true,
			multiStep: false,
		},
		"arrow-up": {
			outline: [polyline(mirror(ARROW_DOWN, "y"))],
			fillable: true,
			multiStep: false,
		},
		"arrow-down": {
			outline: [polyline(ARROW_DOWN)],
			fillable: true,
			multiStep: false,
		},
		"star-4": { outline: [star(4, 0.36)], fillable: true, multiStep: false },
		"star-5": { outline: [star(5, 0.382)], fillable: true, multiStep: false },
		"star-6": { outline: [star(6, 0.577)], fillable: true, multiStep: false },
		"callout-rounded": {
			outline: [
				roundedBox(0, 0.74, 0.12, 0.16, [
					at(0.44, 0.74),
					at(0.2, 1),
					at(0.3, 0.74),
				]),
			],
			fillable: true,
			multiStep: false,
		},
		"callout-oval": {
			outline: [
				{
					start: ovalStart,
					segments: [...ovalArc, { to: at(0.06, 1) }],
					closed: true,
				},
			],
			fillable: true,
			multiStep: false,
		},
		"callout-cloud": {
			outline: [
				{ start: cloudCorners[0], segments: cloudSegments, closed: true },
				ellipse(0.2, 0.83, 0.08, 0.08),
				ellipse(0.07, 0.95, 0.05, 0.05),
			],
			fillable: true,
			multiStep: false,
		},
		heart: {
			outline: [
				{
					start: at(0.5, 1),
					segments: [
						{ to: at(0.115, 0.19), c1: at(0.1, 0.66), c2: at(0, 0.41) },
						{ to: at(0.5, 0.22), c1: at(0.22, 0), c2: at(0.42, 0.02) },
						{ to: at(0.885, 0.19), c1: at(0.58, 0.02), c2: at(0.78, 0) },
						{ to: at(0.5, 1), c1: at(1, 0.41), c2: at(0.9, 0.66) },
					],
					closed: true,
				},
			],
			fillable: true,
			multiStep: false,
		},
		lightning: {
			outline: [
				polyline([
					at(0.67, 0),
					at(0, 0.55),
					at(0.42, 0.55),
					at(0.25, 1),
					at(1, 0.4),
					at(0.54, 0.4),
					at(0.75, 0),
				]),
			],
			fillable: true,
			multiStep: false,
		},
	}
}
