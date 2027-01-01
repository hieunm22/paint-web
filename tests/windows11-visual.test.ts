import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`Win11 matches its source branch - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 1280, height: 800 })
			await page.addInitScript(
				({ language, theme }) => {
					localStorage.setItem(
						"paint-web",
						JSON.stringify({ language, theme, uiStyle: "windows-11" }),
					)
				},
				{ language, theme },
			)
			await openApp(page, language)
			await expect(page.locator(".status-bar__cell").nth(3)).toContainText("KB")
			await expect(page).toHaveScreenshot(
				`windows11-home-${language}-${theme}.png`,
			)
			await page.locator(".ribbon__tab--file").click()
			await expect(page).toHaveScreenshot(
				`windows11-file-${language}-${theme}.png`,
			)
		})
	}
}
