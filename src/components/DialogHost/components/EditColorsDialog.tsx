import { useTranslation } from "react-i18next"
import { NO_AUTOFILL } from "common/constant"
import { HUE_MAX, LEVEL_MAX } from "../constant"
import { Dialog } from "./Dialog"
import { parseLevel } from "../common"
import { rgbaToHex, winHslToRgba } from "engine/color"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useEditColorsForm, useFieldPick } from "../hooks"
import { addCustomColor, applyColor } from "store/slices/colorsSlice"
import { closeDialog } from "store/slices/uiSlice"

/**
 * the 48 fixed Basic colors from the classic Windows dialog
 */
const BASIC_COLORS = [
	"#ff8080",
	"#ffff80",
	"#80ff80",
	"#00ff80",
	"#80ffff",
	"#0080ff",
	"#ff80c0",
	"#ff0000",
	"#ffff00",
	"#80ff00",
	"#00ff40",
	"#00ffff",
	"#0080c0",
	"#8080c0",
	"#804040",
	"#ff8040",
	"#00ff00",
	"#008080",
	"#004080",
	"#8080ff",
	"#800040",
	"#ff0080",
	"#ff8000",
	"#008000",
	"#008040",
	"#0000ff",
	"#0000a0",
	"#800080",
	"#8000ff",
	"#804000",
	"#004000",
	"#004040",
	"#000080",
	"#000040",
	"#400040",
	"#400080",
	"#805000",
	"#402000",
	"#002000",
	"#002040",
	"#000000",
	"#202020",
	"#ffffff",
	"#c0c0c0",
	"#808080",
	"#404040",
	"#ff00ff",
	"#80ff80",
	"#00a0a0",
]

interface NumFieldProps {
	label: string
	value: number
	max: number
	onChange(value: number): void
}

export function EditColorsDialog() {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()
	const editing = useAppSelector(s => s.colors.editing)
	const current = useAppSelector(s => s.colors[editing])
	const form = useEditColorsForm(current)
	const { hex, hsl, rgb } = form

	const fieldProps = useFieldPick(form.pickTone)
	const barProps = useFieldPick((_across, down) => form.pickLevel(down))
	const pure = rgbaToHex(winHslToRgba({ h: hsl.h, s: hsl.s, l: LEVEL_MAX / 2 }))

	function handleConfirm() {
		dispatch(applyColor(hex))
		dispatch(closeDialog())
	}

	return (
		<Dialog
			title={t("dialog.edit-colors.title")}
			width={572}
			footer={
				<>
					<button
						type="button"
						className="dialog__btn dialog__btn--add-custom"
						onClick={() => dispatch(addCustomColor(hex))}
					>
						{t("dialog.edit-colors.add-custom")}
					</button>
					<button
						type="button"
						className="dialog__btn dialog__btn--primary"
						onClick={handleConfirm}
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
			<div className="dialog__edit-colors">
				<div>
					<div className="dialog__edit-colors-caption">
						{t("dialog.edit-colors.basic")}
					</div>
					<div className="dialog__basic-grid">
						{BASIC_COLORS.map((color, i) => (
							<button
								key={`${color}-${i}`}
								type="button"
								className="dialog__basic-swatch"
								style={{ background: color }}
								title={color}
								aria-label={color}
								onClick={() => form.pick(color)}
							/>
						))}
					</div>
				</div>

				<div>
					<div className="dialog__hsl">
						<div className="dialog__hue-field" {...fieldProps}>
							<span
								className="dialog__hue-marker"
								style={{
									left: `${(hsl.h / HUE_MAX) * 100}%`,
									top: `${(1 - hsl.s / LEVEL_MAX) * 100}%`,
								}}
							/>
						</div>
						<div
							className="dialog__lum-bar"
							style={{
								background: `linear-gradient(to top, #000, ${pure}, #fff)`,
							}}
							{...barProps}
						>
							<span
								className="dialog__lum-marker"
								style={{ top: `${(1 - hsl.l / LEVEL_MAX) * 100}%` }}
							/>
						</div>
					</div>

					<div className="dialog__color-fields">
						<div>
							<div className="dialog__edit-colors-caption">
								{t("dialog.edit-colors.color-solid")}
							</div>
							<div className="dialog__preview" style={{ background: hex }} />
						</div>
						<div>
							<NumField
								label={t("dialog.edit-colors.hue")}
								value={hsl.h}
								max={HUE_MAX - 1}
								onChange={h => form.setHsl({ h })}
							/>
							<NumField
								label={t("dialog.edit-colors.sat")}
								value={hsl.s}
								max={LEVEL_MAX}
								onChange={s => form.setHsl({ s })}
							/>
							<NumField
								label={t("dialog.edit-colors.lum")}
								value={hsl.l}
								max={LEVEL_MAX}
								onChange={l => form.setHsl({ l })}
							/>
						</div>
						<div>
							<NumField
								label={t("dialog.edit-colors.red")}
								value={rgb.r}
								max={255}
								onChange={r => form.setRgb({ r })}
							/>
							<NumField
								label={t("dialog.edit-colors.green")}
								value={rgb.g}
								max={255}
								onChange={g => form.setRgb({ g })}
							/>
							<NumField
								label={t("dialog.edit-colors.blue")}
								value={rgb.b}
								max={255}
								onChange={b => form.setRgb({ b })}
							/>
						</div>
					</div>
				</div>
			</div>
		</Dialog>
	)
}

function NumField({
	label,
	max,
	value,

	onChange,
}: NumFieldProps) {
	return (
		<div className="dialog__num-field">
			<span className="dialog__num-field-label">{label}</span>
			<input
				className="dialog__num dialog__num--narrow"
				type="number"
				min={0}
				max={max}
				{...NO_AUTOFILL}
				value={value}
				onChange={e => onChange(parseLevel(e.target.value, value))}
			/>
		</div>
	)
}
