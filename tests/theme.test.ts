import { expect, test } from "@playwright/test"
import { documentSnapshot, openApp, selectSetting } from "./common"

for (const language of ["en", "vi"]) {
	test(`theme changes immediately and survives reload - ${language}`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: "light" })
		await openApp(page, language)
		const before = await documentSnapshot(page)
		await page.locator(".title-bar__actions button").last().click()
		const theme = page.locator("#settings-theme")
		await expect(theme).toBeEnabled()
		await selectSetting(page, "settings-theme", "dark")
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		const spacing = await page
			.locator(".settings__select")
			.first()
			.evaluate(element => {
				const arrow = element.querySelector(".settings__caret")!
				return (
					element.getBoundingClientRect().right -
					arrow.getBoundingClientRect().right
				)
			})
		expect(spacing).toBeGreaterThanOrEqual(11)
		await page.keyboard.press("Escape")
		expect(await documentSnapshot(page)).toEqual(before)
		await expect(page.locator(".status-bar__cell").nth(3)).toContainText("KB")
		await page.reload()
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		await page.emulateMedia({ colorScheme: "light" })
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		await page.locator(".title-bar__actions button").last().click()
		await expect(theme).toHaveAttribute("value", "dark")
		await selectSetting(page, "settings-theme", "system")
		await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
		await page.emulateMedia({ colorScheme: "dark" })
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		await selectSetting(page, "settings-theme", "light")
		await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
		await page.emulateMedia({ colorScheme: "light" })
		await page.emulateMedia({ colorScheme: "dark" })
		await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
	})
}

for (const language of ["en", "vi"]) {
	test(`first visit follows the system and menus inherit dark colors - ${language}`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: "dark" })
		await openApp(page, language)
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		await page.locator(".ribbon__tab--file").click()
		await expect(page.locator(".file-menu")).toHaveCSS(
			"background-color",
			"rgb(43, 43, 43)",
		)
		await page.keyboard.press("Escape")
		await page
			.getByRole("button", {
				name: language === "en" ? "Outline" : "Viền",
				exact: true,
			})
			.click()
		await expect(page.locator(".menu")).toBeVisible()
		await expect(page.locator(".status-bar__cell").nth(3)).toContainText("KB")
		await page.keyboard.press("Escape")
		await page.setViewportSize({ width: 375, height: 667 })
		await page.locator(".title-bar__actions button").last().click()
		await expect(page.locator("#settings-theme")).toBeInViewport()
	})
}
