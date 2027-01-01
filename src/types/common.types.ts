import type { ImageFormat } from "types/store.types"

export type EmptyVoid = () => void

/**
 * a file the user chose, with the handle when the browser handed one over
 */
export interface PickedFile {
	file: File
	handle: FileSystemFileHandle | null
}

/**
 * where the picture lands on one sheet, every measure in millimeters. the
 * offsets are counted from the corner of the printable box, not of the paper.
 */
export interface PrintLayout {
	pageWidth: number
	pageHeight: number
	/**
	 * corner of the printable box, which is where the margins put it
	 */
	boxX: number
	boxY: number
	boxWidth: number
	boxHeight: number
	width: number
	height: number
	x: number
	y: number
}

/**
 * the tab strip, the open tab, or a menu
 */
export type KeyTipLayer = "root" | "tab" | "menu"

/**
 * what the tips fall back to once no menu stands over the ribbon
 */
export type KeyTipBase = Exclude<KeyTipLayer, "menu">

/**
 * the center of a tip, in viewport pixels
 */
export interface KeyTipSpot {
	left: number
	top: number
}

/**
 * one tip on screen and the control it presses
 */
export interface KeyTipTarget extends KeyTipSpot {
	el: HTMLElement
	keys: string
	disabled: boolean
}

/**
 * one row of the backstage recents list, as it sits in IndexedDB
 */
export interface RecentEntry {
	/**
	 * opening it again replaces the row
	 */
	name: string
	format: ImageFormat
	openedAt: number
	/**
	 * 64 px png data url
	 */
	thumbnail: string
	/**
	 * absent on browsers whose picker hands back a plain File
	 */
	handle: FileSystemFileHandle | null
}
