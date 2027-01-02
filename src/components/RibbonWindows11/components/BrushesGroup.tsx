import { BRUSH_CHOICES } from "common/constant"
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { SplitButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { BrushSample } from "./BrushSample"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { setBrush } from "store/slices/toolSlice"
import { toggleMenu } from "store/slices/uiSlice"
import "./Brushes.scss"

export function BrushesGroup() {
	const dispatch = useAppDispatch()
	const { active, brush } = useAppSelector(s => s.tool)
	const open = useAppSelector(s => s.ui.openMenu) === "brushes"
	const current =
		BRUSH_CHOICES.find(item => item.id === brush) ?? BRUSH_CHOICES[0]

	return (
		<RibbonGroup label={t("ribbon.brushes.label")}>
			<SplitButton
				label={t("ribbon.brushes.label")}
				iconNode={
					<Icon name={current.icon} size={30} rotate={current.rotate} />
				}
				selected={active === "brush"}
				disabled={!IMPLEMENTED.brush}
				keyTip="B"
				onClick={() => dispatch(setBrush(brush))}
				open={open}
				onToggleMenu={() => dispatch(toggleMenu("brushes"))}
				menu={
					<Menu width={340}>
						<div className="brush-list">
							{BRUSH_CHOICES.map(item => (
								<button
									key={item.id}
									type="button"
									className="brush-list__item"
									role="menuitemradio"
									aria-checked={brush === item.id}
									onClick={() => dispatch(setBrush(item.id))}
								>
									<span className="brush-list__label">{t(item.labelKey)}</span>
									<BrushSample kind={item.id} />
								</button>
							))}
						</div>
					</Menu>
				}
			/>
		</RibbonGroup>
	)
}
