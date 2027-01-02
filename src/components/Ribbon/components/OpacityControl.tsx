import {
	useEffect,
	useRef,
	type ChangeEvent,
	type KeyboardEvent,
} from "react"
import Menu from "components/Menu"
import { MenuAnchor } from "components/Menu/components"
import { LargeButton } from "components/RibbonButton/components"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { setOpacity } from "store/slices/toolSlice"
import { toggleMenu } from "store/slices/uiSlice"
import "./Opacity.scss"

export function OpacityControl() {
	const dispatch = useAppDispatch()
	const slider = useRef<HTMLInputElement>(null)
	const { active, opacity } = useAppSelector(s => s.tool)
	const open = useAppSelector(s => s.ui.openMenu) === "opacity"
	const color = useAppSelector(s => s.colors.color1)

	useEffect(() => {
		if (!open || active !== "pencil") return
		const frame = requestAnimationFrame(() => slider.current?.focus())
		return () => cancelAnimationFrame(frame)
	}, [active, open])

	function changeOpacity(event: ChangeEvent<HTMLInputElement>) {
		dispatch(setOpacity(Number(event.target.value)))
	}

	function handleSliderKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (event.key !== "Escape") event.stopPropagation()
	}

	if (active !== "pencil") return null

	return (
		<MenuAnchor className="opacity-control">
			<LargeButton
				label={t("shell.feature.opacity")}
				title={`${t("shell.feature.opacity")} ${opacity}%`}
				icon="opacity"
				caret
				selected={open}
				keyTip="OP"
				onClick={() => dispatch(toggleMenu("opacity"))}
			/>
			{open && (
				<Menu width={240} sticky>
					<div className="opacity-control__panel">
						<div className="opacity-control__heading">
							<label htmlFor="pencil-opacity">
								{t("shell.feature.opacity")}
							</label>
							<output htmlFor="pencil-opacity">{opacity}%</output>
						</div>
						<input
							id="pencil-opacity"
							type="range"
							min={0}
							max={100}
							value={opacity}
							aria-valuetext={`${opacity}%`}
							onChange={changeOpacity}
							onKeyDown={handleSliderKeyDown}
							ref={slider}
						/>
						<div className="opacity-control__bounds" aria-hidden="true">
							<span>0%</span>
							<span>100%</span>
						</div>
						<div className="opacity-control__preview" aria-hidden="true">
							<span
								style={{ backgroundColor: color, opacity: opacity / 100 }}
							/>
						</div>
					</div>
				</Menu>
			)}
		</MenuAnchor>
	)
}
