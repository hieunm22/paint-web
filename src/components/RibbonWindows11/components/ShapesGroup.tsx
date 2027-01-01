import { shapeHasInterior } from "components/Ribbon/common"
import type { KeyboardEvent } from "react"
import { SHAPE_ORDER } from "common/constant"
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
import { ShapeCell } from "./ShapeCell"
import { SizeGroup } from "./SizeGroup"
import { StrokeMenuButton } from "./StrokeMenuButton"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { setFill, setOutline, setShape } from "store/slices/toolSlice"
import { closeMenu, closeShellMenu, toggleMenu } from "store/slices/uiSlice"
import type { ShapeKind } from "types/store.types"
import "../Shapes.scss"

/**
 * the compact Shapes flyout shows all 23 shapes in three rows
 */
const SHAPE_GALLERY_COLS = 8

/**
 * Inline Paint gallery with Outline, Fill and Size arranged beside the shapes.
 */
export function ShapesGroup() {
	const dispatch = useAppDispatch()
	const {
		active,
		fill,
		outline,
		shape,
	} = useAppSelector(s => s.tool)
	const openMenu = useAppSelector(s => s.ui.openMenu)
	const ready = Boolean(IMPLEMENTED.shape)
	const drawing = ready && active === "shape"
	const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
		const steps: Record<string, number> = {
			ArrowLeft: -1,
			ArrowRight: 1,
			ArrowUp: -SHAPE_GALLERY_COLS,
			ArrowDown: SHAPE_GALLERY_COLS,
		}
		const step = steps[event.key]
		if (!step && event.key !== "Home" && event.key !== "End") return
		event.preventDefault()
		event.stopPropagation()
		const items = event.currentTarget.querySelectorAll<HTMLButtonElement>(
			"button:not(:disabled)",
		)
		const current = [...items].indexOf(
			document.activeElement as HTMLButtonElement,
		)
		let next = Math.max(0, Math.min(items.length - 1, current + step))
		if (event.key === "Home") next = 0
		if (event.key === "End") next = items.length - 1
		items[next]?.focus()
	}

	const pick = (kind: ShapeKind) => {
		dispatch(closeMenu())
		dispatch(setShape(kind))
		dispatch(closeShellMenu())
	}

	return (
		<section className="shapes-panel" aria-label={t("ribbon.shapes.label")}>
			<div className="shapes-panel__body">
				<div
					className="shape-gallery"
					role="radiogroup"
					aria-label={t("ribbon.shapes.label")}
					onKeyDown={keyboard}
				>
					{SHAPE_ORDER.map(kind => (
						<ShapeCell
							key={kind}
							kind={kind}
							selected={drawing && shape === kind}
							disabled={!ready}
							onPick={pick}
						/>
					))}
				</div>
				<div className="shapes-panel__options">
					<StrokeMenuButton
						menuId="outline"
						label={t("ribbon.shapes.outline")}
						value={outline}
						disabled={!ready}
						open={openMenu === "outline"}
						keyTip="O"
						onToggle={() => dispatch(toggleMenu("outline"))}
						onPick={style => dispatch(setOutline(style))}
					/>
					<StrokeMenuButton
						menuId="fill"
						label={t("ribbon.shapes.fill")}
						value={fill}
						disabled={!ready || !shapeHasInterior(shape)}
						open={openMenu === "fill"}
						keyTip="F"
						onToggle={() => dispatch(toggleMenu("fill"))}
						onPick={style => dispatch(setFill(style))}
					/>
				</div>
				<SizeGroup />
			</div>
			<div className="shapes-panel__label">{t("ribbon.shapes.label")}</div>
		</section>
	)
}
