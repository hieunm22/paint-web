import { useLayoutEffect, useState, type KeyboardEvent } from "react"
import { PRINT_MENU, SAVE_AS_MENU } from "common/constant"
import Menu from "components/Menu"
import { MenuItem } from "components/Menu/components"
import { PrintChoices, SaveAsChoices } from "./Choices"
import { useFileCommands } from "hooks/useFileCommands"
import { useMenuAnchor } from "components/Menu/hooks"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { closeBackstage, closeMenu, openDialog } from "store/slices/uiSlice"
import type { ImageFormat } from "types/store.types"

/**
 * a separate flyout anchored to the active File menu row
 */
export function FileMenuPanel() {
	const dispatch = useAppDispatch()
	const files = useFileCommands()
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const anchor = useMenuAnchor()
	const [height, setHeight] = useState<number>()

	useLayoutEffect(() => {
		const menu = anchor?.current?.closest(".file-menu")
		if (!menu) return
		const measure = () => setHeight(menu.getBoundingClientRect().height - 12)
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(menu)
		return () => observer.disconnect()
	}, [anchor])

	const closePanel = () => {
		const opener = anchor?.current?.querySelector<HTMLButtonElement>("button")
		dispatch(closeMenu())
		requestAnimationFrame(() => opener?.focus())
	}
	const panelKeys = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "Escape" && event.key !== "ArrowLeft") return
		event.preventDefault()
		event.stopPropagation()
		closePanel()
	}
	const print = () => {
		dispatch(closeBackstage())
		void files.print()
	}
	const saveAs = (format: ImageFormat) => {
		dispatch(closeBackstage())
		dispatch(closeMenu())
		void files.saveAs(format)
	}
	const importFile = () => {
		dispatch(closeBackstage())
		dispatch(closeMenu())
		void files.pasteFrom()
	}

	return (
		<Menu side sticky width={180}>
			<div
				className="file-menu__right"
				onKeyDownCapture={panelKeys}
				style={{ maxHeight: height }}
			>
				{openMenu === "file-import" ? (
					<MenuItem
						icon="open"
						label={t("shell.file.from-file")}
						onClick={importFile}
					/>
				) : openMenu === SAVE_AS_MENU ? (
					<SaveAsChoices
						onPick={saveAs}
						onOther={() => dispatch(openDialog("save-as"))}
					/>
				) : openMenu === PRINT_MENU ? (
					<PrintChoices onPrint={print} />
				) : null}
			</div>
		</Menu>
	)
}
