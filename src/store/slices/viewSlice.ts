import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { ZOOM_STEPS } from "common/constant"
import { readSettings } from "common/settings"
import type {
	Point,
	ViewState,
	ZoomDirection,
} from "types/store.types"

/**
 * one wheel notch with Ctrl held, about the pixel under the pointer
 */
interface ZoomAroundPayload {
	direction: ZoomDirection
	at: Point
	anchor: Point
}

interface ZoomAtPayload {
	zoom: number
	at: Point
}

const settings = readSettings()

const initialState: ViewState = {
	zoom: 1,
	zoomFitted: false,
	focus: null,
	...settings.view,
	showThumbnail: false,
	fullScreen: false,
}

type ToggleKey =
	"showRuler" | "showGrid" | "showStatusBar" | "showThumbnail" | "fullScreen"

/**
 * the next stop on the ladder, or the same one at either end
 */
function steppedZoom(zoom: number, direction: ZoomDirection): number {
	if (direction === "in") return ZOOM_STEPS.find(z => z > zoom) ?? zoom

	return [...ZOOM_STEPS].reverse().find(z => z < zoom) ?? zoom
}

const viewSlice = createSlice({
	name: "view",
	initialState,
	reducers: {
		toggleFitZoom(state, action: PayloadAction<number>) {
			state.zoom = state.zoomFitted ? 1 : action.payload
			state.zoomFitted = !state.zoomFitted
		},
		setZoom(state, action: PayloadAction<number>) {
			state.zoomFitted = false
			state.zoom = action.payload
		},
		toggleView(state, action: PayloadAction<ToggleKey>) {
			state[action.payload] = !state[action.payload]
		},
		/**
		 * Ctrl+wheel keeps the pixel under the pointer where it is
		 */
		zoomAround(state, action: PayloadAction<ZoomAroundPayload>) {
			const { anchor, at, direction } = action.payload
			const zoom = steppedZoom(state.zoom, direction)
			if (zoom === state.zoom) return

			state.zoomFitted = false
			state.zoom = zoom
			state.focus = { x: at.x, y: at.y, zoom, anchor }
		},
		/**
		 * the magnifier zooms about the pixel that was clicked, as Paint does
		 */
		zoomAt(state, action: PayloadAction<ZoomAtPayload>) {
			const { at, zoom } = action.payload
			state.zoomFitted = false
			state.zoom = zoom
			state.focus = { x: at.x, y: at.y, zoom, anchor: null }
		},
		zoomIn(state) {
			state.zoomFitted = false
			state.zoom = steppedZoom(state.zoom, "in")
		},
		zoomOut(state) {
			state.zoomFitted = false
			state.zoom = steppedZoom(state.zoom, "out")
		},
	},
})

export const {
	setZoom,
	toggleFitZoom,
	toggleView,
	zoomAround,
	zoomAt,
	zoomIn,
	zoomOut,
} = viewSlice.actions
export default viewSlice.reducer
