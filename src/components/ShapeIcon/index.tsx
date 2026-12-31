import { ShapePath } from "./components"
import type { ShapeKind } from "types/store.types"

interface ShapeIconProps {
	kind: ShapeKind
	size?: number
}

export function ShapeIcon({ kind, size = 24 }: ShapeIconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.4"
			strokeLinejoin="round"
			strokeLinecap="round"
			aria-hidden
		>
			<ShapePath kind={kind} />
		</svg>
	)
}
