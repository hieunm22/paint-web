import { useRef, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { useMenuDismiss, useMenuKeyboard, useMenuPlacement } from "./hooks"
import "./Menu.scss"

interface MenuProps {
	children: ReactNode
	width?: number
	/**
	 * keep a list of switches stays open while they are flipped
	 */
	sticky?: boolean
	shell?: boolean
	side?: boolean
}

/**
 * rendered into document.body to escape the ribbon's overflow clipping.
 * data-menu-root keeps clicks inside the menu from dismissing it.
 */
export default function Menu({
	children,
	shell,
	side,
	sticky,
	width,
}: MenuProps) {
	const ref = useRef<HTMLDivElement>(null)
	const position = useMenuPlacement(ref, side)
	const dismiss = useMenuDismiss()
	const keyboard = useMenuKeyboard(ref)

	return createPortal(
		<div
			ref={ref}
			className={shell ? "menu menu--shell" : "menu"}
			role="menu"
			tabIndex={-1}
			data-menu-root
			data-keytip-layer="menu"
			data-keytip-auto
			onClick={sticky ? undefined : dismiss}
			onKeyDown={keyboard}
			style={{
				minWidth: width,
				top: position?.top ?? 0,
				left: position?.left ?? 0,
				visibility: position ? "visible" : "hidden",
			}}
		>
			{children}
		</div>,
		document.body,
	)
}
