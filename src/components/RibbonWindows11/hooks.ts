import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent as ReactPointerEvent,
	type RefObject,
} from "react"
import { ARROW_STEPS } from "common/constant"
import type { EmptyVoid } from "types/common.types"
import type { Point } from "types/store.types"

interface RovingFocus {
	ref: RefObject<HTMLDivElement>
	onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void
	onFocus: EmptyVoid
}

interface ToolbarDrag {
	pointerId: number
	pointer: Point
	position: Point
}

export function useFloatingTextToolbar() {
	const ref = useRef<HTMLDivElement>(null)
	const drag = useRef<ToolbarDrag | null>(null)
	const [position, setPosition] = useState<Point | null>(null)

	const move = useCallback((next: Point): Point => {
		const box = ref.current?.getBoundingClientRect()
		const maxX = Math.max(8, window.innerWidth - (box?.width ?? 0) - 8)
		const maxY = Math.max(8, window.innerHeight - (box?.height ?? 0) - 8)
		return {
			x: Math.max(8, Math.min(next.x, maxX)),
			y: Math.max(8, Math.min(next.y, maxY)),
		}
	}, [])

	useLayoutEffect(() => {
		const toolbar = ref.current
		if (!toolbar) return
		const place = () => {
			const viewport = document
				.querySelector(".canvas__viewport")
				?.getBoundingClientRect()
			const initial = {
				x: (window.innerWidth - toolbar.offsetWidth) / 2,
				y: (viewport?.top ?? 160) + 12,
			}
			setPosition(current => move(current ?? initial))
		}
		place()
		const observer = new ResizeObserver(place)
		observer.observe(toolbar)
		window.addEventListener("resize", place)
		return () => {
			observer.disconnect()
			window.removeEventListener("resize", place)
		}
	}, [move])

	const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0 || !position) return
		event.preventDefault()
		drag.current = {
			pointerId: event.pointerId,
			pointer: { x: event.clientX, y: event.clientY },
			position,
		}
		event.currentTarget.setPointerCapture(event.pointerId)
	}
	const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
		const session = drag.current
		if (!session || session.pointerId !== event.pointerId) return
		const next = {
			x: session.position.x + event.clientX - session.pointer.x,
			y: session.position.y + event.clientY - session.pointer.y,
		}
		setPosition(move(next))
	}
	const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (drag.current?.pointerId !== event.pointerId) return
		drag.current = null
	}
	const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (!position || !event.key.startsWith("Arrow")) return
		event.preventDefault()
		event.stopPropagation()
		const step = event.shiftKey ? 20 : 5
		const x =
			(event.key === "ArrowRight" ? step : 0) -
			(event.key === "ArrowLeft" ? step : 0)
		const y =
			(event.key === "ArrowDown" ? step : 0) -
			(event.key === "ArrowUp" ? step : 0)
		setPosition(move({ x: position.x + x, y: position.y + y }))
	}

	return {
		ref,
		position,
		handleProps: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
			onKeyDown,
		},
	}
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
