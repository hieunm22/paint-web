import { FileMenuList, FileMenuPanel } from "./components"
import { translate as t } from "locales/translate"
import "./FileMenu.scss"

/**
 * the panel the File tab drops down, closed by a click anywhere outside it
 */
export const FileMenu = () => (
	<div
		className="file-menu"
		role="menu"
		aria-label={t("ribbon.tab.file")}
		data-menu-root
		data-keytip-layer="menu"
	>
		<div className="file-menu__left">
			<FileMenuList />
		</div>

		<FileMenuPanel />
	</div>
)
