import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
} from "react"
import { translate as t } from "locales/translate"
import type { SettingsSelectProps } from "./types"

export function useSettingsSelect({
	disabled,
	options,
	value,

	onChange,
}: SettingsSelectProps) {
	const rootRef = useRef<HTMLDivElement>(null)
	const buttonRef = useRef<HTMLButtonElement>(null)
	const listRef = useRef<HTMLUListElement>(null)
	const search = useRef({ text: "", at: 0 })
	const selected = Math.max(
		0,
		options.findIndex(option => option.value === value),
	)
	const [open, setOpen] = useState(false)
	const [active, setActive] = useState(selected)
	const [placement, setPlacement] = useState({ above: false, maxHeight: 200 })

	const choose = (next: string) => {
		setOpen(false)
		buttonRef.current?.focus()
		if (!disabled && next !== value) onChange(next)
	}
	const toggle = () => {
		if (disabled) return
		setActive(selected)
		search.current.text = ""
		setOpen(!open)
	}

	useEffect(() => {
		if (disabled) setOpen(false)
	}, [disabled])

	useEffect(() => {
		if (!open) return
		const close = () => setOpen(false)
		const outside = (event: Event) => {
			if (
				event.target instanceof Node &&
				!rootRef.current?.contains(event.target)
			)
				close()
		}
		const scroll = (event: Event) => {
			if (
				event.target instanceof Node &&
				listRef.current?.contains(event.target)
			)
				return
			close()
		}
		document.addEventListener("pointerdown", outside)
		document.addEventListener("focusin", outside)
		window.addEventListener("resize", close)
		window.addEventListener("scroll", scroll, true)
		return () => {
			document.removeEventListener("pointerdown", outside)
			document.removeEventListener("focusin", outside)
			window.removeEventListener("resize", close)
			window.removeEventListener("scroll", scroll, true)
		}
	}, [open])

	useLayoutEffect(() => {
		if (!open || !buttonRef.current || !listRef.current) return
		const anchor = buttonRef.current.getBoundingClientRect()
		const bounds = rootRef.current
			?.closest(".settings")
			?.getBoundingClientRect()
		const below =
			Math.min(bounds?.bottom ?? window.innerHeight, window.innerHeight) -
			anchor.bottom -
			4
		const above = anchor.top - Math.max(bounds?.top ?? 0, 0) - 4
		const flip = below < listRef.current.scrollHeight && above > below
		const space = Math.floor(flip ? above : below)
		setPlacement({ above: flip, maxHeight: Math.max(32, space) })
	}, [open])

	useLayoutEffect(() => {
		if (!open) return
		const list = listRef.current
		const item = list?.children[active] as HTMLElement | undefined
		if (!list || !item) return
		if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop
		else if (
			item.offsetTop + item.offsetHeight >
			list.scrollTop + list.clientHeight
		) {
			list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight
		}
	}, [open, active])

	const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
		if (disabled || event.ctrlKey || event.metaKey) return
		const key = event.key
		if (key === "Tab" || (event.altKey && key === "ArrowUp")) {
			setOpen(false)
			return
		}
		if (key === "Escape") {
			if (!open) return
			event.preventDefault()
			event.stopPropagation()
			setOpen(false)
			return
		}
		if (key === "Enter" || key === " ") {
			event.preventDefault()
			event.stopPropagation()
			if (open) choose(options[active].value)
			else toggle()
			return
		}
		if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
			event.preventDefault()
			event.stopPropagation()
			let next = selected
			if (open)
				next =
					(active + (key === "ArrowUp" ? -1 : 1) + options.length) %
					options.length
			if (key === "Home") next = 0
			if (key === "End") next = options.length - 1
			setActive(next)
			setOpen(true)
			return
		}
		if (key.length !== 1 || event.altKey) return
		event.preventDefault()
		event.stopPropagation()
		const now = Date.now()
		search.current.text =
			now - search.current.at > 700 ? key : search.current.text + key
		search.current.at = now
		const prefix = search.current.text.toLocaleLowerCase()
		const start = open ? active : selected
		const indices = options.map(
			(_, index) => (start + index + 1) % options.length,
		)
		const match = indices.find(index =>
			t(options[index].labelKey).toLocaleLowerCase().startsWith(prefix),
		)
		if (match === undefined) return
		setActive(match)
		setOpen(true)
	}

	return {
		rootRef,
		buttonRef,
		listRef,
		selected,
		open,
		active,
		placement,
		choose,
		toggle,
		keyboard,
		setActive,
	}
}
