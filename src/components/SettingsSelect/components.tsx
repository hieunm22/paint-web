import { Icon } from "components/Icon"
import type { SettingsSelectOption } from "types/components.types"

interface OptionIconProps {
	option: SettingsSelectOption
}

export const OptionIcon = ({ option }: OptionIconProps) => (
	<span className="settings-select__icon" aria-hidden>
		{option.image ? (
			<img src={option.image} alt="" width={16} height={16} />
		) : (
			option.icon && <Icon name={option.icon} size={14} />
		)}
	</span>
)
