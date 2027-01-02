import type {
	BrushDefinition,
	FontStyleId,
	IconName,
	PrintMenuRow,
} from "types/components.types"
import type { BrushSpec, Size } from "types/engine.types"
import type { Language } from "types/locales.types"
import type {
	BrushKind,
	BrushSize,
	ImageFormat,
	Point,
	PrintSetup,
	QatItemId,
	Rect,
	Settings,
	ShapeKind,
	StrokeStyle,
	ViewToggles,
} from "types/store.types"

interface LanguageDef {
	id: Language
	labelKey: string
}

interface StrokeStyleDef {
	id: StrokeStyle
	labelKey: string
}

interface FontStyleDef {
	id: FontStyleId
	icon: IconName
	labelKey: string
	keyTip: string
}

/**
 * the one localStorage key keeps every setting the app lives under it.
 */
export const SETTINGS_STORAGE_KEY = "paint-web"

export const VIEW_TOGGLES_DEFAULT: ViewToggles = {
	showRuler: false,
	showGrid: false,
	showStatusBar: true,
}

export const QAT_ORDER: QatItemId[] = [
	"new",
	"open",
	"save",
	"undo",
	"redo",
	"print",
	"print-preview",
]

export const QAT_DEFAULT: QatItemId[] = ["save", "undo", "redo"]

export const SELECT_ICON_SIZE = 45

/**
 * same order as Paint's gallery
 */
export const SHAPE_ORDER: ShapeKind[] = [
	"line",
	"curve",
	"oval",
	"rect",
	"rounded-rect",
	"polygon",
	"triangle",
	"right-triangle",
	"diamond",
	"pentagon",
	"hexagon",
	"arrow-right",
	"arrow-left",
	"arrow-up",
	"arrow-down",
	"star-4",
	"star-5",
	"star-6",
	"callout-rounded",
	"callout-oval",
	"callout-cloud",
	"heart",
	"lightning",
]

export const SHAPE_LABEL_KEYS: Record<ShapeKind, string> = {
	line: "ribbon.shapes.line",
	curve: "ribbon.shapes.curve",
	oval: "ribbon.shapes.oval",
	rect: "ribbon.shapes.rect",
	"rounded-rect": "ribbon.shapes.rounded-rect",
	polygon: "ribbon.shapes.polygon",
	"right-triangle": "ribbon.shapes.right-triangle",
	triangle: "ribbon.shapes.triangle",
	diamond: "ribbon.shapes.diamond",
	pentagon: "ribbon.shapes.pentagon",
	hexagon: "ribbon.shapes.hexagon",
	"arrow-right": "ribbon.shapes.arrow-right",
	"arrow-left": "ribbon.shapes.arrow-left",
	"arrow-up": "ribbon.shapes.arrow-up",
	"arrow-down": "ribbon.shapes.arrow-down",
	"star-4": "ribbon.shapes.star-4",
	"star-5": "ribbon.shapes.star-5",
	"star-6": "ribbon.shapes.star-6",
	"callout-rounded": "ribbon.shapes.callout-rounded",
	"callout-oval": "ribbon.shapes.callout-oval",
	"callout-cloud": "ribbon.shapes.callout-cloud",
	heart: "ribbon.shapes.heart",
	lightning: "ribbon.shapes.lightning",
}

export const FALLBACK_LANGUAGE: Language = "en"

export const LANGUAGES: LanguageDef[] = [
	{ id: "en", labelKey: "filemenu.language.en" },
	{ id: "vi", labelKey: "filemenu.language.vi" },
]

export const CAN_SAVE_IN_PLACE =
	typeof window !== "undefined" && "showSaveFilePicker" in window

export const DEFAULT_DOCUMENT: Size = { width: 1152, height: 648 }

export const SETTINGS_DEFAULT: Settings = {
	uiStyle: "windows-10",
	theme: "system",
	language: FALLBACK_LANGUAGE,
	qat: QAT_DEFAULT,
	pageSize: DEFAULT_DOCUMENT,
	saveFormat: "png",
	thumbnailWidth: null,
	view: VIEW_TOGGLES_DEFAULT,
}

