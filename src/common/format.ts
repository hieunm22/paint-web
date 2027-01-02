import {
	EXTENSIONS,
	FORMATS,
	MIME_TYPES,
	READ_ONLY_TYPES,
} from "common/constant"
import type { ImageFormat } from "types/store.types"

const DEFAULT_FORMAT: ImageFormat = "png"

const FORMAT_ALIASES: Partial<Record<ImageFormat, string[]>> = {
	jpeg: [".jpeg"],
	bmp: [".dib"],
}

/**
 * which of the five a file claims to be; anything else opens as png
 */
export function formatOfMime(mime: string): ImageFormat {
	const match = FORMATS.find(format => MIME_TYPES[format] === mime)
	return match ?? DEFAULT_FORMAT
}

/**
 * swaps whatever extension a name carries for the one the format uses
 */
export function withExtension(name: string, format: ImageFormat): string {
	const stem = name.replace(/\.[^./\\]+$/, "")
	return `${stem}${EXTENSIONS[format]}`
}

/**
 * name without its extension, which is what the save dialog shows
 */
export function stemOf(name: string): string {
	return name.replace(/\.[^./\\]+$/, "")
}

/**
 * the accept map both file pickers take, mime to the extensions it covers
 */
export function acceptFor(format: ImageFormat): Record<string, string[]> {
	return {
		[MIME_TYPES[format]]: [
			EXTENSIONS[format],
			...(FORMAT_ALIASES[format] ?? []),
		],
	}
}

/**
 * every format at once plus the ones only read, for the open picker
 */
export function acceptAnyImage(): Record<string, string[]> {
	return Object.assign({}, ...FORMATS.map(acceptFor), READ_ONLY_TYPES)
}

/**
 * a type the app opens and cannot write, by name where the type is missing
 */
export function isReadOnlyImage(file: File): boolean {
	if (file.type in READ_ONLY_TYPES) return true

	const name = file.name.toLowerCase()
	const extensions = Object.values(READ_ONLY_TYPES).flat()
	return extensions.some(extension => name.endsWith(extension))
}

/**
 * recognizes image files when a clipboard or file manager omits their MIME type
 */
export function isImageFile(file: File): boolean {
	if (file.type.startsWith("image/") || isReadOnlyImage(file)) return true

	const name = file.name.toLowerCase()
	const extensions = [
		...Object.values(EXTENSIONS),
		...Object.values(FORMAT_ALIASES).flat(),
	]
	return extensions.some(ext => name.endsWith(ext))
}

function isToday(date: Date): boolean {
	const today = new Date().toDateString()
	return date.toDateString() === today
}

/**
 * today reads as its time, any other day as its date
 */
export function stampLabel(stamp: number, locale: string): string {
	const date = new Date(stamp)
	if (isToday(date))
		return date.toLocaleTimeString([], {
			hour: "numeric",
			minute: "2-digit",
			hour12: false,
		})

	return date.toLocaleDateString(locale)
}

/**
 * the time behind a date label, null where the label already is the time
 */
export function stampTooltip(stamp: number, locale: string): string | null {
	const date = new Date(stamp)
	return isToday(date) ? null : date.toLocaleTimeString(locale)
}
