import { useLayoutEffect, useRef, useState } from "react"
import { Icon } from "components/Icon"
import { SettingsSelect } from "components/SettingsSelect"
import { Dialog } from "./Dialog"
import {
	parseLanguage,
	parseTheme,
	parseUiStyle,
	writeSettings,
} from "common/settings"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { currentLanguage, setLanguage } from "locales/i18n"
import { translate as t } from "locales/translate"
import { closeDialog, setTheme, setUiStyle } from "store/slices/uiSlice"
import type { SettingsSelectOption } from "types/components.types"

const SETTINGS_LANGUAGE_OPTIONS: SettingsSelectOption[] = [
	{
		value: "en",
		labelKey: "filemenu.language.en",
		image: "/flags/us.svg",
	},
	{
		value: "vi",
		labelKey: "filemenu.language.vi",
		image: "/flags/vn.svg",
	},
]

const SETTINGS_THEME_OPTIONS: SettingsSelectOption[] = [
	{ value: "light", labelKey: "shell.theme.light", icon: "sun" },
	{ value: "dark", labelKey: "shell.theme.dark", icon: "moon" },
	{ value: "system", labelKey: "shell.theme.system", icon: "desktop" },
]

const SETTINGS_UI_STYLE_OPTIONS: SettingsSelectOption[] = [
	{
		value: "windows-10",
		labelKey: "dialog.settings.ui-style-win-10",
		image: "/windows/windows-10.svg",
	},
	{
		value: "windows-11",
		labelKey: "dialog.settings.ui-style-win-11",
		image: "/windows/windows-11.svg",
	},
]

export function SettingsDialog() {
	const dispatch = useAppDispatch()
	const theme = useAppSelector(state => state.ui.theme)
	const uiStyle = useAppSelector(state => state.ui.uiStyle)
	const [switching, setSwitching] = useState(false)
	const [failed, setFailed] = useState(false)
	const pending = useRef(false)
	const changeUiStyle = async (value: string) => {
		const next = parseUiStyle(value)
		if (next === uiStyle || pending.current) return
		pending.current = true
		setSwitching(true)
		setFailed(false)
		try {
			if (next === "windows-11") {
				await Promise.all([
					import("components/TitleBarWindows11"),
					import("components/RibbonWindows11"),
					import("components/FileMenuWindows11"),
				])
			}
			if (!writeSettings({ uiStyle: next })) {
				setFailed(true)
				return
			}
			dispatch(setUiStyle(next))
		} catch {
			setFailed(true)
		} finally {
			pending.current = false
			setSwitching(false)
		}
	}
	useLayoutEffect(() => {
		if (failed && !switching) {
			document.getElementById("settings-ui-style")?.focus()
		}
	}, [failed, switching])
	const changeLanguage = (value: string) => setLanguage(parseLanguage(value))
	const changeTheme = (value: string) => {
		const next = parseTheme(value)
		dispatch(setTheme(next))
	}
	return (
		<Dialog
			title={t("shell.menu.settings")}
			footer={
				<button
					className="dialog__btn dialog__btn--primary"
					type="button"
					onClick={() => dispatch(closeDialog())}
				>
					{t("dialog.common.close")}
				</button>
			}
		>
			<div className="settings">
				<h1 className="settings__heading">{t("shell.menu.settings")}</h1>
				<section
					className="settings__card"
					aria-labelledby="settings-language-label"
				>
					<Icon name="text" size={20} />
					<div className="settings__description">
						<label id="settings-language-label" htmlFor="settings-language">
							{t("filemenu.language.label")}
						</label>
						<p id="settings-language-hint">
							{t("dialog.settings.language-hint")}
						</p>
					</div>
					<SettingsSelect
						id="settings-language"
						value={currentLanguage()}
						options={SETTINGS_LANGUAGE_OPTIONS}
						onChange={changeLanguage}
					/>
				</section>
				<section
					className="settings__card"
					aria-labelledby="settings-theme-label"
				>
					<Icon name="fill" size={20} />
					<div className="settings__description">
						<label id="settings-theme-label" htmlFor="settings-theme">
							{t("shell.theme.label")}
						</label>
						<p id="settings-theme-hint">{t("dialog.settings.theme-hint")}</p>
					</div>
					<SettingsSelect
						id="settings-theme"
						value={theme}
						options={SETTINGS_THEME_OPTIONS}
						onChange={changeTheme}
					/>
				</section>
				<section
					className="settings__card"
					aria-labelledby="settings-ui-style-label"
				>
					<Icon name="settings" size={20} />
					<div className="settings__description">
						<label id="settings-ui-style-label" htmlFor="settings-ui-style">
							{t("dialog.settings.ui-style-label")}
						</label>
						<p id="settings-ui-style-hint">
							{t("dialog.settings.ui-style-hint")}
						</p>
						{failed && (
							<p role="alert">{t("dialog.settings.ui-style-error")}</p>
						)}
					</div>
					<SettingsSelect
						id="settings-ui-style"
						value={uiStyle}
						options={SETTINGS_UI_STYLE_OPTIONS}
						onChange={changeUiStyle}
						disabled={switching}
					/>
				</section>
			</div>
		</Dialog>
	)
}
