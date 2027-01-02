/**
 * data model types, limited to what the UI layer needs
 */
import type { store } from "store"
import type { Size } from "types/engine.types"
import type { Language } from "types/locales.types"

export type AppDispatch = typeof store.dispatch
export type RootState = ReturnType<typeof store.getState>

export type ImageFormat = "png" | "jpeg" | "bmp" | "gif" | "webp" | "ico"

export type ToolId =
	| "pencil"
	| "fill"
	| "text"
	| "eraser"
	| "picker"
	| "magnifier"
	| "brush"
	| "shape"
	| "select-rect"
	| "select-free"

export type BrushKind =
	| "brush"
	| "calligraphy1"
	| "calligraphy2"
	| "airbrush"
	| "oil"
	| "crayon"
	| "marker"
	| "natural-pencil"
	| "watercolor"

export type ShapeKind =
	| "line"
	| "curve"
	| "oval"
	| "rect"
	| "rounded-rect"
	| "polygon"
	| "right-triangle"
	| "triangle"
	| "diamond"
	| "pentagon"
	| "hexagon"
	| "arrow-right"
	| "arrow-left"
	| "arrow-up"
	| "arrow-down"
	| "star-4"
	| "star-5"
	| "star-6"
	| "callout-rounded"
	| "callout-oval"
	| "callout-cloud"
	| "heart"
	| "lightning"

export type StrokeStyle =
	| "none"
	| "solid"
	| "crayon"
	| "marker"
	| "oil"
	| "natural-pencil"
	| "watercolor"

export type BrushSize = 1 | 3 | 5 | 8

/**
 * it exists only while a text box is open
 */
export type RibbonTabId = "home" | "view" | "text"

export interface Rect {
	x: number
	y: number
	w: number
	h: number
}
export interface Point {
	x: number
	y: number
}

export interface TextOptions {
	fontFamily: string
	fontSize: number
	bold: boolean
	italic: boolean
	underline: boolean
	strikethrough: boolean
	background: "transparent" | "opaque"
}

export type ColorSlotId = "color1" | "color2"

/**
 * one pixel read by the color picker, with the swatch it lands in
 */
export interface PickedColor {
	which: ColorSlotId
	hex: string
}

/**
 * the effect that applies it must not fire again when zoom alone changes
 */
export interface ZoomFocus {
	x: number
	y: number
	zoom: number
	/**
	 * where in the viewport that pixel stays; null puts it in the middle
	 */
	anchor: Point | null
}

export type ZoomDirection = "in" | "out"

export interface ViewState {
	zoom: number
	zoomFitted: boolean
	focus: ZoomFocus | null
	showRuler: boolean
	showGrid: boolean
	showStatusBar: boolean
	showThumbnail: boolean
	fullScreen: boolean
}

/**
 * the Show or hide checkboxes, the part of the view that outlives a visit
 */
export type ViewToggles = Pick<
	ViewState,
	"showRuler" | "showGrid" | "showStatusBar"
>

/**
 * everything that outlives a visit, held in localStorage as one value. a field
 * added here needs a default and a reader before it can be stored.
 */
export type AppTheme = "light" | "dark" | "system"

export type UiStyle = "windows-10" | "windows-11"

export interface Settings {
	uiStyle: UiStyle
	theme: AppTheme
	language: Language
	qat: QatItemId[]
	pageSize: Size
	saveFormat: ImageFormat
	/**
	 * the thumbnail then opens at its own width
	 */
	thumbnailWidth: number | null
	view: ViewToggles
}

export type SelectionKind = "none" | "rect" | "free"

export type PaperSize = "a4" | "letter"

export type PageOrientation = "portrait" | "landscape"

/**
 * the 4 page margins, in millimeters
 */
export interface PrintMargins {
	top: number
	right: number
	bottom: number
	left: number
}

/**
 * what Page setup collects, and what the print stylesheet is written from
 */
export interface PrintSetup {
	paper: PaperSize
	orientation: PageOrientation
	margins: PrintMargins
	centerH: boolean
	centerV: boolean
	/**
	 * shrinks a picture too big for the page; `scale` applies when it is off
	 */
	fit: boolean
	/**
	 * percent of the picture's natural size at 96 dots per inch
	 */
	scale: number
}

export type QatItemId =
	"new" | "open" | "save" | "undo" | "redo" | "print" | "print-preview"

export type DialogId =
	| "custom-zoom"
	| "resize-skew"
	| "edit-colors"
	| "image-properties"
	| "save-as"
	| "confirm-discard"
	| "about"
	| "settings"
	| "page-setup"
	| "print-preview"
	| "from-camera"
