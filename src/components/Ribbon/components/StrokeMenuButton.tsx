import { useTranslation } from "react-i18next"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor, MenuItem } from "components/Menu/components"
import { strokeStyleKey } from "../common"
import type { EmptyVoid } from "types/common.types"
import type { StrokeStyle } from "types/store.types"

interface StrokeStyleDef {
	id: StrokeStyle
	labelKey: string
}

interface StrokeMenuButtonProps {
	menuId: "outline" | "fill"
	label: string
	value: StrokeStyle
	disabled: boolean
	open: boolean
	keyTip: string
	onToggle: EmptyVoid
	onPick: (style: StrokeStyle) => void
}

/**
 * shared by the Outline and Fill menus
 */
const STROKE_STYLES: StrokeStyleDef[] = [
	{ id: "none", labelKey: "ribbon.stroke.none" },
	{ id: "solid", labelKey: "ribbon.stroke.solid" },
	{ id: "crayon", labelKey: "ribbon.stroke.crayon" },
	{ id: "marker", labelKey: "ribbon.stroke.marker" },
	{ id: "oil", labelKey: "ribbon.stroke.oil" },
	{ id: "natural-pencil", labelKey: "ribbon.stroke.natural-pencil" },
	{ id: "watercolor", labelKey: "ribbon.stroke.watercolor" },
]

/**
 * seven-item menu shared by Outline and Fill
 */
export function StrokeMenuButton({
	disabled,
	keyTip,
	label,
	menuId,
	open,
	value,

	onPick,
	onToggle,
}: StrokeMenuButtonProps) {
	const { t } = useTranslation()
	const isFill = menuId === "fill"

	return (
		<MenuAnchor>
			<button
				type="button"
				className="ribbon-btn ribbon-btn--small shape-gallery__option-btn"
				disabled={disabled}
				aria-expanded={open}
				data-keytip={keyTip}
				onClick={onToggle}
			>
				<span className="ribbon-btn__label">{label}</span>
				<Icon name="caretDown" size={8} className="ribbon-btn__caret" />
			</button>
			{open && !disabled && (
				<Menu width={160}>
					{STROKE_STYLES.map(style => (
						<MenuItem
							key={style.id}
							label={t(strokeStyleKey(style.id, style.labelKey, isFill))}
							radio
							checked={value === style.id}
							onClick={() => onPick(style.id)}
						/>
					))}
				</Menu>
			)}
		</MenuAnchor>
	)
}
