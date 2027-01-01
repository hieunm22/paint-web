import { useLayoutEffect } from "react"
import { writeSettings } from "common/settings"
import { useAppSelector } from "store/hooks"

export function useTheme() {
	const theme = useAppSelector(state => state.ui.theme)
	useLayoutEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)")
		function applyTheme() {
			const dark = theme === "dark" || (theme === "system" && media.matches)
			document.documentElement.dataset.theme = dark ? "dark" : "light"
		}
		applyTheme()
		writeSettings({ theme })
		media.addEventListener("change", applyTheme)
		return () => media.removeEventListener("change", applyTheme)
	}, [theme])
}
