import classnames from "classnames"
import { useTranslation } from "react-i18next"
import { CAN_SAVE_IN_PLACE, EXTENSIONS, LANGUAGES } from "common/constant"
import { Icon } from "components/Icon"
import { stampLabel, stampTooltip } from "common/format"
import { shortcutText } from "locales/common"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useRecents, useSubmenuHover } from "./hooks"
import { currentLanguage, setLanguage } from "locales/i18n"
import {
	closeBackstage,
	closeMenu,
	openDialog,
	toggleMenu,
} from "store/slices/uiSlice"
import type { EmptyVoid, RecentEntry } from "types/common.types"
import type { IconName } from "types/components.types"
import type { DialogId, ImageFormat } from "types/store.types"

/**
 * what a backstage row does when it is not simply opening a dialog
 */
type FileMenuAction =
	"new" | "open" | "save" | "save-as" | "print" | "copy-image" | "exit"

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

/**
 * it prints, or it opens a dialog
 */
interface PrintMenuRow {
	labelKey: string
	icon: IconName
	shortcutKey?: string
	dialog?: DialogId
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
 * one choice of an opened row, drawn in the panel beside the column
 */
interface ChoiceRowProps {
	icon: IconName
	label: string
	shortcut?: string
	onClick: EmptyVoid
}

interface RecentPictureProps {
	entry: RecentEntry
	onOpen: EmptyVoid
	onForget: EmptyVoid
}

interface SaveAsChoicesProps {
	onPick(format: ImageFormat): void
	onOther: EmptyVoid
}

interface PrintChoicesProps {
	onPrint: EmptyVoid
}

/**
 * scanner becomes From camera, email becomes Copy image, desktop background
 * is dropped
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
		shortcutKey: "shortcut.file.save-as",
		submenu: true,
		action: "save-as",
	},
	"sep",
	{
		labelKey: "filemenu.item.print",
		keyTip: "P",
		icon: "print",
		shortcutKey: "shortcut.file.print",
		submenu: true,
		action: "print",
	},
	{
		labelKey: "filemenu.item.from-camera",
		keyTip: "M",
		icon: "camera",
		noteKey: "filemenu.item.from-camera-note",
		dialog: "from-camera",
	},
	{
		labelKey: "filemenu.item.copy-image",
		keyTip: "C",
		icon: "copy",
		action: "copy-image",
	},
	"sep",
	{
		labelKey: "filemenu.item.properties",
		keyTip: "E",
		icon: "properties",
		shortcutKey: "shortcut.file.properties",
		dialog: "image-properties",
	},
	{
		labelKey: "filemenu.item.about",
		keyTip: "T",
		icon: "about",
		dialog: "about",
	},
	{
		labelKey: "filemenu.item.exit",
		keyTip: "X",
		icon: "exit",
		action: "exit",
	},
]

/**
 * the Print flyout, in the order Paint lists it
 */
const PRINT_MENU_ROWS: PrintMenuRow[] = [
	{
		labelKey: "filemenu.print.print",
		icon: "print",
		shortcutKey: "shortcut.file.print",
	},
	{
		labelKey: "filemenu.print.page-setup",
		icon: "pageSetup",
		dialog: "page-setup",
	},
	{
		labelKey: "filemenu.print.preview",
		icon: "magnifier",
		dialog: "print-preview",
	},
]

/**
 * the four formats Save as offers in one click; the rest go via the dialog
 */
const QUICK_SAVE_FORMATS: ImageFormat[] = ["png", "jpeg", "bmp", "gif"]

/**
 * menu id the Save as flyout is registered under
 */
const SAVE_AS_MENU = "file-save-as"

/**
 * menu id the Print flyout is registered under
 */
const PRINT_MENU = "file-print"

/**
 * the flyout a row opens, keyed by the action the row carries
 */
const MENU_IDS: Record<string, string> = {
	"save-as": SAVE_AS_MENU,
	print: PRINT_MENU,
}

/**
 * what the right panel is headed while a row's choices stand in it
 */
const PANEL_TITLE_KEYS: Record<string, string> = {
	[SAVE_AS_MENU]: "filemenu.item.save-as",
	[PRINT_MENU]: "filemenu.item.print",
}

/**
 * the panel's own heading, which the recents list comes back under
 */
const RECENT_TITLE_KEY = "filemenu.recent.title"

function FileMenuRow({
	expanded,
	row,
	title,

	onClick,
}: FileMenuRowProps) {
	const { t } = useTranslation()
	const hover = useSubmenuHover(MENU_IDS[row.action ?? ""], onClick)
	const cls = classnames("file-menu__item", {
		"file-menu__item--open": expanded,
	})

	return (
		<button
			type="button"
			className={cls}
			title={title}
			disabled={row.pending}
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

/**
 * one choice of an opened row, standing in the panel beside the column
 */
function ChoiceRow({
	icon,
	label,
	shortcut,

	onClick,
}: ChoiceRowProps) {
	return (
		<button type="button" className="file-menu__choice" onClick={onClick}>
			<span className="file-menu__choice-icon">
				<Icon name={icon} size={18} />
			</span>
			<span className="file-menu__choice-label">{label}</span>
			{shortcut && (
				<span className="file-menu__choice-shortcut">{shortcut}</span>
			)}
		</button>
	)
}

function PrintChoices({ onPrint }: PrintChoicesProps) {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()

	function handlePick(row: PrintMenuRow) {
		if (row.dialog)
			dispatch(openDialog(row.dialog))
		else
			onPrint()
	}

	return (
		<>
			{PRINT_MENU_ROWS.map(row => (
				<ChoiceRow
					key={row.labelKey}
					icon={row.icon}
					label={t(row.labelKey)}
					shortcut={row.shortcutKey && shortcutText(row.shortcutKey)}
					onClick={() => handlePick(row)}
				/>
			))}
		</>
	)
}

function SaveAsChoices({ onOther, onPick }: SaveAsChoicesProps) {
	const { t } = useTranslation()

	return (
		<>
			{QUICK_SAVE_FORMATS.map(format => (
				<ChoiceRow
					key={format}
					icon="saveAs"
					label={t("filemenu.save-as.option", {
						0: format.toUpperCase(),
						1: EXTENSIONS[format],
					})}
					onClick={() => onPick(format)}
				/>
			))}
			<div className="file-menu__choice-sep" />
			<ChoiceRow
				icon="properties"
				label={t("filemenu.save-as.other")}
				onClick={onOther}
			/>
		</>
	)
}

export function FileMenuList() {
	const { t } = useTranslation()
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

/**
 * the panel beside the column
 */
export function FileMenuPanel() {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()
	const files = useFileCommands()
	const openMenu = useAppSelector(s => s.ui.openMenu) ?? ""
	const titleKey = PANEL_TITLE_KEYS[openMenu] ?? RECENT_TITLE_KEY

	const print = () => {
		dispatch(closeBackstage())
		void files.print()
	}

	const saveAs = (format: ImageFormat) => {
		dispatch(closeMenu())
		void files.saveAs(format)
	}

	return (
		<div className="file-menu__right">
			<div className="file-menu__right-title">{t(titleKey)}</div>
			{openMenu === SAVE_AS_MENU ? (
				<div
					className="file-menu__choice-list"
					data-keytip-layer="menu"
					data-keytip-auto
				>
					<SaveAsChoices
						onPick={saveAs}
						onOther={() => dispatch(openDialog("save-as"))}
					/>
				</div>
			) : openMenu === PRINT_MENU ? (
				<div
					className="file-menu__choice-list"
					data-keytip-layer="menu"
					data-keytip-auto
				>
					<PrintChoices onPrint={print} />
				</div>
			) : (
				<RecentPictureList />
			)}
		</div>
	)
}

/**
 * Paint has no such control; the web build needs somewhere to pick a language
 */
export function LanguagePicker() {
	const { t } = useTranslation()
	const active = currentLanguage()

	return (
		<div className="file-menu__language">
			<span className="file-menu__language-label">
				{t("filemenu.language.label")}
			</span>
			{LANGUAGES.map(lang => {
				const cls = classnames("file-menu__language-btn", {
					"file-menu__language-btn--active": lang.id === active,
				})

				return (
					<button
						key={lang.id}
						type="button"
						className={cls}
						aria-pressed={lang.id === active}
						onClick={() => setLanguage(lang.id)}
					>
						{t(lang.labelKey)}
					</button>
				)
			})}
		</div>
	)
}

/**
 * the row opens the picture; the cross beside it only drops the row
 */
function RecentPicture({ entry, onForget, onOpen }: RecentPictureProps) {
	const { i18n, t } = useTranslation()
	const format = entry.format.toUpperCase()
	const opened = stampLabel(entry.openedAt, i18n.language)
	const openedTime = stampTooltip(entry.openedAt, i18n.language)
	const meta = t("filemenu.recent.meta", { 0: format, 1: opened })
	const forgetLabel = t("filemenu.recent.forget")

	return (
		<div className="file-menu__recent-item">
			<button type="button" className="file-menu__recent-open" onClick={onOpen}>
				<img className="file-menu__thumb" src={entry.thumbnail} alt="" />
				<span className="file-menu__recent-text">
					<div className="file-menu__recent-name" title={entry.name}>
						{entry.name}
					</div>
					<div className="file-menu__recent-meta" title={openedTime ?? undefined}>
						{meta}
					</div>
				</span>
			</button>
			<button
				type="button"
				className="file-menu__recent-forget"
				title={forgetLabel}
				aria-label={forgetLabel}
				onClick={onForget}
			>
				<Icon name="close" size={11} />
			</button>
		</div>
	)
}

export function RecentPictureList() {
	const { t } = useTranslation()
	const files = useFileCommands()
	const { entries, forget } = useRecents()

	if (!entries.length) {
		return (
			<div className="file-menu__recent-empty">
				{t("filemenu.recent.empty")}
			</div>
		)
	}

	return (
		<div className="file-menu__recent-list">
			{entries.map(entry => (
				<RecentPicture
					key={entry.name}
					entry={entry}
					onOpen={() => void files.openRecent(entry)}
					onForget={() => void forget(entry.name)}
				/>
			))}
		</div>
	)
}
