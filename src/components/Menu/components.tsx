import { useRef, type ReactNode } from "react"
import { Icon } from "components/Icon"
import { menuItemRole } from "./common"
import { MenuAnchorContext } from "./hooks"
import type { EmptyVoid } from "types/common.types"
import type { IconName } from "types/components.types"

interface MenuAnchorProps {
	children: ReactNode
	className?: string
}

interface MenuItemProps {
	label: string
	icon?: IconName
	shortcut?: string
	disabled?: boolean
	/**
	 * undefined for a plain item; true or false renders a checkbox or radio mark
	 */
	checked?: boolean
	/**
	 * the item is one of a set where picking it drops the others
	 */
	radio?: boolean
	submenu?: boolean
	onClick?: EmptyVoid
}

interface MenuSectionLabelProps {
	children: ReactNode
}

/**
 * what a portalled menu aligns itself to. it also shields its button from the
 * outside-click handler, which would reopen the menu that click just closed.
 */
export function MenuAnchor({ children, className }: MenuAnchorProps) {
	const ref = useRef<HTMLDivElement>(null)

	return (
		<MenuAnchorContext.Provider value={ref}>
			<div ref={ref} className={className ?? "menu-anchor"} data-menu-root>
				{children}
			</div>
		</MenuAnchorContext.Provider>
	)
}

export function MenuItem({
	checked,
	disabled,
	icon,
	label,
	radio,
	shortcut,
	submenu,

	onClick,
}: MenuItemProps) {
	return (
		<button
			type="button"
			className="menu__item"
			role={menuItemRole(checked, radio)}
			disabled={disabled}
			aria-checked={checked}
			aria-haspopup={submenu ? "menu" : undefined}
			onClick={onClick}
		>
			<span className="menu__item-icon">
				{checked !== undefined
					? checked && (
							<span className="menu__check">
								<Icon name="check" size={11} />
							</span>
						)
					: icon && <Icon name={icon} size={14} />}
			</span>
			<span className="menu__item-label">{label}</span>
			{shortcut && <span className="menu__item-shortcut">{shortcut}</span>}
			{submenu && <Icon name="caretDown" size={8} className="menu__caret" />}
		</button>
	)
}

export function MenuSectionLabel({ children }: MenuSectionLabelProps) {
	return <div className="menu__section-label">{children}</div>
}

export function MenuSeparator() {
	return <div className="menu__sep" role="separator" />
}
