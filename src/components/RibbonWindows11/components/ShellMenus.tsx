import {
	MenuItem,
	MenuSectionLabel,
	MenuSeparator,
} from "components/Menu/components"
import { ViewTabGroups } from "components/Ribbon/components/ViewGroups"
import { ShellDropdown } from "./ShellDropdown"
import { paint } from "engine/PaintEngine"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import {
	useQatItems,
	useRedoLabels,
	useUndoLabels,
} from "components/TitleBar/hooks"
import { translate as t } from "locales/translate"
import { collapseRibbon, pinRibbon } from "store/slices/uiSlice"

export function EditMenu() {
	const files = useFileCommands()
	const items = useQatItems()
	const undo = useUndoLabels()
	const redo = useRedoLabels()
	const selected = useAppSelector(s => s.selection.kind) !== "none"

	return (
		<ShellDropdown id="edit" labelKey="shell.menu.edit" keyTip="E" compact>
			{items
				.filter(i => i.id === "undo" || i.id === "redo")
				.map(item => (
					<MenuItem
						key={item.id}
						label={item.title}
						icon={item.icon}
						disabled={item.disabled}
						onClick={item.onClick}
					/>
				))}
			<MenuSeparator />
			<MenuItem
				label={t("ribbon.clipboard.cut")}
				disabled={!selected}
				onClick={files.cutSelection}
			/>
			<MenuItem
				label={t("ribbon.clipboard.copy")}
				disabled={!selected}
				onClick={files.copySelection}
			/>
			<MenuItem
				label={t("ribbon.clipboard.paste")}
				onClick={files.pasteImage}
			/>
			<MenuItem
				label={t("ribbon.clipboard.paste-from")}
				onClick={files.pasteFrom}
			/>
			<MenuItem
				label={t("filemenu.item.copy-image")}
				onClick={files.copyImage}
			/>
			<MenuSeparator />
			<MenuSectionLabel>{t("shell.history.undo")}</MenuSectionLabel>
			{undo.map((label, i) => (
				<MenuItem
					key={`undo-${i}`}
					label={label}
					onClick={() => paint.undo(i + 1)}
				/>
			))}
			<MenuSectionLabel>{t("shell.history.redo")}</MenuSectionLabel>
			{redo.map((label, i) => (
				<MenuItem
					key={`redo-${i}`}
					label={label}
					onClick={() => paint.redo(i + 1)}
				/>
			))}
		</ShellDropdown>
	)
}

export function ViewMenu() {
	const dispatch = useAppDispatch()
	const ribbon = useAppSelector(s => s.ui.ribbon)

	return (
		<ShellDropdown
			id="view"
			labelKey="ribbon.tab.view"
			keyTip="V"
			compact
			sticky
		>
			<div className="ribbon__view-options">
				<ViewTabGroups />
			</div>
			<MenuSeparator />
			<MenuSectionLabel>{t("shell.toolbar.label")}</MenuSectionLabel>
			<MenuItem
				label={t("shell.toolbar.auto-hide")}
				checked={ribbon !== "open"}
				onClick={() => dispatch(collapseRibbon())}
			/>
			<MenuItem
				label={t("shell.toolbar.always-show")}
				checked={ribbon === "open"}
				onClick={() => dispatch(pinRibbon())}
			/>
		</ShellDropdown>
	)
}