export const PAPER_COLOR = "#ffffff"

export const MIME_TYPES: Record<ImageFormat, string> = {
	png: "image/png",
	jpeg: "image/jpeg",
	bmp: "image/bmp",
	gif: "image/gif",
	webp: "image/webp",
	ico: "image/x-icon",
}

export const EXTENSIONS: Record<ImageFormat, string> = {
	png: ".png",
	jpeg: ".jpg",
	bmp: ".bmp",
	gif: ".gif",
	webp: ".webp",
	ico: ".ico",
}

export const FORMATS: ImageFormat[] = [
	"png",
	"jpeg",
	"bmp",
	"gif",
	"webp",
	"ico",
]

export const READ_ONLY_TYPES: Record<string, string[]> = {
	"image/heic": [".heic"],
	"image/heic-sequence": [".heics"],
	"image/heif": [".heif"],
	"image/heif-sequence": [".heifs"],
	"image/x-heic": [".heic"],
	"image/x-heif": [".heif"],
}

export const MAX_DIMENSION = 8000

export const MM_PER_INCH = 25.4

export const DEFAULT_PRINT_SETUP: PrintSetup = {
	paper: "a4",
	orientation: "portrait",
	margins: { top: 10, right: 10, bottom: 10, left: 10 },
	centerH: true,
	centerV: true,
	fit: true,
	scale: 100,
}

export const MAX_MARGIN = 60

export const MAX_PRINT_SCALE = 400

export const PRESSURE_SMOOTHING = 0.3

export const ZOOM_STEPS = [0.125, 0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8]

export const BOX_HANDLE_SPOTS: Point[] = [
	{ x: 0, y: 0 },
	{ x: 0.5, y: 0 },
	{ x: 1, y: 0 },
	{ x: 0, y: 0.5 },
	{ x: 1, y: 0.5 },
	{ x: 0, y: 1 },
	{ x: 0.5, y: 1 },
	{ x: 1, y: 1 },
]

export const BOX_CURSORS = [
	"nwse-resize",
	"ns-resize",
	"nesw-resize",
	"ew-resize",
	"ew-resize",
	"nesw-resize",
	"ns-resize",
	"nwse-resize",
]

export const MOVE_CURSOR = "move"

export const NO_AUTOFILL = {
	autoComplete: "off",
	autoCorrect: "off",
	autoCapitalize: "off",
	spellCheck: false,
} as const

export const POINT_TO_PIXEL = 96 / 72

export const TEXT_LINE_HEIGHT = 1.2

export const TEXT_PADDING = 1

/**
 * the 9 brushes, every measure relative to the chosen size.
 */
export const BRUSH_CHOICES: BrushDefinition[] = [
	{ id: "brush", icon: "brush", labelKey: "ribbon.brushes.brush" },
	{
		id: "calligraphy1",
		icon: "calligraphy",
		labelKey: "ribbon.brushes.calligraphy1",
		rotate: -45,
	},
	{
		id: "calligraphy2",
		icon: "calligraphy",
		labelKey: "ribbon.brushes.calligraphy2",
		rotate: 45,
	},
	{
		id: "airbrush",
		icon: "airbrush",
		labelKey: "ribbon.brushes.airbrush",
	},
	{ id: "oil", icon: "oil", labelKey: "ribbon.brushes.oil" },
	{ id: "crayon", icon: "pencil", labelKey: "ribbon.brushes.crayon" },
	{ id: "marker", icon: "marker", labelKey: "ribbon.brushes.marker" },
	{
		id: "natural-pencil",
		icon: "natural-pencil",
		labelKey: "ribbon.brushes.natural-pencil",
	},
	{
		id: "watercolor",
		icon: "watercolor",
		labelKey: "ribbon.brushes.watercolor",
	},
]

