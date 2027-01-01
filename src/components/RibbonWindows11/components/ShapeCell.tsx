import classnames from "classnames"
import { SHAPE_LABEL_KEYS } from "common/constant"
import { ShapeIcon } from "components/ShapeIcon"
import { translate as t } from "locales/translate"
import type { ShapeKind } from "types/store.types"

interface ShapeCellProps {
	kind: ShapeKind
	selected: boolean
	disabled: boolean
	onPick: (kind: ShapeKind) => void
}

/**
 * one shape of the gallery, shown both in the ribbon strip and the panel
 */
export function ShapeCell({
	disabled,
	kind,
	selected,

	onPick,
}: ShapeCellProps) {
	const label = t(SHAPE_LABEL_KEYS[kind])
	const cls = classnames("shape-gallery__cell", {
		"shape-gallery__cell--selected": selected,
	})

	return (
		<button
			type="button"
			className={cls}
			role="radio"
			aria-checked={selected}
			title={label}
			aria-label={label}
			disabled={disabled}
			onClick={() => onPick(kind)}
		>
			<ShapeIcon kind={kind} size={18} />
		</button>
	)
}
