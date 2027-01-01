import type { SettingsSelectOption } from "types/components.types"

export interface SettingsSelectProps {
	id: string
	value: string
	options: SettingsSelectOption[]
	disabled?: boolean
	onChange: (value: string) => void
}
