import { useEffect, useState, useSyncExternalStore } from "react"
import { selectionBox } from "./common"
import { encodeImage } from "engine/codec"
import { getCursor, subscribeCursor } from "engine/cursor"
import { subscribeOverlay } from "engine/overlay"
import { paint } from "engine/PaintEngine"
import { useAppSelector } from "store/hooks"

/**
 * the spec asks for one second
 */
const SIZE_ESTIMATE_MS = 1000

/**
 * live pointer position, subscribed outside redux to limit re-renders to this cell
 */
export function useCursorPosition() {
	return useSyncExternalStore(subscribeCursor, getCursor)
}

/**
 * the selection or the shape being dragged; redux only hears about it at rest
 */
export function useSelectionBox() {
	return useSyncExternalStore(subscribeOverlay, selectionBox)
}

export function useEncodedSize(): number | null {
	const { format, height, width } = useAppSelector(s => s.doc)
	const revision = useAppSelector(s => s.history.revision)
	const [bytes, setBytes] = useState<number | null>(null)

	useEffect(() => {
		let live = true
		const timer = setTimeout(() => {
			const image = paint.readDocument()
			if (!image) return

			encodeImage(image, format).then(
				blob => live && setBytes(blob.size),
				() => live && setBytes(null),
			)
		}, SIZE_ESTIMATE_MS)

		return () => {
			live = false
			clearTimeout(timer)
		}
	}, [width, height, format, revision])

	return bytes
}
