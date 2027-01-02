import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`toolbar visibility - ${language} - ${theme}`, async ({ page }) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", theme }),
				)
			}, theme)
			await openApp(page, language)
			const content = page.locator(".ribbon__content")
			const chevron = page.locator('[data-shell-menu="toolbar-options"]')
			const show = page.locator("[data-show-toolbar]")
			const autoLabel =
				language === "en"
					? "Automatically hide toolbar"
					: "Tự động ẩn thanh công cụ"
			const alwaysLabel =
				language === "en" ? "Always show toolbar" : "Luôn hiện thanh công cụ"
			const showLabel = language === "en" ? "Show toolbar" : "Hiện công cụ"
			const hideLabel = language === "en" ? "Hide toolbar" : "Ẩn công cụ"
			await expect(chevron).toBeVisible()
			await expect(show).toHaveCount(0)
			const strip = await content.boundingBox()
			const button = await chevron.boundingBox()
			expect(
				Math.abs(button!.x + button!.width - strip!.x - strip!.width),
			).toBeLessThan(12)
			expect(
				Math.abs(button!.y + button!.height - strip!.y - strip!.height),
			).toBeLessThan(12)
			await chevron.click()
			await page.screenshot({
				path: `/tmp/paint-toolbar-menu-${language}-${theme}.png`,
			})
			await expect(
				page.getByRole("menuitemcheckbox", { name: alwaysLabel, exact: true }),
			).toBeChecked()
			await page
				.getByRole("menuitemcheckbox", { name: autoLabel, exact: true })
				.click()
			await expect(content).toHaveCount(0)
			await expect(page.getByRole("menu")).toHaveCount(0)
			await expect(show).toHaveAccessibleName(showLabel)
			await expect(show.locator("i")).toHaveClass(/fa-eye$/)
			await show.click()
			await expect(content).toBeVisible()
			await expect(page.getByRole("menu")).toHaveCount(0)
			await page.screenshot({
				path: `/tmp/paint-toolbar-peek-${language}-${theme}.png`,
			})
			await expect(show).toHaveAccessibleName(hideLabel)
			await expect(show.locator("i")).toHaveClass(/fa-eye-slash/)
			await show.click()
			await expect(content).toHaveCount(0)
			await show.click()
			await page
				.locator(".canvas__viewport")
				.click({ position: { x: 4, y: 200 } })
			await expect(content).toHaveCount(0)
			await show.click()
			await chevron.focus()
			await chevron.press("ArrowDown")
			await expect(
				page.getByRole("menuitemcheckbox", { name: autoLabel, exact: true }),
			).toBeChecked()
			await page.keyboard.press("Escape")
			await expect(chevron).toBeFocused()
			await expect(content).toBeVisible()
			await chevron.click()
			await page
				.getByRole("menuitemcheckbox", { name: alwaysLabel, exact: true })
				.click()
			await expect(content).toBeVisible()
			await expect(show).toHaveCount(0)
		})
	}
}
