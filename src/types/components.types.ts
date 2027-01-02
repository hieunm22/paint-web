import type { ReactNode } from "react"
import type { ICONS, SVG_ICON_WIDTHS } from "components/Icon/constant"
import type { BrushKind, DialogId } from "types/store.types"

export interface ChildrenProps {
	children: ReactNode
}

export type IconName = keyof typeof ICONS | keyof typeof SVG_ICON_WIDTHS

/**
 * the 4 character styles of the Text tab, each an independent toggle
 */
export type FontStyleId = "bold" | "italic" | "underline" | "strikethrough"

/**
 * it prints, or it opens a dialog
 */
export interface PrintMenuRow {
	labelKey: string
	icon: IconName
	shortcutKey?: string
	dialog?: DialogId
}

export interface SettingsSelectOption {
	value: string
	labelKey: string
	icon?: IconName
	image?: string
}

export interface BrushDefinition {
	id: BrushKind
	icon: IconName
	labelKey: string
	rotate?: number
}
