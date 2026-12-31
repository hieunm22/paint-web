import type { ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import { MAX_MARGIN, MAX_PRINT_SCALE, NO_AUTOFILL } from "common/constant"
import { Dialog } from "./Dialog"
import { useAppDispatch, useAppSelector } from "store/hooks"
import {
	setCentering,
	setFit,
	setMargin,
	setOrientation,
	setPaper,
	setScale,
} from "store/slices/printSlice"
import { closeDialog } from "store/slices/uiSlice"
import type { PageOrientation, PaperSize, PrintMargins } from "types/store.types"

/**
 * one paper Page setup offers
 */
interface PaperOption {
	id: PaperSize
	labelKey: string
}

interface OrientationOption {
	id: PageOrientation
	labelKey: string
}

/**
 * one of the four margin fields
 */
interface MarginField {
	edge: keyof PrintMargins
	labelKey: string
}

/**
 * the papers Page setup offers, in the order it lists them
 */
const PAPER_OPTIONS: PaperOption[] = [
	{ id: "a4", labelKey: "dialog.page-setup.a4" },
	{ id: "letter", labelKey: "dialog.page-setup.letter" },
]

const ORIENTATION_OPTIONS: OrientationOption[] = [
	{ id: "portrait", labelKey: "dialog.page-setup.portrait" },
	{ id: "landscape", labelKey: "dialog.page-setup.landscape" },
]

/**
 * the four margin fields, left and right first as the dialog reads
 */
const MARGIN_FIELDS: MarginField[] = [
	{ edge: "left", labelKey: "dialog.page-setup.left" },
	{ edge: "right", labelKey: "dialog.page-setup.right" },
	{ edge: "top", labelKey: "dialog.page-setup.top" },
	{ edge: "bottom", labelKey: "dialog.page-setup.bottom" },
]

export function PageSetupDialog() {
	const { t } = useTranslation()
	const dispatch = useAppDispatch()
	const setup = useAppSelector(s => s.print)

	const handleClose = () => {
		dispatch(closeDialog())
	}

	const handlePaperChange = (e: ChangeEvent<HTMLSelectElement>) => {
		const paper = e.target.value as PaperSize
		dispatch(setPaper(paper))
	}

	const handleOrientationChange = (e: ChangeEvent<HTMLInputElement>) => {
		const orientation = e.target.value as PageOrientation
		dispatch(setOrientation(orientation))
	}

	const handleMarginChange = (e: ChangeEvent<HTMLInputElement>) => {
		const edge = e.target.name as keyof PrintMargins
		const value = Number(e.target.value)
		dispatch(setMargin({ edge, value }))
	}

	const handleCenteringChange = (e: ChangeEvent<HTMLInputElement>) => {
		const axis = e.target.name as "centerH" | "centerV"
		dispatch(setCentering({ axis, on: e.target.checked }))
	}

	const handleFitChange = (e: ChangeEvent<HTMLInputElement>) => {
		const fit = e.target.value === "fit"
		dispatch(setFit(fit))
	}

	const handleScaleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const scale = Number(e.target.value)
		dispatch(setScale(scale))
	}

	return (
		<Dialog
			title={t("dialog.page-setup.title")}
			width={332}
			footer={
				<button
					type="button"
					className="dialog__btn dialog__btn--primary"
					onClick={handleClose}
				>
					{t("dialog.common.ok")}
				</button>
			}
		>
			<div className="dialog__body">
				<div className="dialog__section">
					<div className="dialog__section-title">
						{t("dialog.page-setup.paper")}
					</div>
					<div className="dialog__row">
						<span className="dialog__label">{t("dialog.page-setup.size")}</span>
						<select
							className="dialog__select"
							value={setup.paper}
							onChange={handlePaperChange}
						>
							{PAPER_OPTIONS.map(paper => (
								<option key={paper.id} value={paper.id}>
									{t(paper.labelKey)}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="dialog__section">
					<div className="dialog__section-title">
						{t("dialog.page-setup.orientation")}
					</div>
					<div className="dialog__row">
						{ORIENTATION_OPTIONS.map(option => (
							<label key={option.id}>
								<input
									type="radio"
									name="orientation"
									value={option.id}
									checked={setup.orientation === option.id}
									onChange={handleOrientationChange}
								/>{" "}
								{t(option.labelKey)}
							</label>
						))}
					</div>
				</div>

				<div className="dialog__section">
					<div className="dialog__section-title">
						{t("dialog.page-setup.margins")}
					</div>
					<div className="dialog__row dialog__row--flush">
						{MARGIN_FIELDS.map(field => (
							<label key={field.edge} className="dialog__num-field">
								<span className="dialog__num-field-label">
									{t(field.labelKey)}
								</span>
								<input
									className="dialog__num dialog__num--narrow"
									{...NO_AUTOFILL}
									type="number"
									name={field.edge}
									min={0}
									max={MAX_MARGIN}
									value={setup.margins[field.edge]}
									onChange={handleMarginChange}
								/>
							</label>
						))}
					</div>
				</div>

				<div className="dialog__section">
					<div className="dialog__section-title">
						{t("dialog.page-setup.centering")}
					</div>
					<div className="dialog__row">
						<label>
							<input
								type="checkbox"
								name="centerH"
								checked={setup.centerH}
								onChange={handleCenteringChange}
							/>{" "}
							{t("dialog.page-setup.horizontal")}
						</label>
						<label>
							<input
								type="checkbox"
								name="centerV"
								checked={setup.centerV}
								onChange={handleCenteringChange}
							/>{" "}
							{t("dialog.page-setup.vertical")}
						</label>
					</div>
				</div>

				<div className="dialog__section">
					<div className="dialog__section-title">
						{t("dialog.page-setup.scaling")}
					</div>
					<div className="dialog__row">
						<label>
							<input
								type="radio"
								name="scaling"
								value="fit"
								checked={setup.fit}
								onChange={handleFitChange}
							/>{" "}
							{t("dialog.page-setup.fit")}
						</label>
					</div>
					<div className="dialog__row">
						<label>
							<input
								type="radio"
								name="scaling"
								value="adjust"
								checked={!setup.fit}
								onChange={handleFitChange}
							/>{" "}
							{t("dialog.page-setup.adjust")}
						</label>
						<input
							className="dialog__num dialog__num--narrow"
							{...NO_AUTOFILL}
							type="number"
							min={1}
							max={MAX_PRINT_SCALE}
							disabled={setup.fit}
							value={setup.scale}
							onChange={handleScaleChange}
						/>
						<span className="dialog__label dialog__label--short">
							{t("dialog.page-setup.percent")}
						</span>
					</div>
					<div className="dialog__hint">{t("dialog.page-setup.hint")}</div>
				</div>
			</div>
		</Dialog>
	)
}
