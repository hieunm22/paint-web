import { describe, expect, it } from "vitest"
import {
	isImageFile,
	isReadOnlyImage,
	stampLabel,
	stampTooltip,
} from "./format"

function file(name: string, type: string): File {
	return { name, type } as File
}

describe("image files", () => {
	it("accepts HEIC MIME variations", () => {
		const sequence = file("photo.heic", "image/heic-sequence")
		const xHeic = file("photo.heic", "image/x-heic")

		expect(isImageFile(sequence)).toBe(true)
		expect(isImageFile(xHeic)).toBe(true)
	})

	it("recognizes HEIF files without a MIME type", () => {
		const heif = file("photo.HEIF", "")
		const heifs = file("photo.HEIFS", "")

		expect(isReadOnlyImage(heif)).toBe(true)
		expect(isReadOnlyImage(heifs)).toBe(true)
	})

	it("recognizes WEBP files without a MIME type", () => {
		const webp = file("photo.WEBP", "")

		expect(isImageFile(webp)).toBe(true)
	})
})

describe("stamps", () => {
	it("shows today as its time with no tooltip", () => {
		const now = new Date()
		now.setHours(14, 35, 45, 0)

		expect(stampLabel(now.getTime(), "en")).toBe("14:35")
		expect(stampLabel(now.getTime(), "vi")).toBe("14:35")
		expect(stampTooltip(now.getTime(), "en")).toBeNull()
	})

	it("shows another day as its date with the time in the tooltip", () => {
		const past = new Date(2000, 0, 15, 8, 30)
		const date = past.toLocaleDateString("en")
		const time = past.toLocaleTimeString("en")

		expect(stampLabel(past.getTime(), "en")).toBe(date)
		expect(stampTooltip(past.getTime(), "en")).toBe(time)
	})
})
