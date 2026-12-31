import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { QAT_ORDER } from "common/constant"
import { readSettings } from "common/settings"
import type {
	DialogId,
	QatItemId,
	RibbonTabId,
} from "types/store.types"

type RibbonView = "open" | "collapsed" | "peek"

/**
 * the command the discard dialog is holding back until the user answers
 */
type PendingFileAction = "new" | "load" | "exit"

/**
 * pure UI shell state; not part of the document data model
 */
interface UiState {
	tab: RibbonTabId
	/**
	 * true while the contextual Text tab is on the strip
	 */
	textTab: boolean
	/**
	 * the tab to go back to once the Text tab leaves again
	 */
	priorTab: RibbonTabId
	backstageOpen: boolean
	/**
	 * minimized, open, or standing over the canvas until the next outside click
	 */
	ribbon: RibbonView
	openMenu: string | null
	dialog: DialogId | null
	pending: PendingFileAction | null
	/**
	 * translation key of the transient notice, never the text itself
	 */
	toast: string | null
	/**
	 * true while a file is being dragged over the window
	 */
	draggingFile: boolean
	/**
	 * which Quick Access Toolbar buttons are on show, in their fixed order
	 */
	qat: QatItemId[]
}

const initialState: UiState = {
	tab: "home",
	textTab: false,
	priorTab: "home",
	backstageOpen: false,
	ribbon: "open",
	openMenu: null,
	dialog: null,
	pending: null,
	toast: null,
	draggingFile: false,
	qat: readSettings().qat,
}

const uiSlice = createSlice({
	name: "ui",
	initialState,
	reducers: {
		closeBackstage(state) {
			state.backstageOpen = false
		},
		closeDialog(state) {
			state.dialog = null
			state.pending = null
		},
		closeMenu(state) {
			state.openMenu = null
		},
		/**
		 * the minimize caret
		 */
		collapseRibbon(state) {
			state.ribbon = "collapsed"
		},
		/**
		 * asks about unsaved work, remembering what it is holding back
		 */
		confirmDiscard(state, action: PayloadAction<PendingFileAction>) {
			state.dialog = "confirm-discard"
			state.pending = action.payload
			state.openMenu = null
			state.backstageOpen = false
		},
		dismissToast(state) {
			state.toast = null
		},
		endFileDrag(state) {
			state.draggingFile = false
		},
		/**
		 * the box was baked or dropped, and the tab the user came from is back
		 */
		hideTextTab(state) {
			state.textTab = false
			if (state.tab === "text") state.tab = state.priorTab
			state.openMenu = null
		},
		openBackstage(state) {
			state.backstageOpen = true
			state.openMenu = null
		},
		openDialog(state, action: PayloadAction<DialogId>) {
			state.dialog = action.payload
			state.openMenu = null
			state.backstageOpen = false
		},
		/**
		 * a tab clicked while minimized stands the ribbon over the canvas
		 */
		peekRibbon(state) {
			state.ribbon = "peek"
		},
		/**
		 * the pin caret, which gives the ribbon its own room back
		 */
		pinRibbon(state) {
			state.ribbon = "open"
		},
		setTab(state, action: PayloadAction<RibbonTabId>) {
			state.tab = action.payload
			if (action.payload !== "text") state.priorTab = action.payload
			state.backstageOpen = false
			state.openMenu = null
		},
		/**
		 * hovering a row opens its flyout, where a click would have toggled it
		 */
		showMenu(state, action: PayloadAction<string>) {
			state.openMenu = action.payload
		},
		/**
		 * the Text tab appears and takes over
		 */
		showTextTab(state) {
			state.textTab = true
			state.tab = "text"
			state.backstageOpen = false
			state.openMenu = null
		},
		/**
		 * the text follows the language
		 */
		showToast(state, action: PayloadAction<string>) {
			state.toast = action.payload
		},
		startFileDrag(state) {
			state.draggingFile = true
		},
		toggleMenu(state, action: PayloadAction<string>) {
			state.openMenu = state.openMenu === action.payload ? null : action.payload
		},
		/**
		 * the fixed order decides where a re-added button lands, not the click
		 */
		toggleQat(state, action: PayloadAction<QatItemId>) {
			const id = action.payload
			const shown = state.qat.includes(id)
			state.qat = QAT_ORDER.filter(one =>
				one === id ? !shown : state.qat.includes(one),
			)
		},
	},
})

export const {
	closeBackstage,
	closeDialog,
	closeMenu,
	collapseRibbon,
	confirmDiscard,
	dismissToast,
	endFileDrag,
	hideTextTab,
	openBackstage,
	openDialog,
	peekRibbon,
	pinRibbon,
	setTab,
	showMenu,
	showTextTab,
	showToast,
	startFileDrag,
	toggleMenu,
	toggleQat,
} = uiSlice.actions
export default uiSlice.reducer
