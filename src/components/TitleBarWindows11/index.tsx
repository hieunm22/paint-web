import { TitleBarActions, WindowButtons } from "components/TitleBar/components"
import { windowTitle } from "store/common"
import { useAppSelector } from "store/hooks"
import "./TitleBar.scss"

/**
 * Application icon, document title and window controls
 */
export function TitleBar() {
	const { fileName, isDirty } = useAppSelector(s => s.doc)

	return (
		<div className="title-bar">
			<img className="title-bar__icon" src="/icon.svg" alt="" />
			<div className="title-bar__title">{windowTitle(fileName, isDirty)}</div>
			<TitleBarActions />
			<WindowButtons />
		</div>
	)
}
