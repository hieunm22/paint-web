import {
	useCallback,
	useEffect,
	useRef,
	type KeyboardEvent,
	type RefObject,
} from "react"
import { ARROW_STEPS } from "common/constant"
import type { EmptyVoid } from "types/common.types"

interface RovingFocus {
	ref: RefObject<HTMLDivElement>
	onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void
	onFocus: EmptyVoid
}

export function useRovingFocus(): RovingFocus {
	const ref = useRef<HTMLDivElement>(null)
	const current = useRef(0)

	const buttons = useCallback(() => {
		const found = ref.current?.querySelectorAll<HTMLButtonElement>(
			"button:not(:disabled)",
		)
		return [...(found ?? [])]
	}, [])

	// the strip is rebuilt on every tool change and has to be marked again
	useEffect(() => {
		const items = buttons()
		const at = Math.min(current.current, items.length - 1)
		items.forEach((item, i) => {
			item.tabIndex = i === at ? 0 : -1
		})
	})

	return {
		ref,

		onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
			const step = ARROW_STEPS[e.key]
			const items = buttons()
			if (!step || !items.length) return

			e.preventDefault()
			const from = items.indexOf(document.activeElement as HTMLButtonElement)
			const next = (from + step + items.length) % items.length
			current.current = next
			items[next]?.focus()
		},

		// focusin has already moved the focus, which is what names the button
		onFocus: () => {
			const found = buttons().indexOf(
				document.activeElement as HTMLButtonElement,
			)
			if (found >= 0) current.current = found
		},
	}
}

/**
 * Opens a Shapes property menu with arrow keys and transfers focus into it.
 */
export function useShapePropertyKeyboard(open: boolean, toggle: EmptyVoid) {
	return (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
		event.preventDefault()
		event.stopPropagation()
		if (!open) toggle()
		requestAnimationFrame(() => {
			const menus = document.querySelectorAll(".menu:not(.menu--shell)")
			const menu = menus[menus.length - 1]
			const items = menu?.querySelectorAll<HTMLButtonElement>(
				"button:not(:disabled)",
			)
			const target =
				event.key === "ArrowUp" ? items?.[items.length - 1] : items?.[0]
			target?.focus()
		})
	}
}
