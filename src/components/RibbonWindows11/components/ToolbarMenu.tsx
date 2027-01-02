import { MenuItem } from "components/Menu/components"
import { ShellDropdown } from "./ShellDropdown"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { collapseRibbon, pinRibbon } from "store/slices/uiSlice"

export function ToolbarMenu() {
	const dispatch = useAppDispatch()
	const ribbon = useAppSelector(s => s.ui.ribbon)

	return (
		<div className="ribbon__toolbar-options">
			<ShellDropdown
				id="toolbar-options"
				labelKey="shell.toolbar.label"
				icon="toolbarOptions"
				keyTip="TB"
				compact
				iconOnly
			>
				<MenuItem
					label={t("shell.toolbar.always-show")}
					checked={ribbon === "open"}
					onClick={() => dispatch(pinRibbon())}
				/>
				<MenuItem
					label={t("shell.toolbar.auto-hide")}
					checked={ribbon !== "open"}
					onClick={() => dispatch(collapseRibbon())}
				/>
			</ShellDropdown>
		</div>
	)
}
