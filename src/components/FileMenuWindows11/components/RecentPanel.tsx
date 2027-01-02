import { useLayoutEffect, useRef, type KeyboardEvent } from "react"
import { RECENT_TITLE_KEY } from "common/constant"
import { Icon } from "components/Icon"
import { RecentPictureList } from "./RecentFiles"
import { useAppDispatch } from "store/hooks"
import { translate as t } from "locales/translate"
import { closeMenu } from "store/slices/uiSlice"

export function RecentPanel() {
	const dispatch = useAppDispatch()
	const body = useRef<HTMLDivElement>(null)

	useLayoutEffect(() => {
		const panel = body.current
		const opener = document.activeElement
		if (!panel || !opener?.matches(".file-menu__item--open:focus-visible"))
			return
		const focusFirst = () => {
			if (document.activeElement !== opener) return
			panel.querySelector<HTMLButtonElement>("button")?.focus()
		}
		const observer = new MutationObserver(focusFirst)
		observer.observe(panel, { childList: true, subtree: true })
		focusFirst()
		return () => observer.disconnect()
	}, [])

	const close = () => {
		const opener = document.querySelector<HTMLButtonElement>(
			".file-menu__item--open",
		)
		dispatch(closeMenu())
		requestAnimationFrame(() => opener?.focus())
	}
	const panelKeys = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key !== "Escape" && event.key !== "ArrowLeft") return
		event.preventDefault()
		event.stopPropagation()
		close()
	}

	return (
		<div className="file-menu__recent-panel" onKeyDownCapture={panelKeys}>
			<div className="file-menu__recent-heading">
				<button
					type="button"
					className="file-menu__recent-back"
					aria-label={t("ribbon.tab.file")}
					onClick={close}
				>
					<Icon name="back" size={14} />
				</button>
				<span>{t(RECENT_TITLE_KEY)}</span>
			</div>
			<div className="file-menu__recent-body" ref={body}>
				<RecentPictureList />
			</div>
		</div>
	)
}
