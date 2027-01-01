import {
	DEFAULT_DOCUMENT,
	FALLBACK_LANGUAGE,
	FORMATS,
	LANGUAGES,
	MAX_DIMENSION,
	QAT_DEFAULT,
	QAT_ORDER,
	SETTINGS_DEFAULT,
	SETTINGS_STORAGE_KEY,
	VIEW_TOGGLES_DEFAULT,
} from "common/constant"
import type { Size } from "types/engine.types"
import type { Language } from "types/locales.types"
import type {
	AppTheme,
	ImageFormat,
	QatItemId,
	Settings,
	UiStyle,
	ViewToggles,
} from "types/store.types"

/**
 * every setting the app keeps, read as one value
 */
export function readSettings(): Settings {
	try {
		const stored = localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "null"
		return parseSettings(JSON.parse(stored))
	} catch {
		return SETTINGS_DEFAULT
	}
}

/**
 * one field at a time. the rest is read back and written out as it stands
 */
export function writeSettings(change: Partial<Settings>): boolean {
	try {
		const next = JSON.stringify({ ...readSettings(), ...change })
		localStorage.setItem(SETTINGS_STORAGE_KEY, next)
		return true
	} catch {
		return false
	}
}

export function parseSettings(saved: unknown): Settings {
	const stored = saved as Partial<Settings> | null

	return {
		uiStyle: parseUiStyle(stored?.uiStyle),
		theme: parseTheme(stored?.theme),
		language: parseLanguage(stored?.language),
		qat: parseQat(stored?.qat),
		pageSize: parsePageSize(stored?.pageSize),
		saveFormat: parseSaveFormat(stored?.saveFormat),
		thumbnailWidth: parseThumbnailWidth(stored?.thumbnailWidth),
		view: parseViewToggles(stored?.view),
	}
}

function parseSaveFormat(saved: unknown): ImageFormat {
	const format = FORMATS.find(format => format === saved)
	return format ?? SETTINGS_DEFAULT.saveFormat
}

export function parseLanguage(saved: unknown): Language {
	return LANGUAGES.some(lang => lang.id === saved)
		? (saved as Language)
		: FALLBACK_LANGUAGE
}

export function parseQat(saved: unknown): QatItemId[] {
	if (!Array.isArray(saved)) return QAT_DEFAULT

	return QAT_ORDER.filter(id => saved.includes(id))
}

export function parsePageSize(saved: unknown): Size {
	const size = saved as Partial<Size> | null
	const width = usableSide(size?.width)
	const height = usableSide(size?.height)

	return width && height ? { width, height } : DEFAULT_DOCUMENT
}

export function parseThumbnailWidth(saved: unknown): number | null {
	return typeof saved === "number" && saved > 0 ? saved : null
}

export function parseViewToggles(saved: unknown): ViewToggles {
	const stored = saved as Partial<ViewToggles> | null

	return {
		showRuler: boolOr(stored?.showRuler, VIEW_TOGGLES_DEFAULT.showRuler),
		showGrid: boolOr(stored?.showGrid, VIEW_TOGGLES_DEFAULT.showGrid),
		showStatusBar: boolOr(
			stored?.showStatusBar,
			VIEW_TOGGLES_DEFAULT.showStatusBar,
		),
	}
}

function boolOr(value: unknown, fallback: boolean): boolean {
	return typeof value === "boolean" ? value : fallback
}

function usableSide(value: unknown): number {
	if (typeof value !== "number" || !Number.isInteger(value)) return 0

	return value >= 1 && value <= MAX_DIMENSION ? value : 0
}

export function parseTheme(saved: unknown): AppTheme {
	return saved === "light" || saved === "dark" || saved === "system"
		? saved
		: SETTINGS_DEFAULT.theme
}

export function parseUiStyle(saved: unknown): UiStyle {
	return saved === "windows-10" || saved === "windows-11"
		? saved
		: SETTINGS_DEFAULT.uiStyle
}
