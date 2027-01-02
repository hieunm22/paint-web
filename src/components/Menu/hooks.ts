import {
	createContext,
	useCallback,
	useContext,
	useLayoutEffect,
	useState,
	type KeyboardEvent,
	type MouseEvent,
	type RefObject,
} from "react"
import { placeMenu, placeSubmenu } from "./common"
import { useAppDispatch } from "store/hooks"
import { closeBackstage, closeMenu, closeShellMenu } from "store/slices/uiSlice"
import type { MenuPosition } from "./types"

export const MenuAnchorContext = createContext<RefObject<HTMLElement> | null>(
	null,
)

export function useMenuAnchor() {
	return useContext(MenuAnchorContext)
}

/**
 * keeps a portalled menu aligned to its anchor, re-measuring on resize and scroll.
 * returns null on the first pass, before the menu has been measured.
 */
export function useMenuPlacement(
	menuRef: RefObject<HTMLElement>,
	side = false,
): MenuPosition | null {
	const anchorRef = useMenuAnchor()
	const [position, setPosition] = useState<MenuPosition | null>(null)

	useLayoutEffect(() => {
		const anchor = anchorRef?.current
		const menu = menuRef.current
		if (!anchor || !menu) return

		const place = () => {
			const a = anchor.getBoundingClientRect()
			const m = menu.getBoundingClientRect()
			const align = side ? placeSubmenu : placeMenu
			setPosition(
				align(
					a,
					{ width: m.width, height: m.height },
					{
						width: window.innerWidth,
						height: window.innerHeight,
					},
				),
			)
		}

		place()
		const observer =
			typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place)
		observer?.observe(menu)
		observer?.observe(anchor)
		window.addEventListener("resize", place)
		// capture phase lets the menu follow any scrolling ancestor, not just the window
		window.addEventListener("scroll", place, true)

		return () => {
			observer?.disconnect()
			window.removeEventListener("resize", place)
			window.removeEventListener("scroll", place, true)
		}
	}, [anchorRef, menuRef, side])

	return position
}

/**
 * a windows menu closes the moment an item is activated. listening on the menu
 * itself covers every cell without each one remembering to dismiss.
 */
export function useMenuDismiss() {
	const dispatch = useAppDispatch()

	return useCallback(
		(e: MouseEvent<HTMLDivElement>) => {
			const target = e.target as HTMLElement
			const button = target.closest("button")
			if (
				!button ||
				button.disabled ||
				button.getAttribute("aria-disabled") === "true"
			)
				return
			dispatch(closeMenu())
			dispatch(closeShellMenu())
			dispatch(closeBackstage())
		},
		[dispatch],
	)
}

/**
 * Arrow keys stay inside the menu; Escape is handled by the shared dismissal hook.
 */
export function useMenuKeyboard(ref: RefObject<HTMLDivElement>) {
	return (event: KeyboardEvent<HTMLDivElement>) => {
		if (!(event.target instanceof HTMLElement)) return
		if (event.target.matches("input, select, textarea")) return
		if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
			event.preventDefault()
			event.stopPropagation()
			return
		}
		const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
		if (!keys.includes(event.key)) return
		const items = ref.current?.querySelectorAll<HTMLElement>(
			"button:not(:disabled):not([aria-disabled='true']), select:not(:disabled)",
		)
		const visible = [...(items ?? [])].filter(
			item =>
				item.getClientRects().length &&
				getComputedStyle(item).visibility !== "hidden",
		)
		if (!visible.length) return
		event.preventDefault()
		event.stopPropagation()
		const index = visible.indexOf(document.activeElement as HTMLElement)
		const step = event.key === "ArrowUp" ? -1 : 1
		let next = (index + step + visible.length) % visible.length
		if (event.key === "Home") next = 0
		if (event.key === "End") next = visible.length - 1
		visible[next]?.focus()
	}
}
