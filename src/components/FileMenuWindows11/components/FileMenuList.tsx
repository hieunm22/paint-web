import classnames from "classnames"
import { CAN_SAVE_IN_PLACE, PRINT_MENU, SAVE_AS_MENU } from "common/constant"
import { Icon } from "components/Icon"
import { shortcutText } from "locales/common"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useSubmenuHover } from "components/FileMenu/hooks"
import { translate as t } from "locales/translate"
import { closeMenu, openDialog, toggleMenu } from "store/slices/uiSlice"
import type { EmptyVoid } from "types/common.types"
import type { IconName } from "types/components.types"
import type { DialogId } from "types/store.types"

/**
 * what a backstage row does when it is not simply opening a dialog
 */
type FileMenuAction =
	| "new"
	| "open"
	| "save"
	| "save-as"
	| "print"
	| "copy-image"
	| "exit"
	| "recent"
	| "import"

interface FileMenuEntry {
	labelKey: string
	keyTip: string
	icon: IconName
	shortcutKey?: string
	submenu?: boolean
	dialog?: DialogId
	action?: FileMenuAction
	/**
	 * tooltip note, used for entries that were remapped for the web
	 */
	noteKey?: string
	/**
	 * the row is in the design but does nothing yet
	 */
	pending?: boolean
}

interface FileMenuRowProps {
	row: FileMenuEntry
	title?: string
	/**
	 * set on the row whose choices stand in the panel, which keeps it lit
	 */
	expanded?: boolean
	onClick: EmptyVoid
}

/**
 * Windows 11 file commands, including the separate camera command for web
 */
const FILE_MENU_ROWS: (FileMenuEntry | "sep")[] = [
	{
		labelKey: "filemenu.item.new",
		keyTip: "N",
		icon: "new",
		shortcutKey: "shortcut.file.new",
		action: "new",
	},
	{
		labelKey: "filemenu.item.open",
		keyTip: "O",
		icon: "open",
		shortcutKey: "shortcut.file.open",
		action: "open",
	},
	{
		labelKey: "shell.file.import",
		keyTip: "I",
		icon: "paste",
		submenu: true,
		action: "import",
	},
	{
		labelKey: "filemenu.item.from-camera",
		keyTip: "M",
		icon: "camera",
		dialog: "from-camera",
		noteKey: "dialog.from-camera.hint",
	},
	{
		labelKey: "shell.feature.recent",
		keyTip: "R",
		icon: "recent",
		submenu: true,
		action: "recent",
	},
	"sep",
	{
		labelKey: "filemenu.item.save",
		keyTip: "S",
		icon: "save",
		shortcutKey: "shortcut.file.save",
		action: "save",
	},
	{
		labelKey: "filemenu.item.save-as",
		keyTip: "A",
		icon: "saveAs",
		submenu: true,
		action: "save-as",
	},
	{
		labelKey: "shell.file.project",
		keyTip: "J",
		icon: "saveAs",
		pending: true,
	},
	"sep",
	{
		labelKey: "filemenu.item.print",
		keyTip: "P",
		icon: "print",
		submenu: true,
		action: "print",
	},
	{
		labelKey: "shell.file.wallpaper",
		keyTip: "B",
		icon: "thumbnail",
		pending: true,
		submenu: true,
	},
	"sep",
	{
		labelKey: "filemenu.item.properties",
		keyTip: "E",
		icon: "properties",
		shortcutKey: "shortcut.file.properties",
		dialog: "image-properties",
	},
	{ labelKey: "filemenu.item.exit", keyTip: "X", icon: "exit", action: "exit" },
]

/**
 * the flyout a row opens, keyed by the action the row carries
 */
const MENU_IDS: Record<string, string> = {
	"save-as": SAVE_AS_MENU,
	print: PRINT_MENU,
	recent: "file-recent",
	import: "file-import",
}

function FileMenuRow({
	expanded,
	row,
	title,

	onClick,
}: FileMenuRowProps) {
	const hover = useSubmenuHover(MENU_IDS[row.action ?? ""], onClick)
	const cls = classnames("file-menu__item", {
		"file-menu__item--open": expanded,
	})

	return (
		<button
			type="button"
			className={cls}
			title={row.pending ? t("shell.feature.unavailable") : title}
			disabled={row.pending}
			role="menuitem"
			data-drop-blocked={row.pending ? "" : undefined}
			aria-expanded={row.submenu ? Boolean(expanded) : undefined}
			data-keytip={row.keyTip}
			{...hover}
		>
			<span className="file-menu__item-icon">
				<Icon name={row.icon} size={17} />
			</span>
			<span className="file-menu__item-label">{t(row.labelKey)}</span>
			{row.shortcutKey && (
				<span className="file-menu__item-shortcut">
					{shortcutText(row.shortcutKey)}
				</span>
			)}
			{row.submenu && (
				<span className="file-menu__caret">
					<Icon name="caretRight" size={9} />
				</span>
			)}
		</button>
	)
}

export function FileMenuList() {
	const dispatch = useAppDispatch()
	const files = useFileCommands()
	const openMenu = useAppSelector(s => s.ui.openMenu)

	const run = (row: FileMenuEntry) => {
		// anything but a flyout takes the panel back to the recents list
		if (!row.submenu) dispatch(closeMenu())
		if (row.dialog) {
			dispatch(openDialog(row.dialog))
			return
		}
		switch (row.action) {
			case "new":
				return files.newDocument()
			case "open":
				return void files.openDocument()
			case "save":
				return void files.save()
			case "save-as":
				return void dispatch(toggleMenu(SAVE_AS_MENU))
			case "print":
				return void dispatch(toggleMenu(PRINT_MENU))
			case "import":
			case "recent":
				return void dispatch(toggleMenu(MENU_IDS[row.action]))
			case "copy-image":
				return void files.copyImage()
			case "exit":
				return files.exit()
		}
	}

	// without the File System Access API Save cannot overwrite anything
	const noteFor = (row: FileMenuEntry) => {
		if (row.noteKey) return t(row.noteKey)
		if (row.action === "save" && !CAN_SAVE_IN_PLACE) {
			return t("filemenu.item.save-note")
		}
		return undefined
	}

	return (
		<>
			{FILE_MENU_ROWS.map((row, i) =>
				row === "sep" ? (
					<div key={`sep-${i}`} className="file-menu__sep" />
				) : (
					<FileMenuRow
						key={row.labelKey}
						row={row}
						title={noteFor(row)}
						expanded={openMenu === MENU_IDS[row.action ?? ""]}
						onClick={() => run(row)}
					/>
				),
			)}
		</>
	)
}
