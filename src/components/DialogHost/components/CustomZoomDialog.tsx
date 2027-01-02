import { useState } from "react"
import { NO_AUTOFILL, ZOOM_STEPS } from "common/constant"
import { Dialog } from "./Dialog"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import { closeDialog } from "store/slices/uiSlice"
import { setZoom } from "store/slices/viewSlice"

export function CustomZoomDialog() {
	const dispatch = useAppDispatch()
	const zoom = useAppSelector(s => s.view.zoom)
	const initialPercent = Math.round(zoom * 10000) / 100
	const [value, setValue] = useState(String(initialPercent))
	const minimum = ZOOM_STEPS[0] * 100
	const maximum = ZOOM_STEPS[ZOOM_STEPS.length - 1] * 100
	const percent = Number(value)
	const valid =
		value.trim() !== "" &&
		Number.isFinite(percent) &&
		percent >= minimum &&
		percent <= maximum
	const apply = () => {
		if (!valid) return
		dispatch(setZoom(percent / 100))
		dispatch(closeDialog())
	}

	return (
		<Dialog
			title={t("shell.zoom.custom")}
			width={340}
			footer={
				<>
					<button
						type="button"
						className="dialog__btn dialog__btn--primary"
						disabled={!valid}
						onClick={apply}
					>
						{t("dialog.common.ok")}
					</button>
					<button
						type="button"
						className="dialog__btn"
						onClick={() => dispatch(closeDialog())}
					>
						{t("dialog.common.cancel")}
					</button>
				</>
			}
		>
			<div className="dialog__body">
				<label className="dialog__row dialog__row--flush">
					<span className="dialog__label">{t("shell.zoom.presets")}</span>
					<input
						{...NO_AUTOFILL}
						className="dialog__num"
						type="number"
						min={minimum}
						max={maximum}
						step="any"
						value={value}
						aria-invalid={!valid}
						aria-describedby="custom-zoom-range"
						onFocus={event => event.target.select()}
						onChange={event => setValue(event.target.value)}
					/>
				</label>
				<p className="dialog__hint dialog__hint--flush" id="custom-zoom-range">
					{t("shell.zoom.range", { 0: minimum, 1: maximum })}
				</p>
			</div>
		</Dialog>
	)
}
