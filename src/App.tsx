import { lazy, Suspense } from "react"
import { useTranslation } from "react-i18next"
import { CanvasViewport } from "components/CanvasViewport"
import { DialogHost } from "components/DialogHost"
import { DropOverlay } from "components/DropOverlay"
import { FileMenu } from "components/FileMenu"
import { FullScreenView } from "components/FullScreenView"
import { KeyTips } from "components/KeyTips"
import { LiveRegion } from "components/LiveRegion"
import { Ribbon } from "components/Ribbon"
import { StatusBar } from "components/StatusBar"
import { TitleBar } from "components/TitleBar"
import { Toast } from "components/Toast"
import { Workspace } from "components/Workspace"
import { useBeforeUnload } from "hooks/useBeforeUnload"
import { useClipboard } from "hooks/useClipboard"
import { useDismissMenus } from "hooks/useDismissMenus"
import { useDocumentTitle } from "hooks/useDocumentTitle"
import { useFileDrop } from "hooks/useFileDrop"
import { useKeyboardShortcuts } from "hooks/useKeyboardShortcuts"
import { useLaunchFiles } from "hooks/useLaunchFiles"
import { useTheme } from "hooks/useTheme"
import { useUiStyle } from "hooks/useUiStyle"
import { useViewPersistence } from "hooks/useViewPersistence"
import { useAppSelector } from "store/hooks"
import "./App.scss"

const FileMenuWindows11 = lazy(async () => {
	const { FileMenu } = await import("components/FileMenuWindows11")
	return { default: FileMenu }
})

const RibbonWindows11 = lazy(async () => {
	const [ribbon] = await Promise.all([
		import("components/RibbonWindows11"),
		import("components/FileMenuWindows11"),
	])
	return { default: ribbon.Ribbon }
})

const TitleBarWindows11 = lazy(async () => {
	const { TitleBar } = await import("components/TitleBarWindows11")
	return { default: TitleBar }
})

/**
 * the shell can change while the shared editor stays mounted
 */
export default function App() {
	// the only language subscription, re-rendering every translate() call below
	useTranslation()
	useDismissMenus()
	useDocumentTitle()
	useKeyboardShortcuts()
	useFileDrop()
	useLaunchFiles()
	useClipboard()
	useBeforeUnload()
	useViewPersistence()
	useTheme()
	useUiStyle()
	const windows11 = useAppSelector(s => s.ui.uiStyle) === "windows-11"
	const backstageOpen = useAppSelector(s => s.ui.backstageOpen)
	const showStatusBar = useAppSelector(s => s.view.showStatusBar)
	const fullScreen = useAppSelector(s => s.view.fullScreen)

	return (
		<div className="app">
			<Suspense fallback={null}>
				{windows11 ? <TitleBarWindows11 /> : <TitleBar />}
			</Suspense>

			<div className="app__main">
				<div className="app__chrome">
					<Suspense fallback={null}>
						{windows11 ? <RibbonWindows11 /> : <Ribbon />}
					</Suspense>
				</div>
				<Workspace>
					<CanvasViewport />
				</Workspace>
			</div>

			{showStatusBar && <StatusBar />}
			{backstageOpen && (
				<Suspense fallback={null}>
					{windows11 ? <FileMenuWindows11 /> : <FileMenu />}
				</Suspense>
			)}
			{fullScreen && <FullScreenView />}
			<DialogHost />
			<DropOverlay />
			<Toast />
			<KeyTips />
			<LiveRegion />
		</div>
	)
}
