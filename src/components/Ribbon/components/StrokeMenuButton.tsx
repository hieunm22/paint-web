import { STROKE_STYLES } from "common/constant"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor, MenuItem } from "components/Menu/components"
import { strokeStyleKey } from "../common"
import { translate as t } from "locales/translate"
import type { EmptyVoid } from "types/common.types"
import type { StrokeStyle } from "types/store.types"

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
