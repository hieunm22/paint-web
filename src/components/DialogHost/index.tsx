import { ResizeSkewDialog as ResizeSkewDialogW11 } from "components/ResizeSkewDialogW11"
import { AboutDialog } from "./components/AboutDialog"
import { CameraDialog } from "./components/CameraDialog"
import { ConfirmDiscardDialog } from "./components/ConfirmDiscardDialog"
import { CustomZoomDialog } from "./components/CustomZoomDialog"
import { EditColorsDialog } from "./components/EditColorsDialog"
import { ImagePropertiesDialog } from "./components/ImagePropertiesDialog"
import { PageSetupDialog } from "./components/PageSetupDialog"
import { PrintPreviewDialog } from "./components/PrintPreviewDialog"
import { ResizeSkewDialog } from "./components/ResizeSkewDialog"
import { SaveAsDialog } from "./components/SaveAsDialog"
import { SettingsDialog } from "./components/SettingsDialog"
import { useAppSelector } from "store/hooks"
import "./DialogHost.scss"

export function DialogHost() {
	const dialog = useAppSelector(s => s.ui.dialog)
	const uiStyle = useAppSelector(s => s.ui.uiStyle)

	switch (dialog) {
		case "custom-zoom":
			return <CustomZoomDialog />
		case "resize-skew":
			return uiStyle === "windows-11" ? (
				<ResizeSkewDialogW11 />
			) : (
				<ResizeSkewDialog />
			)
		case "edit-colors":
			return <EditColorsDialog />
		case "image-properties":
			return <ImagePropertiesDialog />
		case "save-as":
			return <SaveAsDialog />
		case "confirm-discard":
			return <ConfirmDiscardDialog />
		case "settings":
			return <SettingsDialog />
		case "about":
			return <AboutDialog />
		case "page-setup":
			return <PageSetupDialog />
		case "print-preview":
			return <PrintPreviewDialog />
		case "from-camera":
			return <CameraDialog />
		default:
			return null
	}
}
