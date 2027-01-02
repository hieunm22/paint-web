import { MenuItem } from "components/Menu/components"
import { ShellDropdown } from "./ShellDropdown"
import { ViewMenuItems } from "./ViewMenuItems"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppSelector } from "store/hooks"
import { shortcutText } from "locales/common"
import { translate as t } from "locales/translate"

export function EditMenu() {
	const files = useFileCommands()
	const selected = useAppSelector(s => s.selection.kind) !== "none"

	return (
		<ShellDropdown id="edit" labelKey="shell.menu.edit" keyTip="E" compact>
			<MenuItem
				label={t("ribbon.clipboard.cut")}
				icon="cut"
				shortcut={shortcutText("shortcut.edit.cut")}
				disabled={!selected}
				onClick={files.cutSelection}
			/>
			<MenuItem
				label={t("ribbon.clipboard.copy")}
				icon="copy"
				shortcut={shortcutText("shortcut.edit.copy")}
				disabled={!selected}
				onClick={files.copySelection}
			/>
			<MenuItem
				label={t("ribbon.clipboard.paste")}
				icon="paste"
				shortcut={shortcutText("shortcut.edit.paste")}
				onClick={files.pasteImage}
			/>
		</ShellDropdown>
	)
}

export const ViewMenu = () => (
	<ShellDropdown id="view" labelKey="ribbon.tab.view" keyTip="V" compact sticky>
		<ViewMenuItems />
	</ShellDropdown>
)
