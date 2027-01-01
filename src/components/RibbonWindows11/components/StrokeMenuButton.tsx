import { STROKE_STYLES } from "common/constant"
import { strokeStyleKey } from "components/Ribbon/common"
import { useRef } from "react"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor, MenuItem } from "components/Menu/components"
import { useAppDispatch } from "store/hooks"
import { useShapePropertyKeyboard } from "../hooks"
import { translate as t } from "locales/translate"
import { closeMenu } from "store/slices/uiSlice"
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
	const dispatch = useAppDispatch()
	const ref = useRef<HTMLButtonElement>(null)
	const keyboard = useShapePropertyKeyboard(open, onToggle)
	const pick = (style: StrokeStyle) => {
		onPick(style)
		dispatch(closeMenu())
		ref.current?.focus()
	}

	return (
		<MenuAnchor>
			<button
				ref={ref}
				type="button"
				className="shapes-panel__option"
				aria-label={label}
				title={label}
				aria-haspopup="menu"
				disabled={disabled}
				aria-expanded={open}
				data-keytip={keyTip}
				onKeyDown={keyboard}
				onClick={onToggle}
			>
				<Icon name={isFill ? "fill" : "pencil"} size={16} />
				<Icon name="caretDown" size={8} />
			</button>
			{open && !disabled && (
				<Menu width={160} sticky>
					{STROKE_STYLES.map(style => (
						<MenuItem
							key={style.id}
							label={t(strokeStyleKey(style.id, style.labelKey, isFill))}
							radio
							checked={value === style.id}
							onClick={() => pick(style.id)}
						/>
					))}
				</Menu>
			)}
		</MenuAnchor>
	)
}
