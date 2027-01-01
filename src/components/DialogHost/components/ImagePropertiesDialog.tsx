import { NO_AUTOFILL } from "common/constant"
import { UNIT_STEP } from "../constant"
import { Dialog } from "./Dialog"
import { stampLabel, stampTooltip } from "common/format"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useImagePropertiesForm } from "../hooks"
import { currentLanguage } from "locales/i18n"
import { translate as t } from "locales/translate"
import { closeDialog } from "store/slices/uiSlice"
import type { ColorMode, SizeUnit } from "../types"

interface UnitOption {
	id: SizeUnit
	labelKey: string
}

interface ColorModeOption {
	id: ColorMode
	labelKey: string
}

/**
 * the units Image Properties offers, in the order Paint lists them
 */
const UNIT_OPTIONS: UnitOption[] = [
	{ id: "inches", labelKey: "dialog.image-properties.inches" },
	{ id: "centimeters", labelKey: "dialog.image-properties.centimeters" },
	{ id: "pixels", labelKey: "dialog.image-properties.pixels" },
]

const COLOR_MODE_OPTIONS: ColorModeOption[] = [
	{
		id: "black-and-white",
		labelKey: "dialog.image-properties.black-and-white",
	},
	{ id: "color", labelKey: "dialog.image-properties.color" },
]

/**
 * image properties dialog (Ctrl+E)
 */
export function ImagePropertiesDialog() {
	const language = currentLanguage()
	const dispatch = useAppDispatch()
	const width = useAppSelector(s => s.doc.width)
	const height = useAppSelector(s => s.doc.height)
	const dpi = useAppSelector(s => s.doc.dpi)
	const savedAt = useAppSelector(s => s.doc.savedAt)
	const monochrome = useAppSelector(s => s.doc.monochrome)
	const size = { width, height }
	const form = useImagePropertiesForm(size, dpi, monochrome)
	const sizeKB = Math.round((width * height * 3) / 1024)
	const saved = savedAt
		? stampLabel(savedAt, language)
		: t("dialog.image-properties.not-available")
	const savedTime = savedAt ? stampTooltip(savedAt, language) : null

	return (
		<Dialog
			title={t("dialog.image-properties.title")}
			width={332}
			footer={
				<>
					<button
						type="button"
						className="dialog__btn dialog__btn--primary"
						onClick={form.apply}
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
				<div className="dialog__group">
					<div className="dialog__group-title">
						{t("dialog.image-properties.file-attributes")}
					</div>
					<div className="dialog__kv">
						<span>{t("dialog.image-properties.last-saved")}</span>
						<span title={savedTime ?? undefined}>{saved}</span>
						<span>{t("dialog.image-properties.size-on-disk")}</span>
						<span>
							{t("dialog.image-properties.size-estimate", { 0: sizeKB })}
						</span>
						<span>{t("dialog.image-properties.resolution")}</span>
						<span>{t("dialog.image-properties.dpi", { 0: dpi })}</span>
					</div>
				</div>

				<div className="dialog__group">
					<div className="dialog__group-title">
						{t("dialog.image-properties.units")}
					</div>
					<div className="dialog__row dialog__row--flush">
						{UNIT_OPTIONS.map(option => (
							<label key={option.id}>
								<input
									type="radio"
									name="units"
									checked={form.unit === option.id}
									onChange={() => form.setUnit(option.id)}
								/>{" "}
								{t(option.labelKey)}
							</label>
						))}
					</div>
				</div>

				<div className="dialog__group">
					<div className="dialog__group-title">
						{t("dialog.image-properties.colors")}
					</div>
					<div className="dialog__row dialog__row--flush">
						{COLOR_MODE_OPTIONS.map(option => (
							<label key={option.id}>
								<input
									type="radio"
									name="colors"
									checked={form.colors === option.id}
									onChange={() => form.setColors(option.id)}
								/>{" "}
								{t(option.labelKey)}
							</label>
						))}
					</div>
				</div>

				<div className="dialog__row dialog__row--flush">
					<span className="dialog__label">
						{t("dialog.image-properties.width")}
					</span>
					<input
						className="dialog__num"
						{...NO_AUTOFILL}
						type="number"
						min={UNIT_STEP[form.unit]}
						step={UNIT_STEP[form.unit]}
						value={form.width}
						onChange={e => form.setWidth(Number(e.target.value))}
					/>
					<span className="dialog__label dialog__label--short">
						{t("dialog.image-properties.height")}
					</span>
					<input
						className="dialog__num"
						{...NO_AUTOFILL}
						type="number"
						min={UNIT_STEP[form.unit]}
						step={UNIT_STEP[form.unit]}
						value={form.height}
						onChange={e => form.setHeight(Number(e.target.value))}
					/>
				</div>
			</div>
		</Dialog>
	)
}
