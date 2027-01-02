import { PRINT_MENU_ROWS, QUICK_SAVE_FORMATS } from "common/constant"
import { MenuItem } from "components/Menu/components"
import { shortcutText } from "locales/common"
import { useAppDispatch } from "store/hooks"
import { translate as t } from "locales/translate"
import { openDialog } from "store/slices/uiSlice"
import type { EmptyVoid } from "types/common.types"
import type { PrintMenuRow } from "types/components.types"
import type { ImageFormat } from "types/store.types"

interface SaveAsChoicesProps {
	onPick: (format: ImageFormat) => void
	onOther: EmptyVoid
}

interface PrintChoicesProps {
	onPrint: EmptyVoid
}

export function PrintChoices({ onPrint }: PrintChoicesProps) {
	const dispatch = useAppDispatch()

	function handlePick(row: PrintMenuRow) {
		if (row.dialog) dispatch(openDialog(row.dialog))
		else onPrint()
	}

	return (
		<>
			{PRINT_MENU_ROWS.map(row => (
				<MenuItem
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
	<div className="file-menu__formats">
		{QUICK_SAVE_FORMATS.map(format => (
			<MenuItem
				key={format}
				label={t("shell.file.image-format", { 0: format.toUpperCase() })}
				onClick={() => onPick(format)}
			/>
		))}
		<MenuItem label={t("filemenu.save-as.other")} onClick={onOther} />
	</div>
)
