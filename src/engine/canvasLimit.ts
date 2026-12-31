import type { Size } from "types/engine.types"

const CANVAS_AREA_FALLBACK = 4096 * 4096

/**
 * the largest area already seen to work, and the smallest known to fail
 */
let good = 0
let bad = Number.POSITIVE_INFINITY

export function fitsCanvas({ height, width }: Size): boolean {
	const area = width * height
	if (area <= 0) return false
	if (area <= good) return true
	if (area >= bad) return false

	if (typeof document === "undefined") return area <= CANVAS_AREA_FALLBACK

	if (probe(width, height)) {
		good = area
		return true
	}

	bad = area
	return false
}

/**
 * it is drawing on one and reading the far corner back that proves the memory
 * was really there
 */
function probe(width: number, height: number): boolean {
	const canvas = document.createElement("canvas")
	canvas.width = width
	canvas.height = height

	try {
		const ctx = canvas.getContext("2d")
		if (!ctx || canvas.width !== width || canvas.height !== height) return false

		ctx.fillStyle = "#ffffff"
		ctx.fillRect(width - 1, height - 1, 1, 1)
		return ctx.getImageData(width - 1, height - 1, 1, 1).data[3] === 255
	} catch {
		return false
	} finally {
		canvas.width = 0
		canvas.height = 0
	}
}
