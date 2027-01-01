import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { QAT_ORDER } from "common/constant"
import { readSettings } from "common/settings"
import type {
	AppTheme,
	DialogId,
	QatItemId,
	RibbonTabId,
	UiStyle,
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
	uiStyle: UiStyle
	theme: AppTheme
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
	shellMenu: string | null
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
	uiStyle: readSettings().uiStyle,
	theme: readSettings().theme,
	tab: "home",
	textTab: false,
	priorTab: "home",
	backstageOpen: false,
	shellMenu: null,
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
		setUiStyle(state, action: PayloadAction<UiStyle>) {
			state.uiStyle = action.payload
			state.openMenu = null
			state.shellMenu = null
			state.backstageOpen = false
			if (state.dialog !== "settings") state.dialog = null
			state.pending = null
		},
		setTheme(state, action: PayloadAction<AppTheme>) {
			state.theme = action.payload
		},
		closeShellMenu(state) {
			state.shellMenu = null
			state.openMenu = null
		},
		toggleShellMenu(state, action: PayloadAction<string>) {
			state.shellMenu =
				state.shellMenu === action.payload ? null : action.payload
			state.openMenu = null
			state.backstageOpen = false
		},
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
			state.shellMenu = null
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
			state.shellMenu = null
			state.openMenu = null
		},
		openDialog(state, action: PayloadAction<DialogId>) {
			state.dialog = action.payload
			state.shellMenu = null
			if (state.ribbon === "peek") state.ribbon = "collapsed"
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
	closeShellMenu,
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
	setTheme,
	setUiStyle,
	showMenu,
	showTextTab,
	showToast,
	startFileDrag,
	toggleMenu,
	toggleQat,
	toggleShellMenu,
} = uiSlice.actions
export default uiSlice.reducer