export const BRUSH_SPECS: Record<BrushKind, BrushSpec> = {
	brush: { width: 2, alpha: 1 },
	calligraphy1: { width: 2, alpha: 1, nib: { angle: -45, thickness: 0.25 } },
	calligraphy2: { width: 2, alpha: 1, nib: { angle: 45, thickness: 0.25 } },
	airbrush: { width: 1, alpha: 0.08, spray: { radius: 3, rate: 40 } },
	oil: { width: 1.6, alpha: 0.4, passes: 5, jitter: 0.6, dry: 0.45 },
	crayon: { width: 2, alpha: 0.6, grain: true },
	marker: { width: 2, alpha: 0.4, multiply: true },
	"natural-pencil": { width: 1, alpha: 0.9, speed: [0.9, 0.5] },
	watercolor: { width: 3, alpha: 0.05, passes: 3, blur: 1 },
}

export const SPRAY_INTERVAL_MS = 16

/**
 * Paint offers only these 4 sizes
 */
export const BRUSH_SIZES: BrushSize[] = [1, 3, 5, 8]

/**
 * shared by the Outline and Fill menus
 */
export const STROKE_STYLES: StrokeStyleDef[] = [
	{ id: "none", labelKey: "ribbon.stroke.none" },
	{ id: "solid", labelKey: "ribbon.stroke.solid" },
	{ id: "crayon", labelKey: "ribbon.stroke.crayon" },
	{ id: "marker", labelKey: "ribbon.stroke.marker" },
	{ id: "oil", labelKey: "ribbon.stroke.oil" },
	{ id: "natural-pencil", labelKey: "ribbon.stroke.natural-pencil" },
	{ id: "watercolor", labelKey: "ribbon.stroke.watercolor" },
]

/**
 * the point sizes Paint's size box offers
 */
export const FONT_SIZES = [
	8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72,
]

/**
 * the 4 character styles, each a toggle of its own
 */
export const FONT_STYLES: FontStyleDef[] = [
	{
		id: "bold",
		icon: "bold",
		labelKey: "ribbon.font.bold",
		keyTip: "B",
	},
	{
		id: "italic",
		icon: "italic",
		labelKey: "ribbon.font.italic",
		keyTip: "I",
	},
	{
		id: "underline",
		icon: "underline",
		labelKey: "ribbon.font.underline",
		keyTip: "U",
	},
	{
		id: "strikethrough",
		icon: "strikethrough",
		labelKey: "ribbon.font.strikethrough",
		keyTip: "S",
	},
]

/**
 * which way each arrow walks the toolbar; every other key is left alone
 */
export const ARROW_STEPS: Record<string, number | undefined> = {
	ArrowRight: 1,
	ArrowLeft: -1,
}

/**
 * gap kept between a menu or dialog and the viewport edge
 */
export const EDGE_GAP = 4

/**
 * radians in one degree
 */
export const DEG = Math.PI / 180

export const ORIGIN: Point = { x: 0, y: 0 }

export const EMPTY_SIZE: Size = { width: 0, height: 0 }

export const EMPTY_RECT: Rect = { x: 0, y: 0, w: 0, h: 0 }

/**
 * the Print flyout, in the order Paint lists it
 */
export const PRINT_MENU_ROWS: PrintMenuRow[] = [
	{
		labelKey: "filemenu.print.print",
		icon: "print",
		shortcutKey: "shortcut.file.print",
	},
	{
		labelKey: "filemenu.print.page-setup",
		icon: "pageSetup",
		dialog: "page-setup",
	},
	{
		labelKey: "filemenu.print.preview",
		icon: "magnifier",
		dialog: "print-preview",
	},
]

/**
 * the 4 formats Save as offers in one click; the rest go via the dialog
 */
export const QUICK_SAVE_FORMATS: ImageFormat[] = ["png", "jpeg", "bmp", "gif"]

/**
 * menu id the Save as flyout is registered under
 */
export const SAVE_AS_MENU = "file-save-as"

/**
 * menu id the Print flyout is registered under
 */
export const PRINT_MENU = "file-print"

/**
 * the panel's own heading, which the recents list comes back under
 */
export const RECENT_TITLE_KEY = "filemenu.recent.title"
