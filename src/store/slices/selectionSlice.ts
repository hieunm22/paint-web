import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { Rect, SelectionKind } from "types/store.types"

interface SelectionState {
	kind: SelectionKind
	bounds: Rect | null
	transparent: boolean
}

interface SetSelectionPayload {
	kind: "rect" | "free"
	bounds: Rect
}

const initialState: SelectionState = {
	kind: "none",
	bounds: null,
	transparent: false,
}

const selectionSlice = createSlice({
	name: "selection",
	initialState,
	reducers: {
		clearSelection(state) {
			state.kind = "none"
			state.bounds = null
		},
		setSelection(state, action: PayloadAction<SetSelectionPayload>) {
			state.kind = action.payload.kind
			state.bounds = action.payload.bounds
		},
		toggleTransparent(state) {
			state.transparent = !state.transparent
		},
	},
})

export const { clearSelection, setSelection, toggleTransparent } =
	selectionSlice.actions
export default selectionSlice.reducer
