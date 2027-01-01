import type { KeyboardEvent } from "react"
import { Icon } from "components/Icon"
import { BrushesGroup } from "components/Ribbon/components/BrushesGroup"
import { ClipboardGroup } from "components/Ribbon/components/ClipboardGroup"
import { ToolsGroup } from "components/Ribbon/components/ToolsGroup"
import { QuickAccessToolbar } from "components/TitleBar/components"
import { ColorsGroup } from "./components/ColorsGroup"
import { ImageGroup, SelectionGroup } from "./components/ImageGroup"
import { ShapesGroup } from "./components/ShapesGroup"
import { EditMenu, ViewMenu } from "./components/ShellMenus"
import { TextTabGroups } from "./components/TextGroups"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useRovingFocus } from "./hooks"
import { translate as t } from "locales/translate"
import {
	closeBackstage,
	openBackstage,
	peekRibbon,
	pinRibbon,
} from "store/slices/uiSlice"
import "./Ribbon.scss"

export function Ribbon() {
	const dispatch = useAppDispatch()
	const ribbon = useAppSelector(s => s.ui.ribbon)
	const fileOpen = useAppSelector(s => s.ui.backstageOpen)
	const text = useAppSelector(s => s.ui.textTab)
	const roving = useRovingFocus()
	const navigation = useRovingFocus()

	const fileKeys = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key !== "ArrowDown") return
		event.preventDefault()
		if (!fileOpen) dispatch(openBackstage())
		requestAnimationFrame(() =>
			document.querySelector<HTMLButtonElement>(".file-menu__item")?.focus(),
		)
	}

	return (
		<>
			<div
				className="ribbon__tab-strip"
				role="toolbar"
				ref={navigation.ref}
				onKeyDown={navigation.onKeyDown}
				onFocus={navigation.onFocus}
				aria-label={t("shell.menu.label")}
				data-keytip-layer="root"
			>
				<button
					className="ribbon__tab ribbon__tab--file"
					type="button"
					aria-haspopup="menu"
					aria-expanded={fileOpen}
					data-keytip="F"
					onKeyDown={fileKeys}
					onClick={() =>
						dispatch(fileOpen ? closeBackstage() : openBackstage())
					}
				>
					{t("ribbon.tab.file")}
				</button>
				<EditMenu />
				<ViewMenu />
				<QuickAccessToolbar />
				{ribbon !== "open" && (
					<button
						className="ribbon__tab"
						type="button"
						data-keytip="H"
						data-show-toolbar
						aria-label={t("shell.toolbar.show")}
						onClick={() => dispatch(peekRibbon())}
						aria-expanded={ribbon === "peek"}
					>
						<Icon name="caretDown" size={12} />
						<span>{t("shell.toolbar.show")}</span>
					</button>
				)}
				<span className="ribbon__spacer" />
			</div>
			{ribbon !== "collapsed" && (
				<div
					className={`ribbon__content${ribbon === "peek" ? " ribbon__content--peek" : ""}`}
					ref={roving.ref}
					role="toolbar"
					aria-label={t("ribbon.toolbar.label")}
					data-keytip-layer="root"
					onKeyDown={roving.onKeyDown}
					onFocus={roving.onFocus}
				>
					<ClipboardGroup />
					<SelectionGroup />
					<ImageGroup />
					<ToolsGroup />
					<BrushesGroup />
					<ShapesGroup />
					<ColorsGroup />
					{ribbon === "peek" && (
						<button
							type="button"
							className="ribbon__quick-button"
							aria-label={t("shell.toolbar.pin")}
							onClick={() => dispatch(pinRibbon())}
						>
							<Icon name="pin" size={15} />
						</button>
					)}
				</div>
			)}
			{text && (
				<div
					className="ribbon__text-tools"
					role="toolbar"
					aria-label={t("ribbon.tab.text")}
				>
					<TextTabGroups />
				</div>
			)}
		</>
	)
}
