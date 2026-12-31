import type { ReactNode } from "react"
import "./RibbonGroup.scss"

interface RibbonGroupProps {
	label: string
	children: ReactNode
}

/**
 * the button area with the group label at the bottom
 */
export function RibbonGroup({ children, label }: RibbonGroupProps) {
	return (
		<section className="ribbon-group" aria-label={label}>
			<div className="ribbon-group__body">{children}</div>
			<div className="ribbon-group__label">{label}</div>
		</section>
	)
}
