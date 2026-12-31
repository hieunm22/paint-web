import { createAction } from "@reduxjs/toolkit"
import type { PickedColor } from "types/store.types"

interface HistoryDepth {
	canUndo: boolean
	canRedo: boolean
}

/**
 * the color picker writes one swatch and hands the previous tool back, which
 * two slices have to react to; a shared action keeps that in one dispatch.
 */
export const pickerPicked = createAction<PickedColor>("picker/picked")

/**
 * the undo and redo stacks changed depth
 */
export const historyChanged = createAction<HistoryDepth>("history/changed")
