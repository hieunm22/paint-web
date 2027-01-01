import {
	EXTENSIONS,
	PRINT_MENU_ROWS,
	QUICK_SAVE_FORMATS,
} from "common/constant"
import { Icon } from "components/Icon"
import { shortcutText } from "locales/common"
import { useAppDispatch } from "store/hooks"
import { translate as t } from "locales/translate"
import { openDialog } from "store/slices/uiSlice"
import type { EmptyVoid } from "types/common.types"
import type { IconName, PrintMenuRow } from "types/components.types"
import type { ImageFormat } from "types/store.types"

/**
 * one choice of an opened row, drawn in the panel beside the column
 */
interface ChoiceRowProps {
	icon: IconName
	label: string
	shortcut?: string
	onClick: EmptyVoid
}

interface SaveAsChoicesProps {
	onPick: (format: ImageFormat) => void
	onOther: EmptyVoid
}

interface PrintChoicesProps {
	onPrint: EmptyVoid
}

/**
 * one choice of an opened row, standing in the panel beside the column
 */
export const ChoiceRow = ({
	icon,
	label,
	shortcut,

	onClick,
}: ChoiceRowProps) => (
	<button type="button" className="file-menu__choice" onClick={onClick}>
		<span className="file-menu__choice-icon">
			<Icon name={icon} size={18} />
		</span>
		<span className="file-menu__choice-label">{label}</span>
		{shortcut && <span className="file-menu__choice-shortcut">{shortcut}</span>}
	</button>
)

export function PrintChoices({ onPrint }: PrintChoicesProps) {
	const dispatch = useAppDispatch()

	function handlePick(row: PrintMenuRow) {
		if (row.dialog) dispatch(openDialog(row.dialog))
		else onPrint()
	}

	return (
		<>
			{PRINT_MENU_ROWS.map(row => (
				<ChoiceRow
					key={row.labelKey}
					icon={row.icon}
					label={t(row.labelKey)}
					shortcut={row.shortcutKey && shortcutText(row.shortcutKey)}
					onClick={() => handlePick(row)}
				/>
			))}
		</>
	)
}

export const SaveAsChoices = ({ onOther, onPick }: SaveAsChoicesProps) => (
	<>
		{QUICK_SAVE_FORMATS.map(format => (
			<ChoiceRow
				key={format}
				icon="saveAs"
				label={t("filemenu.save-as.option", {
					0: format.toUpperCase(),
					1: EXTENSIONS[format],
				})}
				onClick={() => onPick(format)}
			/>
		))}
		<div className="file-menu__choice-sep" />
		<ChoiceRow
			icon="properties"
			label={t("filemenu.save-as.other")}
			onClick={onOther}
		/>
	</>
)
