import type { ChangeEvent } from "react"
import classnames from "classnames"
import { BRUSH_SIZES } from "common/constant"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { setOpacity, setSize } from "store/slices/toolSlice"
import type { ChildrenProps } from "types/components.types"
import "./Workspace.scss"

export function Workspace({ children }: ChildrenProps) {
	const dispatch = useAppDispatch()
	const windows11 = useAppSelector(s => s.ui.uiStyle) === "windows-11"
	const { active, opacity, size } = useAppSelector(s => s.tool)
	const sizeVisible =
		active === "pencil" || active === "brush" || active === "eraser"

	const changeSize = (e: ChangeEvent<HTMLInputElement>) => {
		const next = BRUSH_SIZES[Number(e.target.value)]
		dispatch(setSize(next))
	}

	const changeOpacity = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(setOpacity(Number(e.target.value)))
	}

	const workspace = classnames("workspace", {
		"workspace--classic": !windows11,
	})

	return (
		<div className={workspace}>
			{windows11 && sizeVisible && (
				<aside className="workspace__sizes" aria-label={t("shell.size.label")}>
					<label htmlFor="stroke-size">{t("shell.size.label")}</label>
					<output htmlFor="stroke-size">{size}</output>
					<input
						id="stroke-size"
						type="range"
						min={0}
						max={3}
						step={1}
						aria-valuetext={String(size)}
						value={BRUSH_SIZES.indexOf(size)}
						onChange={changeSize}
					/>
					{active !== "eraser" && (
						<div className="workspace__opacity">
							<label htmlFor="stroke-opacity">
								{t("shell.feature.opacity")}
							</label>
							<output htmlFor="stroke-opacity">{opacity}%</output>
							<input
								id="stroke-opacity"
								type="range"
								min={0}
								max={100}
								value={opacity}
								aria-valuetext={`${opacity}%`}
								onChange={changeOpacity}
							/>
						</div>
					)}
				</aside>
			)}
			{children}
		</div>
	)
}
