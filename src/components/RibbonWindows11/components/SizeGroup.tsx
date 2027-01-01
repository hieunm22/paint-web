import classnames from "classnames"
import { useRef } from "react"
import { BRUSH_SIZES } from "common/constant"
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor } from "components/Menu/components"
import { shortcutText } from "locales/common"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useShapePropertyKeyboard } from "../hooks"
import { translate as t } from "locales/translate"
import { setSize } from "store/slices/toolSlice"
import { closeMenu, toggleMenu } from "store/slices/uiSlice"
import type { BrushSize } from "types/store.types"

/**
 * Stroke-width selector beside Outline and Fill on the expanded toolbar.
 */
export function SizeGroup() {
	const dispatch = useAppDispatch()
	const ref = useRef<HTMLButtonElement>(null)
	const size = useAppSelector(s => s.tool.size)
	const open = useAppSelector(s => s.ui.openMenu) === "size"
	const toggle = () => dispatch(toggleMenu("size"))
	const keyboard = useShapePropertyKeyboard(open, toggle)

	const pick = (value: BrushSize) => {
		dispatch(setSize(value))
		dispatch(closeMenu())
		ref.current?.focus()
	}

	return (
		<MenuAnchor>
			<button
				ref={ref}
				type="button"
				className="shapes-panel__size"
				aria-label={t("ribbon.size.label")}
				aria-haspopup="menu"
				aria-expanded={open}
				disabled={!IMPLEMENTED.shape}
				title={t("ribbon.size.shape-tooltip", {
					0: size,
					1: shortcutText("shortcut.tool.size-up"),
					2: shortcutText("shortcut.tool.size-down"),
				})}
				data-keytip="SZ"
				onKeyDown={keyboard}
				onClick={toggle}
			>
				<Icon name="shapeSize" size={23} />
				<Icon name="caretDown" size={8} />
			</button>
			{open && (
				<Menu width={120} sticky>
					{BRUSH_SIZES.map(value => (
						<button
							key={value}
							type="button"
							className={classnames("size-menu__item", {
								"size-menu__item--selected": size === value,
							})}
							role="menuitemradio"
							aria-label={t("ribbon.size.level-value", { 0: value })}
							aria-checked={size === value}
							onClick={() => pick(value)}
						>
							<span className="size-line" style={{ height: value }} />
							<span>{t("ribbon.size.shape-value", { 0: value })}</span>
						</button>
					))}
				</Menu>
			)}
		</MenuAnchor>
	)
}
