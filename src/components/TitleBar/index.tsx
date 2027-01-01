import {
	QuickAccessToolbar,
	TitleBarActions,
	WindowButtons,
} from "./components"
import { windowTitle } from "store/common"
import { useAppSelector } from "store/hooks"
import "./TitleBar.scss"

/**
 * Quick Access Toolbar, window title and the three window buttons
 */
export function TitleBar() {
	const { fileName, isDirty } = useAppSelector(s => s.doc)

	return (
		<div className="title-bar">
			<QuickAccessToolbar />

			<div className="title-bar__title">{windowTitle(fileName, isDirty)}</div>

			<TitleBarActions />
			<WindowButtons />
		</div>
	)
}
