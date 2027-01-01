import { PRINT_MENU, RECENT_TITLE_KEY, SAVE_AS_MENU } from "common/constant"
import { Icon } from "components/Icon"
import { ChoiceRow, PrintChoices, SaveAsChoices } from "./Choices"
import { RecentPictureList } from "./RecentFiles"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { closeBackstage, closeMenu, openDialog } from "store/slices/uiSlice"
import type { ImageFormat } from "types/store.types"

/**
 * what the right panel is headed while a row's choices stand in it
 */
const PANEL_TITLE_KEYS: Record<string, string> = {
	[SAVE_AS_MENU]: "filemenu.item.save-as",
	[PRINT_MENU]: "filemenu.item.print",
	"file-import": "shell.file.import",
}

/**
 * the panel beside the column
 */
export function FileMenuPanel() {
	const dispatch = useAppDispatch()
	const files = useFileCommands()
	const openMenu = useAppSelector(s => s.ui.openMenu) ?? ""
	const titleKey = PANEL_TITLE_KEYS[openMenu] ?? RECENT_TITLE_KEY
	const closePanel = () => {
		const opener = document.querySelector<HTMLButtonElement>(
			".file-menu__item--open",
		)
		dispatch(closeMenu())
		requestAnimationFrame(() => opener?.focus())
	}
	if (!openMenu.startsWith("file-")) return null

	const print = () => {
		dispatch(closeBackstage())
		void files.print()
	}

	const saveAs = (format: ImageFormat) => {
		dispatch(closeMenu())
		void files.saveAs(format)
	}

	return (
		<div className="file-menu__right" data-keytip-layer="menu" data-keytip-auto>
			<div className="file-menu__right-heading">
				<button
					type="button"
					className="file-menu__back"
					autoFocus
					aria-label={t("shell.file.back")}
					onClick={closePanel}
				>
					<Icon name="back" size={14} />
				</button>
				<div className="file-menu__right-title">{t(titleKey)}</div>
			</div>
			<div className="file-menu__panel-body">
				{openMenu === "file-import" ? (
					<ChoiceRow
						icon="open"
						label={t("shell.file.from-file")}
						onClick={files.pasteFrom}
					/>
				) : openMenu === SAVE_AS_MENU ? (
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
		</div>
	)
}
