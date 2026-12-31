import { describe, expect, it } from "vitest"
import {
	hexToRgba,
	rgbaToHex,
	rgbaToWinHsl,
	sameColor,
	winHslToRgba,
} from "engine/color"

describe("hexToRgba", () => {
	it("reads a palette color", () => {
		expect(hexToRgba("#ED1C24")).toEqual({ r: 237, g: 28, b: 36, a: 255 })
	})

	it("comes back opaque black when the string is not a color", () => {
		expect(hexToRgba("transparent")).toEqual({ r: 0, g: 0, b: 0, a: 255 })
	})
})

describe("rgbaToHex", () => {
	it("pads every channel to two digits", () => {
		expect(rgbaToHex({ r: 0, g: 162, b: 232, a: 255 })).toBe("#00a2e8")
	})

	it("round trips a palette color", () => {
		const channels = hexToRgba("#B5E61D")

		expect(rgbaToHex(channels)).toBe("#b5e61d")
	})
})

describe("rgbaToWinHsl", () => {
	it("counts on the scales the Windows dialog prints", () => {
		const red = hexToRgba("#ff0000")
		const green = hexToRgba("#00ff00")
		const blue = hexToRgba("#0000ff")

		expect(rgbaToWinHsl(red)).toEqual({ h: 0, s: 240, l: 120 })
		expect(rgbaToWinHsl(green)).toEqual({
			h: 80,
			s: 240,
			l: 120,
		})
		expect(rgbaToWinHsl(blue)).toEqual({
			h: 160,
			s: 240,
			l: 120,
		})
	})

	it("reports no hue and no saturation for a gray", () => {
		const gray = hexToRgba("#808080")
		const white = hexToRgba("#ffffff")

		expect(rgbaToWinHsl(gray)).toEqual({ h: 0, s: 0, l: 120 })
		expect(rgbaToWinHsl(white)).toEqual({ h: 0, s: 0, l: 240 })
	})
})

describe("winHslToRgba", () => {
	it("comes back to the primaries and the grays exactly", () => {
		for (const hex of ["#ff0000", "#00ff00", "#0000ff", "#000000", "#808080"]) {
			const source = hexToRgba(hex)
			const hsl = rgbaToWinHsl(source)
			const channels = winHslToRgba(hsl)
			expect(rgbaToHex(channels)).toBe(hex)
		}
	})

	it("comes back within a step or two for anything else", () => {
		for (const hex of ["#ed1c24", "#00a2e8", "#b5e61d"]) {
			const from = hexToRgba(hex)
			const hsl = rgbaToWinHsl(from)
			const back = winHslToRgba(hsl)
			expect(Math.abs(back.r - from.r)).toBeLessThanOrEqual(3)
			expect(Math.abs(back.g - from.g)).toBeLessThanOrEqual(3)
			expect(Math.abs(back.b - from.b)).toBeLessThanOrEqual(3)
		}
	})

	it("darkens to black and lightens to white whatever the hue", () => {
		expect(winHslToRgba({ h: 160, s: 240, l: 0 })).toEqual({
			r: 0,
			g: 0,
			b: 0,
			a: 255,
		})
		expect(winHslToRgba({ h: 160, s: 240, l: 240 })).toEqual({
			r: 255,
			g: 255,
			b: 255,
			a: 255,
		})
	})
})

describe("sameColor", () => {
	it("compares alpha too, which the fill relies on", () => {
		const opaque = { r: 1, g: 2, b: 3, a: 255 }
		expect(sameColor(opaque, { ...opaque })).toBe(true)
		expect(sameColor(opaque, { ...opaque, a: 0 })).toBe(false)
	})
})
