import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { pickerPicked } from "store/actions"
import type { ColorSlotId, PickedColor } from "types/store.types"

const PAINT_PALETTE = [
	"#000000",
	"#7F7F7F",
	"#880015",
	"#ED1C24",
	"#FF7F27",
	"#FFF200",
	"#22B14C",
	"#00A2E8",
	"#3F48CC",
	"#A349A4",
	"#FFFFFF",
	"#C3C3C3",
	"#B97A57",
	"#FFAEC9",
	"#FFC90E",
	"#EFE4B0",
	"#B5E61D",
	"#99D9EA",
	"#7092BE",
	"#C8BFE7",
] as const

const CUSTOM_SLOTS = 10

interface ColorState {
	color1: string
	color2: string
	editing: ColorSlotId
	palette: readonly string[]
	custom: (string | null)[]
}

const initialState: ColorState = {
	color1: "#000000",
	color2: "#ffffff",
	editing: "color1",
	palette: PAINT_PALETTE,
	custom: Array.from({ length: CUSTOM_SLOTS }, () => null),
}

const colorsSlice = createSlice({
	name: "colors",
	initialState,
	reducers: {
		/**
		 * fills the first empty custom slot, overwriting FIFO when full
		 */
		addCustomColor(state, action: PayloadAction<string>) {
			const free = state.custom.indexOf(null)
			if (free >= 0) state.custom[free] = action.payload
			else {
				state.custom.shift()
				state.custom.push(action.payload)
			}
		},
		/**
		 * assigns a color to whichever slot is currently being edited
		 */
		applyColor(state, action: PayloadAction<string>) {
			state[state.editing] = action.payload
		},
		/**
		 * the right button fills color 2 and moves the edited slot onto it
		 */
		applySecondaryColor(state, action: PayloadAction<string>) {
			state.color2 = action.payload
			state.editing = "color2"
		},
		setColor(state, action: PayloadAction<PickedColor>) {
			state[action.payload.which] = action.payload.hex
		},
		setEditingSwatch(state, action: PayloadAction<ColorSlotId>) {
			state.editing = action.payload
		},
	},
	extraReducers: builder => {
		builder.addCase(pickerPicked, (state, action) => {
			state[action.payload.which] = action.payload.hex
		})
	},
})

export const {
	addCustomColor,
	applyColor,
	applySecondaryColor,
	setColor,
	setEditingSwatch,
} = colorsSlice.actions
export default colorsSlice.reducer
