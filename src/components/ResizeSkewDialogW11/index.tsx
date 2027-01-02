import { NO_AUTOFILL } from "common/constant"
import { Dialog } from "components/DialogHost/components/Dialog"
import { Icon } from "components/Icon"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useResizeSkewForm } from "components/DialogHost/hooks"
import { translate as t } from "locales/translate"
import { closeDialog } from "store/slices/uiSlice"
import "./ResizeSkewDialog.scss"

export function ResizeSkewDialog() {
	const dispatch = useAppDispatch()
	const width = useAppSelector(s => s.doc.width)
	const height = useAppSelector(s => s.doc.height)
	const bounds = useAppSelector(s => s.selection.bounds)
	const form = useResizeSkewForm({
		width: bounds?.w ?? width,
		height: bounds?.h ?? height,
	})
	const percent = form.unit === "percent"

	return (
		<Dialog
			title={t("dialog.resize-skew.title")}
			className="resize-skew"
			width={400}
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
			<div className="resize-skew__body">
				<fieldset className="resize-skew__section">
					<legend>{t("dialog.resize-skew.resize")}</legend>
					<div className="resize-skew__units">
						<label>
							<input
								type="radio"
								name="resize-unit"
								checked={percent}
								onChange={() => form.setUnit("percent")}
							/>
							{t("dialog.resize-skew.percentage")}
						</label>
						<label>
							<input
								type="radio"
								name="resize-unit"
								checked={!percent}
								onChange={() => form.setUnit("pixels")}
							/>
							{t("dialog.resize-skew.pixels")}
						</label>
					</div>
					<div className="resize-skew__dimensions">
						<label className="resize-skew__field">
							{t("dialog.resize-skew.horizontal")}
							<input
								{...NO_AUTOFILL}
								type="number"
								min={1}
								value={form.horizontal}
								onChange={e => form.setHorizontal(Number(e.target.value))}
							/>
						</label>
						<button
							type="button"
							className="resize-skew__ratio"
							aria-label={t("dialog.resize-skew.maintain-ratio")}
							title={t("dialog.resize-skew.maintain-ratio")}
							aria-pressed={form.ratio}
							onClick={() => form.setRatio(!form.ratio)}
						>
							<Icon name="aspectRatio" size={16} />
						</button>
						<label className="resize-skew__field">
							{t("dialog.resize-skew.vertical")}
							<input
								{...NO_AUTOFILL}
								type="number"
								min={1}
								value={form.vertical}
								onChange={e => form.setVertical(Number(e.target.value))}
							/>
						</label>
					</div>
				</fieldset>
				<fieldset className="resize-skew__section">
					<legend>{t("dialog.resize-skew.skew")}</legend>
					<div className="resize-skew__angles">
						<label className="resize-skew__field">
							{t("dialog.resize-skew.horizontal")}
							<span className="resize-skew__angle">
								<input
									{...NO_AUTOFILL}
									type="number"
									min={-89}
									max={89}
									value={form.skewH}
									onChange={e => form.setSkewH(Number(e.target.value))}
								/>
								<span aria-hidden="true">°</span>
							</span>
						</label>
						<label className="resize-skew__field">
							{t("dialog.resize-skew.vertical")}
							<span className="resize-skew__angle">
								<input
									{...NO_AUTOFILL}
									type="number"
									min={-89}
									max={89}
									value={form.skewV}
									onChange={e => form.setSkewV(Number(e.target.value))}
								/>
								<span aria-hidden="true">°</span>
							</span>
						</label>
					</div>
				</fieldset>
			</div>
		</Dialog>
	)
}
