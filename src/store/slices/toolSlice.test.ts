import { describe, expect, it } from "vitest"
import reducer, { setOpacity } from "./toolSlice"

describe("stroke opacity", () => {
	it("starts fully opaque and clamps finite whole percentages", () => {
		const initial = reducer(undefined, { type: "init" })
		expect(initial.opacity).toBe(100)
		for (const [input, expected] of [
			[-5, 0],
			[140, 100],
			[42.6, 43],
		]) {
			expect(reducer(initial, setOpacity(input)).opacity).toBe(expected)
		}
		for (const input of [NaN, Infinity, -Infinity]) {
			expect(reducer(initial, setOpacity(input)).opacity).toBe(100)
		}
	})
})
