import { getOverlayState } from "engine/overlay"
import { translate } from "locales/translate"
import type { Rect } from "types/store.types"

/**
 * the measured size of the encoded picture, for the fourth status cell
 */
export function formatFileSize(bytes: number): string {
	const kb = Math.round(bytes / 1024)

	return kb >= 1024
		? translate("statusbar.cell.file-size-mb", { 0: (kb / 1024).toFixed(1) })
		: translate("statusbar.cell.file-size-kb", { 0: kb })
}

export function formatZoomPercent(zoom: number, precision = 0): string {
	const percent = Number((zoom * 100).toFixed(precision))
	return translate("statusbar.zoom.percent", { 0: percent })
}

/**
 * slider position nearest to the current zoom, including a fitted zoom factor
 */
export function zoomStepIndex(zoom: number, steps: readonly number[]): number {
	return steps.reduce((nearest, value, index) => {
		return Math.abs(value - zoom) < Math.abs(steps[nearest] - zoom)
			? index
			: nearest
	}, 0)
}

export function selectionBox(): Rect | null {
	const { draft, selection } = getOverlayState()
	return selection ?? draft?.bounds ?? null
}
