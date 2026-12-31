import type { ReactNode } from "react"
import "./RibbonGroup.scss"

interface ButtonStackProps {
	children: ReactNode
}

/**
 * stacks small buttons in a vertical column
 */
export function ButtonStack({ children }: ButtonStackProps) {
	return <div className="ribbon-group__stack">{children}</div>
}
