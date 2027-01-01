import type { ReactNode } from "react"
import { ZOOM_STEPS } from "common/constant"
import { Icon } from "components/Icon"
import { formatZoomPercent } from "./common"
import { useAppSelector } from "store/hooks"
import { translate as t } from "locales/translate"
import type { EmptyVoid } from "types/common.types"
import type { IconName } from "types/components.types"

interface StatusCellProps {
	icon: IconName
	children: ReactNode
}

interface ZoomControlProps {
	zoom: number
	stepIndex: number
	maxIndex: number
	onStep: (index: number) => void
	onZoomIn: EmptyVoid
	onZoomOut: EmptyVoid
	onFit: EmptyVoid
}

export const StatusCell = ({ children, icon }: StatusCellProps) => (
	<span className="status-bar__cell">
		<span className="status-bar__cell-icon">
			<Icon name={icon} size={12} />
		</span>
		{children}
	</span>
)

export function ZoomControl({
	maxIndex,
	stepIndex,
	zoom,

	onFit,
	onStep,
	onZoomIn,
	onZoomOut,
}: ZoomControlProps) {
	const windows11 = useAppSelector(s => s.ui.uiStyle) === "windows-11"

	return (
		<div className="status-bar__zoom">
			<button
				className="status-bar__zoom-btn"
				type="button"
				aria-label={t("shell.zoom.fit")}
				title={t("shell.zoom.fit")}
				onClick={onFit}
			>
				<Icon name="fullScreen" size={13} />
			</button>
			<select
				className="status-bar__zoom-label"
				aria-label={t("shell.zoom.presets")}
				value={ZOOM_STEPS.includes(zoom) ? stepIndex : -1}
				onChange={e => onStep(Number(e.target.value))}
			>
				{ZOOM_STEPS.map((value, i) => (
					<option key={value} value={i}>
						{formatZoomPercent(value)}
					</option>
				))}
				{!ZOOM_STEPS.includes(zoom) && (
					<option value={-1} disabled>
						{formatZoomPercent(zoom)}
					</option>
				)}
				{windows11 && <option disabled>{t("shell.zoom.custom")}</option>}
			</select>
			<button
				type="button"
				className="status-bar__zoom-btn"
				title={t("statusbar.zoom.out")}
				onClick={onZoomOut}
			>
				<Icon name="minus" size={9} />
			</button>
			<input
				className="status-bar__slider"
				type="range"
				min={0}
				max={maxIndex}
				step={1}
				value={stepIndex}
				aria-label={t("statusbar.zoom.label")}
				onChange={e => onStep(Number(e.target.value))}
			/>
			<button
				type="button"
				className="status-bar__zoom-btn"
				title={t("statusbar.zoom.in")}
				onClick={onZoomIn}
			>
				<Icon name="plus" size={9} />
			</button>
		</div>
	)
}
