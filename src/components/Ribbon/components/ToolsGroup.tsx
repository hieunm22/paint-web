import { useTranslation } from "react-i18next"
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import { IconButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { setTool } from "store/slices/toolSlice"
import type { IconName } from "types/components.types"
import type { ToolId } from "types/store.types"

interface ToolDef {
	id: ToolId
	icon: IconName
	labelKey: string
	keyTip: string
}

/**
 * 3x2 grid in the same order Paint uses
 */
const TOOLS: ToolDef[] = [
	{
		id: "pencil",
		icon: "pencil",
		labelKey: "ribbon.tools.pencil",
		keyTip: "P1",
	},
	{
		id: "fill",
		icon: "fill",
		labelKey: "ribbon.tools.fill",
		keyTip: "K",
	},
	{
		id: "text",
		icon: "text",
		labelKey: "ribbon.tools.text",
		keyTip: "T",
	},
	{
		id: "eraser",
		icon: "eraser",
		labelKey: "ribbon.tools.eraser",
		keyTip: "ER",
	},
	{
		id: "picker",
		icon: "picker",
		labelKey: "ribbon.tools.picker",
		keyTip: "D",
	},
	{
		id: "magnifier",
		icon: "magnifier",
		labelKey: "ribbon.tools.magnifier",
		keyTip: "M",
	},
]

/**
 * 3x2 tool grid. a tool with no entry in the engine registry stays disabled
 */
export function ToolsGroup() {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()
	const active = useAppSelector(s => s.tool.active)

	return (
		<RibbonGroup label={t("ribbon.tools.label")}>
			<div className="tools-grid">
				{TOOLS.map(tool => (
					<IconButton
						key={tool.id}
						label={t(tool.labelKey)}
						icon={tool.icon}
						selected={active === tool.id}
						disabled={!IMPLEMENTED[tool.id]}
						keyTip={tool.keyTip}
						onClick={() => dispatch(setTool(tool.id))}
					/>
				))}
			</div>
		</RibbonGroup>
	)
}
