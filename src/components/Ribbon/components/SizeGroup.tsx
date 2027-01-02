import classnames from "classnames"
import { BRUSH_SIZES } from "common/constant"
import Menu from "components/Menu"
import { MenuAnchor } from "components/Menu/components"
import { LargeButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { OpacityControl } from "./OpacityControl"
import { shortcutText } from "locales/common"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { setSize } from "store/slices/toolSlice"
import { toggleMenu } from "store/slices/uiSlice"

/**
 * Size has no action of its own, every click opens the menu. the menu renders
 * real 1, 3, 5 and 8 px rules
 */
export function SizeGroup() {
	const dispatch = useAppDispatch()
	const pencil = useAppSelector(s => s.tool.active) === "pencil"
	const groupLabel = pencil ? "ribbon.size.stroke-label" : "ribbon.size.label"
	const size = useAppSelector(s => s.tool.size)
	const open = useAppSelector(s => s.ui.openMenu) === "size"

	return (
		<RibbonGroup label={t(groupLabel)}>
			<MenuAnchor>
				<LargeButton
					label={t("ribbon.size.label")}
					title={t("ribbon.size.tooltip", {
						0: size,
						1: shortcutText("shortcut.tool.size-up"),
						2: shortcutText("shortcut.tool.size-down"),
					})}
					caret
					selected={open}
					keyTip="SZ"
					iconNode={
						<div className="size-preview">
							{BRUSH_SIZES.map(s => (
								<div key={s} className="size-line" style={{ height: s }} />
							))}
						</div>
					}
					onClick={() => dispatch(toggleMenu("size"))}
				/>
				{open && (
					<Menu width={96}>
						{BRUSH_SIZES.map(s => {
							const cls = classnames("size-menu__item", {
								"size-menu__item--selected": size === s,
							})

							return (
								<button
									key={s}
									type="button"
									className={cls}
									title={t("ribbon.size.value", { 0: s })}
									aria-label={t("ribbon.size.value", { 0: s })}
									aria-checked={size === s}
									onClick={() => dispatch(setSize(s))}
								>
									<div className="size-line" style={{ height: s }} />
								</button>
							)
						})}
					</Menu>
				)}
			</MenuAnchor>
			<OpacityControl />
		</RibbonGroup>
	)
}
