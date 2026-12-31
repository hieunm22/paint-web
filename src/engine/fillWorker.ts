import type { FillRequest, FillResponse, RGBA } from "types/engine.types"
import type { Point, Rect } from "types/store.types"

interface FillResult {
	image: ImageData
	dirty: Rect | null
}

/**
 * spinning a module worker up costs ~10 ms
 */
let worker: Worker | null = null

function ensureWorker(): Worker {
	if (!worker) {
		worker = new Worker(new URL("./fill.worker.ts", import.meta.url), {
			type: "module",
		})
	}
	return worker
}

/**
 * runs the fill off the main thread. it blocks new gestures while a fill is in flight
 */
export function floodFillOffThread(
	image: ImageData,
	seed: Point,
	color: RGBA,
): Promise<FillResult> {
	const { height, width } = image
	const instance = ensureWorker()

	return new Promise((resolve, reject) => {
		const onMessage = ({ data }: MessageEvent<FillResponse>) => {
			cleanup()
			const pixels = new Uint8ClampedArray(data.buffer)
			resolve({
				image: new ImageData(pixels, width, height),
				dirty: data.dirty,
			})
		}
		const onError = (e: ErrorEvent) => {
			cleanup()
			// the worker is suspect once it has thrown; the next fill builds a new one
			worker = null
			instance.terminate()
			reject(e.error ?? new Error("fill worker failed"))
		}
		const cleanup = () => {
			instance.removeEventListener("message", onMessage)
			instance.removeEventListener("error", onError)
		}

		instance.addEventListener("message", onMessage)
		instance.addEventListener("error", onError)

		const request: FillRequest = {
			buffer: image.data.buffer,
			width,
			height,
			seed,
			color,
		}
		instance.postMessage(request, [request.buffer])
	})
}
