import {
	useRef,
	useState,
	type KeyboardEvent,
	type SyntheticEvent,
} from "react"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor, MenuItem, MenuSeparator } from "components/Menu/components"
import { shortcutText } from "locales/common"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useFitToWindow } from "components/StatusBar/hooks"
import { translate as t } from "locales/translate"
import { closeShellMenu, collapseRibbon, pinRibbon } from "store/slices/uiSlice"
import {
	setZoom,
	toggleView,
	zoomIn,
	zoomOut,
} from "store/slices/viewSlice"

export function ViewMenuItems() {
	const dispatch = useAppDispatch()
	const ribbon = useAppSelector(s => s.ui.ribbon)
	const view = useAppSelector(s => s.view)
	const fit = useFitToWindow()
	const [zoomOpen, setZoomOpen] = useState(false)
	const button = useRef<HTMLButtonElement>(null)

	const openZoom = () => setZoomOpen(true)
	const leaveZoom = (event: SyntheticEvent) => {
		const target = event.target as HTMLElement
		if (!target.closest(".view-menu__zoom, .view-menu__zoom-items")) {
			setZoomOpen(false)
		}
	}
	const zoomKeys = (event: KeyboardEvent<HTMLDivElement>) => {
		const closing = event.key === "Escape" || event.key === "ArrowLeft"
		if (zoomOpen && closing) {
			event.preventDefault()
			event.stopPropagation()
			setZoomOpen(false)
			button.current?.focus()
		} else if (event.target === button.current && event.key === "ArrowRight") {
			event.preventDefault()
			event.stopPropagation()
			setZoomOpen(true)
			requestAnimationFrame(() => {
				const first = document.querySelector<HTMLButtonElement>(
					".view-menu__zoom-items button:not(:disabled)",
				)
				first?.focus()
			})
		}
	}
	const fullScreen = () => {
		dispatch(closeShellMenu())
		dispatch(toggleView("fullScreen"))
	}

	return (
		<div
			className="view-menu ribbon__view-options"
			onPointerMove={leaveZoom}
			onFocus={leaveZoom}
		>
			<div className="view-menu__zoom" onKeyDownCapture={zoomKeys}>
				<MenuAnchor>
					<button
						ref={button}
						type="button"
						className="menu__item"
						role="menuitem"
						aria-haspopup="menu"
						aria-expanded={zoomOpen}
						aria-controls={zoomOpen ? "view-zoom-items" : undefined}
						onClick={openZoom}
						onPointerEnter={openZoom}
					>
						<span className="menu__item-icon">
							<Icon name="magnifier" size={14} />
						</span>
						<span className="menu__item-label">{t("ribbon.zoom.label")}</span>
						<Icon name="caretRight" size={9} />
					</button>
					{zoomOpen && (
						<Menu shell side>
							<div className="view-menu__zoom-items" id="view-zoom-items">
								<MenuItem
									label={t("ribbon.zoom.in")}
									icon="zoomIn"
									shortcut={shortcutText("shortcut.view.zoom-in")}
									onClick={() => dispatch(zoomIn())}
								/>
								<MenuItem
									label={t("ribbon.zoom.out")}
									icon="zoomOut"
									shortcut={shortcutText("shortcut.view.zoom-out")}
									onClick={() => dispatch(zoomOut())}
								/>
								<MenuItem
									label={t("ribbon.zoom.actual")}
									onClick={() => dispatch(setZoom(1))}
								/>
								<MenuItem label={t("shell.zoom.fit")} onClick={fit} />
							</div>
						</Menu>
					)}
				</MenuAnchor>
			</div>
			<MenuSeparator />
			<MenuItem
				label={t("ribbon.show-hide.rulers")}
				checked={view.showRuler}
				shortcut={shortcutText("shortcut.view.rulers")}
				onClick={() => dispatch(toggleView("showRuler"))}
			/>
			<MenuItem
				label={t("ribbon.show-hide.gridlines")}
				checked={view.showGrid}
				shortcut={shortcutText("shortcut.view.gridlines")}
				onClick={() => dispatch(toggleView("showGrid"))}
			/>
			<MenuItem
				label={t("ribbon.show-hide.status-bar")}
				checked={view.showStatusBar}
				onClick={() => dispatch(toggleView("showStatusBar"))}
			/>
			<MenuSeparator />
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
			<MenuSeparator />
			<MenuItem
				label={t("ribbon.display.full-screen")}
				icon="resize"
				shortcut={shortcutText("shortcut.view.full-screen")}
				onClick={fullScreen}
			/>
			<button
				type="button"
				className="menu__item"
				role="menuitemcheckbox"
				aria-checked={view.showThumbnail}
				onClick={() => dispatch(toggleView("showThumbnail"))}
			>
				<span className="menu__item-icon">
					<Icon name={view.showThumbnail ? "check" : "recent"} size={14} />
				</span>
				<span className="menu__item-label">
					{t("ribbon.display.thumbnail")}
				</span>
			</button>
		</div>
	)
}
