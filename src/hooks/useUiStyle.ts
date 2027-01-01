import { useLayoutEffect } from "react"
import { useAppSelector } from "store/hooks"

/**
 * switch scoped shell styles without replacing the editor or its engine
 */
export function useUiStyle() {
	const uiStyle = useAppSelector(state => state.ui.uiStyle)
	useLayoutEffect(() => {
		document.documentElement.dataset.uiStyle = uiStyle
	}, [uiStyle])
}
