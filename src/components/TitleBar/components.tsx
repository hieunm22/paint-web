import classnames from "classnames"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import {
	MenuAnchor,
	MenuItem,
	MenuSectionLabel,
} from "components/Menu/components"
import { toggleFullscreen } from "common/dom"
import { paint } from "engine/PaintEngine"
import { useFileCommands } from "hooks/useFileCommands"
import { useAppDispatch, useAppSelector } from "store/hooks"
import {
	useQatItems,
	useQatPersistence,
	useRedoLabels,
	useUndoLabels,
} from "./hooks"
import { translate as t } from "locales/translate"
import {
	closeMenu,
	openDialog,
	toggleMenu,
	toggleQat,
} from "store/slices/uiSlice"
import type { EmptyVoid } from "types/common.types"
import type { IconName } from "types/components.types"
import "./Actions.scss"

type WindowButtonId = "minimize" | "maximize" | "close"

interface WindowButton {
	id: WindowButtonId
	icon: IconName
	titleKey: string
	size: number
	disabled?: boolean
}

const QAT_MENU_WIDTH = 236

/**
 * maximize goes fullscreen, close tries window.close
 */
const WINDOW_BUTTONS: WindowButton[] = [
	{
		id: "maximize",
		icon: "maximize",
		size: 11,
		titleKey: "titlebar.window.maximize",
	},
	{
		id: "close",
		icon: "close",
		size: 14,
		titleKey: "titlebar.window.close",
	},
]

export function QuickAccessToolbar() {
	const windows11 = useAppSelector(s => s.ui.uiStyle) === "windows-11"
	const dispatch = useAppDispatch()
	const items = useQatItems()
	const shown = useAppSelector(s => s.ui.qat)
	const open = useAppSelector(s => s.ui.openMenu) === "qat"
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const undoLabels = useUndoLabels()
	const redoLabels = useRedoLabels()
	useQatPersistence(shown)

	return (
		<div className="title-bar__qat" data-keytip-layer="root">
			{items
				.filter(item => shown.includes(item.id))
				.map((item, i) => {
					// Paint numbers the bar from the left
					const keyTip = String(i + 1)
					if (item.id === "undo" || item.id === "redo") {
						const historyOpen = openMenu === item.id
						const labels = item.id === "undo" ? undoLabels : redoLabels
						const run = (steps: number) => {
							if (item.id === "undo")
								paint.undo(steps)
							else
								paint.redo(steps)
						}
						const runOne = () => {
							run(1)
							if (labels.length === 1) dispatch(closeMenu())
						}

						return (
							<MenuAnchor key={item.id} className="title-bar__qat-split">
								<button
									type="button"
									className="title-bar__qat-btn"
									title={item.title}
									disabled={item.disabled}
									data-keytip={keyTip}
									onClick={runOne}
								>
									<Icon name={item.icon} size={14} regular={windows11} />
								</button>
								<button
									type="button"
									className="title-bar__qat-btn title-bar__qat-btn--caret"
									title={item.title}
									aria-label={item.title}
									aria-expanded={historyOpen}
									aria-haspopup="menu"
									disabled={item.disabled}
									onClick={() => dispatch(toggleMenu(item.id))}
								>
									<Icon name="caretDown" size={9} regular={windows11} />
								</button>
								{historyOpen && (
									<Menu width={220}>
										{labels.map((label, steps) => (
											<MenuItem
												key={`${label}-${steps}`}
												label={label}
												onClick={() => run(steps + 1)}
											/>
										))}
									</Menu>
								)}
							</MenuAnchor>
						)
					}

					return (
						<button
							key={item.id}
							type="button"
							className="title-bar__qat-btn"
							title={item.title}
							disabled={item.disabled}
							data-keytip={keyTip}
							onClick={item.onClick}
						>
							<Icon name={item.icon} size={14} regular={windows11} />
						</button>
					)
				})}
			<MenuAnchor>
				<button
					type="button"
					className="title-bar__qat-btn title-bar__qat-btn--caret"
					title={t("titlebar.qat.customize")}
					aria-expanded={open}
					onClick={() => dispatch(toggleMenu("qat"))}
				>
					<Icon name="caretDown" size={9} regular={windows11} />
				</button>
				{open && (
					<Menu width={QAT_MENU_WIDTH} sticky>
						<MenuSectionLabel>{t("titlebar.qat.customize")}</MenuSectionLabel>
						{items.map(item => (
							<MenuItem
								key={item.id}
								label={t(item.labelKey)}
								icon={item.icon}
								checked={shown.includes(item.id)}
								onClick={() => dispatch(toggleQat(item.id))}
							/>
						))}
					</Menu>
				)}
			</MenuAnchor>
		</div>
	)
}

export function WindowButtons() {
	const windows11 = useAppSelector(s => s.ui.uiStyle) === "windows-11"
	const files = useFileCommands()

	// minimize has no web equivalent; maximize is the tab going full screen
	const handlers: Record<WindowButtonId, EmptyVoid | null> = {
		minimize: null,
		maximize: toggleFullscreen,
		close: () => files.exit(),
	}

	return (
		<div className="title-bar__window-btns">
			{WINDOW_BUTTONS.filter(btn => windows11 || btn.id !== "minimize").map(
				btn => {
					const cls = classnames(
						"title-bar__window-btn",
						`title-bar__window-btn--${btn.id}`,
					)

					return (
						<button
							key={btn.id}
							type="button"
							className={cls}
							aria-label={t(btn.titleKey)}
							title={t(btn.titleKey)}
							disabled={btn.disabled}
							onClick={handlers[btn.id] ?? undefined}
						>
							<Icon name={btn.icon} size={btn.size} />
						</button>
					)
				},
			)}
		</div>
	)
}

export function TitleBarActions() {
	const dispatch = useAppDispatch()

	return (
		<div className="title-bar__actions" data-keytip-layer="root">
			{(["about", "settings"] as const).map(id => (
				<button
					key={id}
					type="button"
					className="title-bar__qat-btn"
					title={t(
						id === "about" ? "filemenu.item.about" : "shell.menu.settings",
					)}
					aria-label={t(
						id === "about" ? "filemenu.item.about" : "shell.menu.settings",
					)}
					aria-haspopup="dialog"
					data-keytip={id === "about" ? "AB" : "S"}
					onClick={() => dispatch(openDialog(id))}
				>
					<Icon name={id} size={15} />
				</button>
			))}
		</div>
	)
}
