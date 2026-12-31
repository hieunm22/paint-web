import { applyPalette, GIFEncoder, quantize } from "gifenc"
import type { GifRequest, GifResponse } from "types/engine.types"

/**
 * quantizing a megapixel to 256 colors stalls a frame badly. the dom lib is
 * the one loaded
 */
const worker = self as unknown as Worker

const COLORS = 256
const FORMAT = "rgba4444"

worker.onmessage = ({ data }: MessageEvent<GifRequest>) => {
	const { buffer, height, width } = data
	const rgba = new Uint8ClampedArray(buffer)

	const palette = quantize(rgba, COLORS, { format: FORMAT, oneBitAlpha: true })
	const index = applyPalette(rgba, palette, FORMAT)
	const clear = palette.findIndex(color => color[3] === 0)

	const gif = GIFEncoder()
	gif.writeFrame(index, width, height, {
		palette,
		transparent: clear >= 0,
		transparentIndex: Math.max(clear, 0),
	})
	gif.finish()

	const bytes = gif.bytes()
	const response: GifResponse = { buffer: bytes.buffer }
	worker.postMessage(response, [response.buffer])
}
