import type { IconDefinition } from "@fortawesome/free-solid-svg-icons"
import type { SelectionManager } from "engine/SelectionManager"
import type { Surface } from "engine/Surface"
import type {
	AppDispatch,
	BrushKind,
	Point,
	Rect,
	ShapeKind,
	StrokeStyle,
	TextOptions,
	ToolId,
} from "types/store.types"

export interface Size {
	width: number
	height: number
}

/**
 * the three stacked canvases one Surface drives
 */
export interface SurfaceLayers {
	base: HTMLCanvasElement
	preview: HTMLCanvasElement
	overlay: HTMLCanvasElement
}

/**
 * one pixel, channels 0-255
 */
export interface RGBA {
	r: number
	g: number
	b: number
	a: number
}

/**
 * hue runs to 239 and the other two to 240, not to 360 and 100
 */
export interface WinHsl {
	h: number
	s: number
	l: number
}

/**
 * the flat nib of a calligraphy brush, stamped at a fixed angle
 */
export interface BrushNib {
	/**
	 * degrees, measured clockwise because y points down
	 */
	angle: number
	/**
	 * short side of the nib as a multiple of the stroke width
	 */
	thickness: number
}

/**
 * the scatter an airbrush keeps up for as long as the button is held
 */
export interface BrushSpray {
	/**
	 * radius of the scatter disc as a multiple of the stroke width
	 */
	radius: number
	/**
	 * dots laid down per sample
	 */
	rate: number
}

/**
 * how one brush lays paint down; the tool reads it once per segment
 */
export interface BrushSpec {
	/**
	 * stroke width as a multiple of the tool size
	 */
	width: number
	/**
	 * opacity of a single pass
	 */
	alpha: number
	nib?: BrushNib
	spray?: BrushSpray
	/**
	 * parallel passes, spread sideways over `jitter` stroke widths
	 */
	passes?: number
	jitter?: number
	/**
	 * painted through a noise tile, which is what grains a crayon
	 */
	grain?: boolean
	/**
	 * darkens what it crosses instead of covering it
	 */
	multiply?: boolean
	/**
	 * blur radius in image pixels, for paint that bleeds
	 */
	blur?: number
	/**
	 * opacity at a standstill and at full speed; between them it slides
	 */
	speed?: [number, number]
	/**
	 * the stroke runs dry over its length, down to this share of `alpha`
	 */
	dry?: number
}

/**
 * one sampled pointer position. a pen carries what it reports about the touch
 * with it; every other device leaves both fields null and draws as Paint does.
 */
export interface StrokePoint extends Point {
	/**
	 * 0 to 1, already smoothed, or null where no force was measured
	 */
	pressure: number | null
	/**
	 * how far the pen leans along each axis, in degrees
	 */
	tilt: Point | null
}

/**
 * which button started the gesture, plus keys
 */
export interface Modifiers {
	/**
	 * the gesture uses color 2
	 */
	secondary: boolean
	shift: boolean
	alt: boolean
	/**
	 * held while dragging a selection, it duplicates instead of moving
	 */
	ctrl: boolean
}

/**
 * everything a tool may touch. the tool itself holds no reference to react
 */
export interface ToolContext {
	base: CanvasRenderingContext2D
	preview: CanvasRenderingContext2D
	/**
	 * chrome that is not part of the bitmap
	 */
	overlay: CanvasRenderingContext2D
	overlaySize: Size
	surface: Surface
	color1: string
	color2: string
	size: number
	opacity: number
	/**
	 * current view zoom, which only the magnifier steps through
	 */
	zoom: number
	shape: ShapeKind
	/**
	 * which of the nine brushes the gallery has selected
	 */
	brush: BrushKind
	outline: StrokeStyle
	fill: StrokeStyle
	/**
	 * color 2 drops out of a lifted selection when this is on
	 */
	transparent: boolean
	/**
	 * font and background of the text box, which only the text tool reads
	 */
	text: TextOptions
	doc: Size
	/**
	 * the one floating selection, shared by both select tools
	 */
	selection: SelectionManager
	dispatch: AppDispatch
	/**
	 * it snapshots them for undo
	 */
	markDirty: (rect: Rect) => void
	defer: (label: HistoryLabel, work: Promise<void>) => void
}

/**
 * the very glyph the ribbon shows for that tool, plus the spot in it that sits
 * on the pointer. an icon definition carries no hotspot
 */
export interface CursorArt {
	/**
	 * icon definition from the icon package, artwork included
	 */
	icon: IconDefinition
	/**
	 * longest side of the drawn glyph, in css pixels
	 */
	size: number
	/**
	 * the pencil writes at 0.04, 0.95
	 */
	hotX: number
	hotY: number
}

/**
 * what crosses to the fill worker; the pixel buffer travels, it is not copied
 */
