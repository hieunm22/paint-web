import { useLayoutEffect, useRef } from "react"
import { FileMenuList } from "./components/FileMenuList"
import { RecentPanel } from "./components/RecentPanel"
import { useMenuKeyboard } from "components/Menu/hooks"
import { useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import "./FileMenu.scss"

/**
 * the panel the File tab drops down, closed by a click anywhere outside it
 */
export function FileMenu() {
	const recentOpen = useAppSelector(s => s.ui.openMenu) === "file-recent"
	const ref = useRef<HTMLDivElement>(null)
	const onKeyDown = useMenuKeyboard(ref)
	useLayoutEffect(() => {
		if (!document.activeElement?.matches(".ribbon__tab--file:focus-visible"))
			return
		ref.current
			?.querySelector<HTMLButtonElement>(".file-menu__item:not(:disabled)")
			?.focus()
	}, [])

	return (
		<div
			className={recentOpen ? "file-menu file-menu--recent" : "file-menu"}
			ref={ref}
			onKeyDown={onKeyDown}
			role="menu"
			aria-label={t("ribbon.tab.file")}
			data-menu-root
			data-keytip-layer="menu"
		>
			<div className="file-menu__left">
				<FileMenuList />
			</div>
			{recentOpen && <RecentPanel />}
		</div>
	)
}
