import type { ChildrenProps } from "types/components.types"
import "./RibbonGroup.scss"

/**
 * stacks small buttons in a vertical column
 */
export const ButtonStack = (props: ChildrenProps) => (
	<div className="ribbon-group__stack">{props.children}</div>
)
