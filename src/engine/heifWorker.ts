import type { HeifRequest, HeifResponse } from "types/engine.types"

/**
 * loads the decoder only if a worker cannot run it
 */
async function decodeHeifOnMainThread(file: Blob): Promise<ImageData> {
	const { default: createHeif } = await import(
		"libheif-js/libheif-wasm/libheif-bundle.mjs"
	)
	const libheif = await createHeif()
	const buffer = await file.arrayBuffer()
	const images = new libheif.HeifDecoder().decode(new Uint8Array(buffer))
	const image = images.find(one => one.is_primary()) ?? images[0]
	if (!image) throw new Error("no picture in the heif file")

	try {
		const pixels = new ImageData(image.get_width(), image.get_height())
		return await new Promise((resolve, reject) => {
			image.display(pixels, result =>
				result ? resolve(pixels) : reject(new Error("cannot decode heif")),
			)
		})
	} finally {
		images.forEach(one => one.free())
	}
}

/**
 * decodes one heif file off the main thread.
 * the decoder heap grows to the picture and never shrinks back
 */
async function decodeHeifOffThread(file: Blob): Promise<ImageData> {
	const buffer = await file.arrayBuffer()
	const worker = new Worker(new URL("./heif.worker.ts", import.meta.url), {
		type: "module",
	})

	return new Promise((resolve, reject) => {
		const onMessage = ({ data }: MessageEvent<HeifResponse>) => {
			worker.terminate()
			if (!data.buffer) {
				reject(new Error(data.error ?? "cannot decode heif"))
				return
			}
			const pixels = new Uint8ClampedArray(data.buffer)
			resolve(new ImageData(pixels, data.width, data.height))
		}
		const onError = (e: ErrorEvent) => {
			worker.terminate()
			reject(e.error ?? new Error("heif worker failed"))
		}

		worker.addEventListener("message", onMessage)
		worker.addEventListener("error", onError)

		const request: HeifRequest = { buffer }
		worker.postMessage(request, [buffer])
	})
}

/**
 * uses the worker when available, with a main-thread fallback for Safari
 */
export async function decodeHeif(file: Blob): Promise<ImageData> {
	try {
		return await decodeHeifOffThread(file)
	} catch {
		return decodeHeifOnMainThread(file)
	}
}
