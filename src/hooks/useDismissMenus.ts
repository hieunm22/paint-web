import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "store/hooks"
import {
	closeBackstage,
	closeMenu,
	closeShellMenu,
	collapseRibbon,
} from "store/slices/uiSlice"

/**
 * closes the open ribbon menu on an outside click or Escape
 */
export function useDismissMenus() {
	const dispatch = useAppDispatch()
	const shellMenu = useAppSelector(s => s.ui.shellMenu)
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const backstageOpen = useAppSelector(s => s.ui.backstageOpen)
	const ribbon = useAppSelector(s => s.ui.ribbon)

	useEffect(() => {
		if (!shellMenu) return
		const opener = document.querySelector<HTMLElement>(
			`[data-shell-menu="${shellMenu}"]`,
		)
		const outside = (event: Event) => {
			const target = event.target
			if (target instanceof Element && !target.closest("[data-menu-root]")) {
				dispatch(closeShellMenu())
			}
		}
		const escape = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.key !== "Escape" || openMenu) return
			event.preventDefault()
			dispatch(closeShellMenu())
			opener?.focus()
		}
		document.addEventListener("pointerdown", outside)
		document.addEventListener("focusin", outside)
		document.addEventListener("keydown", escape)
		return () => {
			document.removeEventListener("pointerdown", outside)
			document.removeEventListener("focusin", outside)
			document.removeEventListener("keydown", escape)
		}
	}, [shellMenu, openMenu, dispatch])

	useEffect(() => {
		if (!openMenu) return

		// the button that opened the menu is the one Escape hands focus back to
		const opener = document.activeElement as HTMLElement | null

		const onPointerDown = (e: Event) => {
			const target = e.target as HTMLElement
			if (!target.closest("[data-menu-root]")) dispatch(closeMenu())
		}
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.defaultPrevented || e.key !== "Escape") return
			e.preventDefault()

			e.stopPropagation()
			dispatch(closeMenu())
			opener?.focus()
		}

		// runs before the opener's onClick to prevent the menu from closing then reopening.
		document.addEventListener("pointerdown", onPointerDown)
		document.addEventListener("focusin", onPointerDown)
		document.addEventListener("keydown", onKeyDown)
		return () => {
			document.removeEventListener("pointerdown", onPointerDown)
			document.removeEventListener("focusin", onPointerDown)
			document.removeEventListener("keydown", onKeyDown)
		}
	}, [openMenu, dispatch])

	useEffect(() => {
		if (!backstageOpen) return

		const onPointerDown = (e: Event) => {
			const target = e.target as HTMLElement
			if (target.closest(".file-menu, .file-menu__right, .ribbon__tab--file"))
				return

			dispatch(closeBackstage())
		}
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.defaultPrevented || e.key !== "Escape" || openMenu) return
			e.preventDefault()

			e.stopPropagation()
			dispatch(closeBackstage())
		}

		document.addEventListener("pointerdown", onPointerDown)
		document.addEventListener("focusin", onPointerDown)
		document.addEventListener("keydown", onKeyDown)
		return () => {
			document.removeEventListener("pointerdown", onPointerDown)
			document.removeEventListener("focusin", onPointerDown)
			document.removeEventListener("keydown", onKeyDown)
		}
	}, [backstageOpen, openMenu, dispatch])

	// a ribbon standing over the canvas goes back down on the next click past it
	useEffect(() => {
		if (ribbon !== "peek") return

		const onPointerDown = (e: Event) => {
			const target = e.target as HTMLElement
			// a menu the ribbon opened is portalled out of it, and still counts
			if (
				target.closest(".ribbon__tab-strip, .ribbon__content, [data-menu-root]")
			) {
				return
			}

			dispatch(collapseRibbon())
		}

		document.addEventListener("pointerdown", onPointerDown)
		document.addEventListener("focusin", onPointerDown)
		return () => {
			document.removeEventListener("pointerdown", onPointerDown)
			document.removeEventListener("focusin", onPointerDown)
		}
	}, [ribbon, dispatch])
}
