import { describe, expect, it } from "vitest"
import reducer, {
	setZoom,
	toggleFitZoom,
	zoomAround,
	zoomAt,
	zoomIn,
	zoomOut,
} from "./viewSlice"

describe("fit zoom toggle", () => {
	it("toggles off even when the fitted zoom is already 100 percent", () => {
		const fitted = reducer(undefined, toggleFitZoom(1))
		expect(fitted.zoom).toBe(1)
		expect(fitted.zoomFitted).toBe(true)

		const actual = reducer(fitted, toggleFitZoom(1))
		expect(actual.zoom).toBe(1)
		expect(actual.zoomFitted).toBe(false)
	})

	it.each([
		setZoom(1),
		zoomIn(),
		zoomOut(),
		zoomAt({ zoom: 2, at: { x: 0, y: 0 } }),
		zoomAround({
			direction: "in",
			at: { x: 0, y: 0 },
			anchor: { x: 0, y: 0 },
		}),
	])("clears the fitted state on $type", action => {
		const fitted = reducer(undefined, toggleFitZoom(0.5))
		const changed = reducer(fitted, action)
		expect(changed.zoomFitted).toBe(false)
	})
})
