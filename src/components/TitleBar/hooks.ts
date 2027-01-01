import { useEffect, useMemo } from "react"
import { QAT_ORDER } from "common/constant"
import { writeSettings } from "common/settings"
import { historyText, tooltipWithShortcut } from "locales/common"
import { paint } from "engine/PaintEngine"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { currentLanguage } from "locales/i18n"
import { openDialog } from "store/slices/uiSlice"
import type { EmptyVoid } from "types/common.types"
import type { IconName } from "types/components.types"
import type { QatItemId } from "types/store.types"

interface QatItemDef {
	id: QatItemId
	icon: IconName
	labelKey: string
	/**
	 * absent for a command Paint gives no key of its own
	 */
	shortcutKey?: string
}

interface QatItem extends QatItemDef {
	title: string
	disabled: boolean
	onClick?: EmptyVoid
}

/**
 * Quick Access Toolbar items
 */
const QAT_ITEMS: Record<QatItemId, QatItemDef> = {
	new: {
		id: "new",
		icon: "new",
		labelKey: "titlebar.qat.new",
		shortcutKey: "shortcut.file.new",
	},
	open: {
		id: "open",
		icon: "open",
		labelKey: "titlebar.qat.open",
		shortcutKey: "shortcut.file.open",
	},
	save: {
		id: "save",
		icon: "save",
		labelKey: "titlebar.qat.save",
		shortcutKey: "shortcut.file.save",
	},
	undo: {
		id: "undo",
		icon: "undo",
		labelKey: "titlebar.qat.undo",
		shortcutKey: "shortcut.edit.undo",
	},
	redo: {
		id: "redo",
		icon: "redo",
		labelKey: "titlebar.qat.redo",
		shortcutKey: "shortcut.edit.redo",
	},
	print: {
		id: "print",
		icon: "print",
		labelKey: "titlebar.qat.print",
		shortcutKey: "shortcut.file.print",
	},
	// the only one Paint gives no shortcut, and the tooltip is the bare label
	"print-preview": {
		id: "print-preview",
		icon: "printPreview",
		labelKey: "titlebar.qat.print-preview",
	},
}

/**
 * the customization outlives the session, which is what localStorage is for
 */
export function useQatPersistence(items: QatItemId[]) {
	useEffect(() => {
		writeSettings({ qat: items })
	}, [items])
}

/**
 * history entries are held by the engine, while revision tells React to read them
 */
export function useUndoLabels(): string[] {
	useAppSelector(s => s.history.revision)
	return paint.undoLabels.map(historyText)
}

/**
 * history entries are held by the engine, while revision tells React to read them
 */
export function useRedoLabels(): string[] {
	useAppSelector(s => s.history.revision)
	return paint.redoLabels.map(historyText)
}

/**
 * every button the toolbar can show, in its fixed order. Undo and Redo follow
 * the engine's stacks; the file commands are always available.
 */
export function useQatItems(): QatItem[] {
	const language = currentLanguage()
	const dispatch = useAppDispatch()
	const canUndo = useAppSelector(s => s.history.canUndo)
	const canRedo = useAppSelector(s => s.history.canRedo)
	const files = useFileCommands()

	return useMemo(() => {
		const enabled: Record<QatItemId, boolean> = {
			new: true,
			open: true,
			save: true,
			undo: canUndo,
			redo: canRedo,
			print: true,
			"print-preview": true,
		}
		const handlers: Record<QatItemId, EmptyVoid> = {
			new: files.newDocument,
			open: files.openDocument,
			save: files.save,
			undo: () => paint.undo(),
			redo: () => paint.redo(),
			print: files.print,
			"print-preview": () => void dispatch(openDialog("print-preview")),
		}

		return QAT_ORDER.map(id => ({
			...QAT_ITEMS[id],
			title: tooltipWithShortcut(
				QAT_ITEMS[id].labelKey,
				QAT_ITEMS[id].shortcutKey,
			),
			disabled: !enabled[id],
			onClick: handlers[id],
		}))
	}, [canUndo, canRedo, language, files, dispatch])
}
