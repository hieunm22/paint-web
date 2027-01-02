import type { KeyboardEvent, ReactNode } from "react"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor } from "components/Menu/components"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { toggleShellMenu } from "store/slices/uiSlice"
import type { IconName } from "types/components.types"

interface ShellDropdownProps {
	id: string
	labelKey: string
	iconOnly?: boolean
	icon?: IconName
	keyTip: string
	compact?: boolean
	sticky?: boolean
	children: ReactNode
}

export function ShellDropdown({
	children,
	compact,
	icon,
	iconOnly,
	id,
	keyTip,
	labelKey,
	sticky,
}: ShellDropdownProps) {
	const dispatch = useAppDispatch()
	const expanded = useAppSelector(s => s.ui.shellMenu) === id

	const openWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
		event.preventDefault()
		if (!expanded) dispatch(toggleShellMenu(id))
		requestAnimationFrame(() => {
			const menus = document.querySelectorAll<HTMLElement>(".menu--shell")
			const menu = menus[menus.length - 1]
			const first = menu?.querySelector<HTMLElement>(
				"button:not(:disabled), select",
			)
			const target = first ?? menu
			target?.focus()
		})
	}

	return (
		<MenuAnchor
			className={compact ? "ribbon__menu-anchor" : "ribbon__group-anchor"}
		>
			<button
				type="button"
				className={
					compact
						? `ribbon__tab${icon ? " ribbon__tab--icon" : ""}`
						: "ribbon__group-button"
				}
				aria-label={t(labelKey)}
				aria-haspopup="menu"
				aria-expanded={expanded}
				data-keytip={keyTip}
				data-shell-menu={id}
				onKeyDown={openWithKeyboard}
				onClick={() => dispatch(toggleShellMenu(id))}
			>
				{icon && <Icon name={icon} size={compact ? 15 : 23} />}
				{!iconOnly && <span>{t(labelKey)}</span>}
				{!compact && <Icon name="caretDown" size={9} />}
			</button>
			{expanded && (
				<Menu sticky={sticky} shell>
					{children}
				</Menu>
			)}
		</MenuAnchor>
	)
}
