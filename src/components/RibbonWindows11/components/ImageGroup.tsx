import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import {
	MenuItem,
	MenuSectionLabel,
	MenuSeparator,
} from "components/Menu/components"
import { IconButton, SplitButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { ImageTransformMenu } from "./ImageTransformMenu"
import { shortcutText, tooltipWithShortcut } from "locales/common"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { toggleTransparent } from "store/slices/selectionSlice"
import { setTool } from "store/slices/toolSlice"
import { openDialog, toggleMenu } from "store/slices/uiSlice"

/**
 * the marquee runs out to the edges of the button, as it does in paint
 */
const SELECT_ICON_SIZE = 26

/**
 * Select split button, Crop, Resize and Rotate
 */
export function SelectionGroup() {
	const dispatch = useAppDispatch()
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const selection = useAppSelector(s => s.selection)
	const activeTool = useAppSelector(s => s.tool.active)
	const hasSelection = selection.kind !== "none"
	const canSelect = Boolean(IMPLEMENTED["select-rect"])
	const selecting = activeTool === "select-rect" || activeTool === "select-free"

	// clicking Select again drops the marquee rather than picking the same tool
	const pickSelect = () => {
		if (hasSelection && selecting) paint.deselect()
		else dispatch(setTool("select-rect"))
	}

	return (
		<RibbonGroup label={t("shell.selection.label")}>
			<SplitButton
				label={t("ribbon.image.select")}
				iconNode={<Icon name="select" size={SELECT_ICON_SIZE} />}
				selected={selecting}
				disabled={!canSelect}
				keyTip="SE"
				onClick={pickSelect}
				open={openMenu === "select"}
				onToggleMenu={() => dispatch(toggleMenu("select"))}
				menu={
					<Menu width={196}>
						<MenuSectionLabel>
							{t("ribbon.image.selection-shapes")}
						</MenuSectionLabel>
						<MenuItem
							label={t("ribbon.image.select-rect")}
							radio
							checked={activeTool === "select-rect"}
							onClick={() => dispatch(setTool("select-rect"))}
						/>
						<MenuItem
							label={t("ribbon.image.select-free")}
							radio
							checked={activeTool === "select-free"}
							onClick={() => dispatch(setTool("select-free"))}
						/>
						<MenuItem label={t("shell.feature.object-select")} disabled />
						<MenuSeparator />
						<MenuSectionLabel>
							{t("ribbon.image.selection-options")}
						</MenuSectionLabel>
						<MenuItem
							label={t("ribbon.image.select-all")}
							shortcut={shortcutText("shortcut.image.select-all")}
							disabled={!canSelect}
							onClick={() => paint.selectAll()}
						/>
						<MenuItem
							label={t("ribbon.image.invert-selection")}
							shortcut={shortcutText("shortcut.image.invert-selection")}
							disabled={!hasSelection}
							onClick={() => paint.invertSelection()}
						/>
						<MenuItem
							label={t("ribbon.image.delete")}
							shortcut={shortcutText("shortcut.image.delete")}
							disabled={!hasSelection}
							onClick={() => paint.deleteSelection()}
						/>
						<MenuItem
							label={t("ribbon.image.transparent-selection")}
							checked={selection.transparent}
							onClick={() => dispatch(toggleTransparent())}
						/>
					</Menu>
				}
			/>
		</RibbonGroup>
	)
}

export function ImageGroup() {
	const dispatch = useAppDispatch()
	const hasSelection = useAppSelector(s => s.selection.kind) !== "none"
	return (
		<RibbonGroup label={t("ribbon.image.label")}>
			<div className="image-tools">
				<div className="image-tools__column">
					<IconButton
						label={t("ribbon.image.crop")}
						icon="crop"
						disabled={!hasSelection}
						keyTip="RP"
						onClick={() => paint.crop()}
					/>
					<IconButton
						label={t("shell.feature.remove-background")}
						icon="eraser"
						disabled
					/>
				</div>
				<div className="image-tools__column">
					<ImageTransformMenu kind="rotate" />
					<ImageTransformMenu kind="flip" />
				</div>
				<IconButton
					label={t("ribbon.image.resize")}
					icon="resize"
					title={tooltipWithShortcut(
						"dialog.resize-skew.title",
						"shortcut.image.resize",
					)}
					keyTip="RE"
					onClick={() => dispatch(openDialog("resize-skew"))}
				/>
			</div>
		</RibbonGroup>
	)
}
