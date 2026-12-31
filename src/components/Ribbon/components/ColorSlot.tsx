import classnames from "classnames"
import type { EmptyVoid } from "types/common.types"

interface ColorSlotProps {
	label: string
	hex: string
	editing: boolean
	keyTip: string
	onClick: EmptyVoid
}

/**
 * Color 1 and Color 2 slot; the one being edited gets a thick blue border
 */
export function ColorSlot({
	editing,
	hex,
	keyTip,
	label,

	onClick,
}: ColorSlotProps) {
	const cls = classnames("colors__slot", {
		"colors__slot--editing": editing,
	})

	return (
		<button
			type="button"
			className={cls}
			aria-pressed={editing}
			data-keytip={keyTip}
			onClick={onClick}
		>
			<span className="colors__slot-swatch" style={{ background: hex }} />
			<span className="colors__slot-label">{label}</span>
		</button>
	)
}
