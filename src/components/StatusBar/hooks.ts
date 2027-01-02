import { useEffect, useState, useSyncExternalStore } from "react"
import { ZOOM_STEPS } from "common/constant"
import { selectionBox } from "./common"
import { encodeImage } from "engine/codec"
import { getCursor, subscribeCursor } from "engine/cursor"
import { subscribeOverlay } from "engine/overlay"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { toggleFitZoom } from "store/slices/viewSlice"

/**
 * the spec asks for one second
 */
const SIZE_ESTIMATE_MS = 1000

export function useFitToWindow() {
	const dispatch = useAppDispatch()
	const { height, width } = useAppSelector(s => s.doc)

	return () => {
		const viewport = document.querySelector<HTMLElement>(".canvas__viewport")
		const stage = document.querySelector<HTMLElement>(".canvas__stage")
		const frame = document.querySelector<HTMLElement>(".canvas__frame")
		if (!viewport || !stage || !frame || width <= 0 || height <= 0) return

		const padding = getComputedStyle(stage)
		const border = getComputedStyle(frame)
		const availableWidth =
			viewport.offsetWidth -
			parseFloat(padding.paddingLeft) -
			parseFloat(padding.paddingRight) -
			parseFloat(border.borderLeftWidth) -
			parseFloat(border.borderRightWidth)
		const availableHeight =
			viewport.offsetHeight -
			parseFloat(padding.paddingTop) -
			parseFloat(padding.paddingBottom) -
			parseFloat(border.borderTopWidth) -
			parseFloat(border.borderBottomWidth)
		const zoom = Math.min(
			availableWidth / width,
			availableHeight / height,
			ZOOM_STEPS[ZOOM_STEPS.length - 1],
		)
		if (!Number.isFinite(zoom) || zoom <= 0) return

		dispatch(toggleFitZoom(zoom))
		viewport.scrollTo(0, 0)
	}
}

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
			const image = paint.readCommittedDocument()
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
