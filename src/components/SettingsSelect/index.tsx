import classnames from "classnames"
import { Icon } from "components/Icon"
import { OptionIcon } from "./components"
import { useSettingsSelect } from "./hooks"
import { translate as t } from "locales/translate"
import type { SettingsSelectProps } from "./types"
import "./SettingsSelect.scss"

export function SettingsSelect(props: SettingsSelectProps) {
	const {
		disabled,
		id,
		options,
		value,
	} = props
	const {
		active,
		buttonRef,
		listRef,
		open,
		placement,
		rootRef,
		selected,

		choose,
		keyboard,
		setActive,
		toggle,
	} = useSettingsSelect(props)
	const option = options[selected]
	const listId = `${id}-listbox`
	return (
		<div
			className="settings-select settings__select"
			ref={rootRef}
			onKeyDownCapture={keyboard}
		>
			<button
				ref={buttonRef}
				id={id}
				className="settings-select__button"
				type="button"
				role="combobox"
				value={value}
				disabled={disabled}
				aria-labelledby={`${id}-label`}
				aria-describedby={`${id}-hint`}
				aria-expanded={open}
				aria-haspopup="listbox"
				aria-controls={open ? listId : undefined}
				aria-activedescendant={open ? `${id}-option-${active}` : undefined}
				onClick={toggle}
			>
				<OptionIcon option={option} />
				<span className="settings-select__value">{t(option.labelKey)}</span>
				<Icon
					name="caretDown"
					size={10}
					className="settings-select__caret settings__caret"
				/>
			</button>
			{open && (
				<ul
					ref={listRef}
					id={listId}
					role="listbox"
					aria-labelledby={`${id}-label`}
					className={classnames("settings-select__list", {
						"settings-select__list--above": placement.above,
					})}
					style={{ maxHeight: placement.maxHeight }}
				>
					{options.map((item, index) => (
						<li
							key={item.value}
							id={`${id}-option-${index}`}
							role="option"
							aria-selected={value === item.value}
							data-value={item.value}
							className={classnames("settings-select__option", {
								"settings-select__option--active": active === index,
							})}
							onPointerMove={() => setActive(index)}
							onPointerDown={event => event.preventDefault()}
							onClick={() => choose(item.value)}
						>
							<OptionIcon option={item} />
							<span className="settings-select__value">{t(item.labelKey)}</span>
							<span className="settings-select__check" aria-hidden>
								{value === item.value && <Icon name="check" size={10} />}
							</span>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
