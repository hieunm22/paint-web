import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { BRUSH_SIZES } from "common/constant"
import { pickerPicked } from "store/actions"
import type {
	BrushKind,
	BrushSize,
	ShapeKind,
	StrokeStyle,
	TextOptions,
	ToolId,
} from "types/store.types"

interface ToolState {
	active: ToolId
	/**
	 * the tool the picker returns to once it has read a pixel
	 */
	prevTool: ToolId
	brush: BrushKind
	shape: ShapeKind
	opacity: number
	size: BrushSize
	outline: StrokeStyle
	fill: StrokeStyle
	text: TextOptions
}

const initialState: ToolState = {
	active: "select-rect",
	prevTool: "pencil",
	brush: "brush",
	shape: "line",
	opacity: 100,
	size: 3,
	outline: "solid",
	fill: "none",
	text: {
		fontFamily: "Calibri",
		fontSize: 12,
		bold: false,
		italic: false,
		underline: false,
		strikethrough: false,
		background: "transparent",
	},
}

const toolSlice = createSlice({
	name: "tool",
	initialState,
	reducers: {
		setBrush(state, action: PayloadAction<BrushKind>) {
			state.brush = action.payload
			state.active = "brush"
		},
		setFill(state, action: PayloadAction<StrokeStyle>) {
			state.fill = action.payload
		},
		setOpacity(state, action: PayloadAction<number>) {
			if (!Number.isFinite(action.payload)) return
			const rounded = Math.round(action.payload)
			state.opacity = Math.max(0, Math.min(100, rounded))
		},
		setOutline(state, action: PayloadAction<StrokeStyle>) {
			state.outline = action.payload
		},
		setShape(state, action: PayloadAction<ShapeKind>) {
			state.shape = action.payload
			state.active = "shape"
		},
		setSize(state, action: PayloadAction<BrushSize>) {
			state.size = action.payload
		},
		setTextOptions(state, action: PayloadAction<Partial<TextOptions>>) {
			Object.assign(state.text, action.payload)
		},
		setTool(state, action: PayloadAction<ToolId>) {
			if (action.payload === state.active) return
			state.prevTool = state.active
			state.active = action.payload
		},
		/**
		 * Ctrl+= and Ctrl+- step through the 4 sizes
		 */
		stepSize(state, action: PayloadAction<1 | -1>) {
			const i = BRUSH_SIZES.indexOf(state.size) + action.payload
			if (i >= 0 && i < BRUSH_SIZES.length) state.size = BRUSH_SIZES[i]
		},
	},
	extraReducers: builder => {
		// picking a color hands the previous tool back, the way Paint does
		builder.addCase(pickerPicked, state => {
			state.active = state.prevTool
		})
	},
})

export const {
	setBrush,
	setFill,
	setOpacity,
	setOutline,
	setShape,
	setSize,
	setTextOptions,
	setTool,
	stepSize,
} = toolSlice.actions
export default toolSlice.reducer
