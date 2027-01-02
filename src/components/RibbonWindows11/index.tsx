import type { KeyboardEvent, PointerEvent } from "react"
import { Icon } from "components/Icon"
import { ClipboardGroup } from "components/Ribbon/components/ClipboardGroup"
import { ToolsGroup } from "components/Ribbon/components/ToolsGroup"
import { QuickAccessToolbar } from "components/TitleBar/components"
import { BrushesGroup } from "./components/BrushesGroup"
import { ColorsGroup } from "./components/ColorsGroup"
import { ImageGroup, SelectionGroup } from "./components/ImageGroup"
import { ShapesGroup } from "./components/ShapesGroup"
import { EditMenu, ViewMenu } from "./components/ShellMenus"
import { TextTabGroups } from "./components/TextGroups"
import { ToolbarMenu } from "./components/ToolbarMenu"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useRovingFocus } from "./hooks"
import { translate as t } from "locales/translate"
import {
	closeBackstage,
	collapseRibbon,
	openBackstage,
	peekRibbon,
	toggleShellMenu,
} from "store/slices/uiSlice"
import "./Ribbon.scss"

export function Ribbon() {
	const dispatch = useAppDispatch()
	const ribbon = useAppSelector(s => s.ui.ribbon)
	const fileOpen = useAppSelector(s => s.ui.backstageOpen)
	const shellMenu = useAppSelector(s => s.ui.shellMenu)
	const text = useAppSelector(s => s.ui.textTab)
	const roving = useRovingFocus()
	const navigation = useRovingFocus()

	const hoverMenu = (e: PointerEvent<HTMLDivElement>) => {
		if (e.pointerType === "touch") return
		if (!fileOpen && shellMenu !== "edit" && shellMenu !== "view") return
		if (!(e.target instanceof Element)) return
		const button = e.target.closest<HTMLButtonElement>("[data-shell-menu]")
		const id = button?.dataset.shellMenu
		if (id === "file" && !fileOpen) dispatch(openBackstage())
		if ((id === "edit" || id === "view") && shellMenu !== id) {
			dispatch(toggleShellMenu(id))
		}
	}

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
				onPointerOver={hoverMenu}
				aria-label={t("shell.menu.label")}
				data-keytip-layer="root"
			>
				<button
					className="ribbon__tab ribbon__tab--file"
					type="button"
					aria-haspopup="menu"
					aria-expanded={fileOpen}
					data-keytip="F"
					data-shell-menu="file"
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
						aria-label={t(
							ribbon === "peek" ? "shell.toolbar.hide" : "shell.toolbar.show",
						)}
						onClick={() =>
							dispatch(ribbon === "peek" ? collapseRibbon() : peekRibbon())
						}
						aria-expanded={ribbon === "peek"}
					>
						<Icon
							name={ribbon === "peek" ? "hideToolbar" : "showToolbar"}
							size={12}
						/>
						<span>
							{t(
								ribbon === "peek" ? "shell.toolbar.hide" : "shell.toolbar.show",
							)}
						</span>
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
					<ToolbarMenu />
				</div>
			)}
			{text && <TextTabGroups />}
		</>
	)
}
