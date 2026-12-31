import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { readSettings } from "common/settings"
import type { ImageFormat } from "types/store.types"

interface DocumentState {
	width: number
	height: number
	/**
	 * empty until the document is saved or opened; shown as "Untitled"
	 */
	fileName: string
	format: ImageFormat
	isDirty: boolean
	/**
	 * when the file on disk was last written, shown in Properties
	 */
	savedAt: number | null
	dpi: number
	/**
	 * true once Properties turned the picture black and white
	 */
	monochrome: boolean
}

/**
 * everything a freshly opened file settles in the document slice at once
 */
interface OpenedPayload {
	width: number
	height: number
	fileName: string
	format: ImageFormat
	savedAt: number | null
}

const settings = readSettings()

const initialState: DocumentState = {
	width: settings.pageSize.width,
	height: settings.pageSize.height,
	fileName: "",
	format: settings.saveFormat,
	isDirty: false,
	savedAt: null,
	dpi: 96,
	monochrome: false,
}

const docSlice = createSlice({
	name: "doc",
	initialState,
	reducers: {
		/**
		 * name, size and format all come with it
		 */
		documentOpened(state, action: PayloadAction<OpenedPayload>) {
			const {
				fileName,
				format,
				height,
				savedAt,
				width,
			} = action.payload
			state.width = width
			state.height = height
			state.fileName = fileName
			state.format = format
			state.savedAt = savedAt
			state.isDirty = false
			state.monochrome = false
		},
		/**
		 * the bytes reached disk, or at least the browser's download folder
		 */
		documentSaved(
			state,
			action: PayloadAction<Pick<DocumentState, "fileName" | "format">>,
		) {
			state.fileName = action.payload.fileName
			state.format = action.payload.format
			state.savedAt = Date.now()
			state.isDirty = false
		},
		/**
		 * New keeps no part of the old document but the paper it opens at
		 */
		resetDocument(
			_state,
			action: PayloadAction<Pick<DocumentState, "width" | "height" | "format">>,
		) {
			return {
				...initialState,
				width: action.payload.width,
				height: action.payload.height,
				format: action.payload.format,
			}
		},
		setDirty(state, action: PayloadAction<boolean>) {
			state.isDirty = action.payload
		},
		setDocSize(
			state,
			action: PayloadAction<Pick<DocumentState, "width" | "height">>,
		) {
			state.width = action.payload.width
			state.height = action.payload.height
			state.isDirty = true
		},
		/**
		 * Properties chose black and white, or went back to color
		 */
		setMonochrome(state, action: PayloadAction<boolean>) {
			state.monochrome = action.payload
		},
	},
})

export const {
	documentOpened,
	documentSaved,
	resetDocument,
	setDirty,
	setDocSize,
	setMonochrome,
} = docSlice.actions
export default docSlice.reducer