export interface FillRequest {
	buffer: ArrayBuffer
	width: number
	height: number
	seed: Point
	color: RGBA
}

export interface FillResponse {
	buffer: ArrayBuffer
	/**
	 * the box that changed, or null when the seed already held that color
	 */
	dirty: Rect | null
}

/**
 * what crosses to the gif worker; the pixel buffer travels, it is not copied
 */
export interface GifRequest {
	buffer: ArrayBuffer
	width: number
	height: number
}

export interface GifResponse {
	/**
	 * the finished gif file, ready to wrap in a Blob
	 */
	buffer: ArrayBuffer
}

/**
 * the file's bytes, transferred to the heif worker rather than copied
 */
export interface HeifRequest {
	buffer: ArrayBuffer
}

export interface HeifResponse {
	/**
	 * rgba pixels of the primary picture, null when nothing could be read
	 */
	buffer: ArrayBuffer | null
	width: number
	height: number
	error: string | null
}

/**
 * what crosses to the encode worker; the pixel buffer travels, it is not copied
 */
export interface EncodeRequest {
	buffer: ArrayBuffer
	width: number
	height: number
	/**
	 * the mime type the file is written with
	 */
	type: string
	/**
	 * true picks the hand-written writer, which needs no canvas at all
	 */
	bmp: boolean
	/**
	 * jpeg and webp alone read it
	 */
	quality?: number
}

export interface EncodeResponse {
	/**
	 * the finished file. a Blob crosses by reference rather than by copy
	 */
	blob: Blob | null
	/**
	 * why nothing came back, which a thrown promise cannot report
	 */
	error: string | null
}

/**
 * a history step keeps keys, which let the undo list follow a language change
 */
export interface HistoryLabel {
	key: string
	/**
	 * the brush or shape named inside the label
	 */
	detailKey?: string
}

export interface Tool {
	readonly id: ToolId
	/**
	 * history label for the step this tool pushes
	 */
	readonly label: HistoryLabel
	begin: (pt: StrokePoint, mods: Modifiers, ctx: ToolContext) => void
	update?: (pts: StrokePoint[], mods: Modifiers, ctx: ToolContext) => void
	end?: (pt: StrokePoint, mods: Modifiers, ctx: ToolContext) => void
	/**
	 * the user switched tool mid-gesture
	 */
	cancel?: (ctx: ToolContext) => void
	/**
	 * a shape waiting for Enter, a selection waiting to be dropped
	 */
	isPending?: (ctx: ToolContext) => boolean
	/**
	 * does the point land on what the tool is holding?
	 */
	hitTest?: (pt: Point, ctx: ToolContext) => boolean
	/**
	 * bakes the held object; the engine snapshots and flattens around it
	 */
	commit?: (ctx: ToolContext) => void
	/**
	 * redraws the held object after a color, size or style change
	 */
	repaint?: (ctx: ToolContext) => void
	/**
	 * css cursor for the pixel under the pointer, or null for the tool's own.
	 * a resize arrow says which way a handle drags, which no drawn glyph can.
	 */
	cursorAt?: (pt: Point, ctx: ToolContext) => string | null
	/**
	 * draws hover guidance on the overlay, in css pixels relative to the pane.
	 * a tool that declares it gets called on every pointer move.
	 */
	paintOverlay?: (screen: Point, ctx: ToolContext) => void
}

/**
 * which way a flip folds the picture
 */
export type FlipAxis = "h" | "v"

/**
 * two scale factors and two shear angles
 */
export interface TransformSpec {
	scaleX: number
	scaleY: number
	/**
	 * degrees, limited to the open range between -90 and 90
	 */
	skewH: number
	skewV: number
}

/**
 * swaps a picture for another one; every image operation is one of these
 */
export type ImageRecipe = (source: HTMLCanvasElement) => HTMLCanvasElement

/**
 * one cubic or straight step of a normalized shape outline
 */
export interface ShapeSegment {
	to: Point
	/**
	 * a segment with none is a line
	 */
	c1?: Point
	c2?: Point
}

export interface ShapeSubpath {
	start: Point
	segments: ShapeSegment[]
	closed: boolean
}

/**
 * what the canvas draws around an unfinished object, in image pixels
 */
export interface OverlayShape {
	/**
	 * dashed box, absent for a line or a curve
	 */
	bounds: Rect | null
	handles: Point[]
}

export interface OverlayState {
	/**
	 * marching ants, live while a marquee or a floating selection moves
	 */
	selection: Rect | null
	/**
	 * the traced corners of a free-form selection; null when it is a box
	 */
	lasso: Point[] | null
	/**
	 * the eight handles of a settled selection, absent while one is drawn
	 */
	grips: Point[] | null
	draft: OverlayShape | null
	/**
	 * the open text box, which react fills with a real textarea
	 */
	text: Rect | null
}
