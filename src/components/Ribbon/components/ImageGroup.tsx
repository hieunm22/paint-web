import { useTranslation } from "react-i18next"
import { Icon } from "components/Icon"
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import Menu from "components/Menu"
import {
	MenuAnchor,
	MenuItem,
	MenuSectionLabel,
	MenuSeparator,
} from "components/Menu/components"
import { SmallButton, SplitButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { ButtonStack } from "components/RibbonGroup/components"
import { shortcutText, tooltipWithShortcut } from "locales/common"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { toggleTransparent } from "store/slices/selectionSlice"
import { setTool } from "store/slices/toolSlice"
import { openDialog, toggleMenu } from "store/slices/uiSlice"

/**
 * the marquee runs out to the edges of the button, as it does in paint
 */
const SELECT_ICON_SIZE = 44

/**
 * Select split button, Crop, Resize and Rotate
 */
export function ImageGroup() {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const selection = useAppSelector(s => s.selection)
	const activeTool = useAppSelector(s => s.tool.active)
	const hasSelection = selection.kind !== "none"
	const canSelect = Boolean(IMPLEMENTED["select-rect"])
	const selecting = activeTool === "select-rect" || activeTool === "select-free"

	// clicking Select again drops the marquee rather than picking the same tool
	const pickSelect = () => {
		if (hasSelection && selecting)
			paint.deselect()
		else
			dispatch(setTool("select-rect"))
	}

	return (
		<RibbonGroup label={t("ribbon.image.label")}>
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
			<ButtonStack>
				<SmallButton
					label={t("ribbon.image.crop")}
					icon="crop"
					disabled={!hasSelection}
					keyTip="RP"
					onClick={() => paint.crop()}
				/>
				<SmallButton
					label={t("ribbon.image.resize")}
					icon="resize"
					title={tooltipWithShortcut(
						"dialog.resize-skew.title",
						"shortcut.image.resize",
					)}
					keyTip="RE"
					onClick={() => dispatch(openDialog("resize-skew"))}
				/>
				<MenuAnchor>
					<SmallButton
						label={t("ribbon.image.rotate")}
						icon="rotate"
						caret
						keyTip="RO"
						onClick={() => dispatch(toggleMenu("rotate"))}
					/>
					{openMenu === "rotate" && (
						<Menu>
							<MenuItem
								label={t("ribbon.image.rotate-right")}
								icon="redo"
								onClick={() => paint.rotate(1)}
							/>
							<MenuItem
								label={t("ribbon.image.rotate-left")}
								icon="undo"
								onClick={() => paint.rotate(-1)}
							/>
							<MenuItem
								label={t("ribbon.image.rotate-180")}
								icon="rotate"
								onClick={() => paint.rotate(2)}
							/>
							<MenuSeparator />
							<MenuItem
								label={t("ribbon.image.flip-vertical")}
								icon="flipVertical"
								onClick={() => paint.flip("v")}
							/>
							<MenuItem
								label={t("ribbon.image.flip-horizontal")}
								icon="flipHorizontal"
								onClick={() => paint.flip("h")}
							/>
						</Menu>
					)}
				</MenuAnchor>
			</ButtonStack>
		</RibbonGroup>
	)
}
