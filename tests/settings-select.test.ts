import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const uiStyle of ["windows-10", "windows-11"]) {
	for (const language of ["en", "vi"]) {
		test(`Settings dropdown icons and keyboard interaction - ${uiStyle} - ${language}`, async ({
			page,
		}) => {
			await page.addInitScript(
				settings => {
					localStorage.setItem("paint-web", JSON.stringify(settings))
				},
				{ uiStyle, language },
			)
			await openApp(page, language)
			await page
				.getByRole("button", {
					name: language === "en" ? "Settings" : "Cài đặt",
					exact: true,
				})
				.click()
			await page.evaluate(() => document.fonts.ready)
			const languageControl = page.locator("#settings-language")
			const theme = page.locator("#settings-theme")
			const layout = page.locator("#settings-ui-style")
			await expect(languageControl.locator("img")).toHaveAttribute(
				"src",
				language === "en" ? "/flags/us.svg" : "/flags/vn.svg",
			)
			await expect
				.poll(() =>
					languageControl
						.locator("img")
						.evaluate(
							(image: HTMLImageElement) =>
								image.complete && image.naturalWidth > 0,
						),
				)
				.toBe(true)
			await languageControl.click()
			await expect(page.locator("#settings-language-listbox img")).toHaveCount(
				2,
			)
			await expect(languageControl).toHaveAttribute("aria-expanded", "true")
			await page.keyboard.press("Tab")
			await expect(theme).toBeFocused()
			await theme.click()
			await expect(languageControl).toHaveAttribute("aria-expanded", "false")
			await expect(page.getByRole("listbox")).toHaveCount(1)
			for (const icon of ["sun", "moon", "desktop"]) {
				await expect(
					page.locator(`#settings-theme-listbox .fa-${icon}`),
				).toBeVisible()
			}
			await page.keyboard.press("Home")
			await page.keyboard.press("Escape")
			await expect(page.getByRole("listbox")).toHaveCount(0)
			await expect(page.getByRole("dialog")).toBeVisible()
			await expect(theme).toHaveAttribute("value", "system")
			await expect(theme).toBeFocused()
			await page.keyboard.press("Enter")
			await page.keyboard.press("Home")
			await page.keyboard.press("ArrowDown")
			await page.keyboard.press("Enter")
			await expect(theme).toHaveAttribute("value", "dark")
			await expect(theme.locator(".fa-moon")).toBeVisible()
			await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
			await page.keyboard.press("Tab")
			await expect(layout).toBeFocused()
			await layout.click()
			await expect(
				page.locator("#settings-ui-style-listbox .fa-window-maximize"),
			).toBeVisible()
			await expect(
				page.locator("#settings-ui-style-listbox .fa-border-all"),
			).toBeVisible()
			await page.locator(".settings__heading").click()
			await expect(page.getByRole("listbox")).toHaveCount(0)
			await languageControl.focus()
			await page.keyboard.press("Space")
			await expect(page.getByRole("listbox")).toBeVisible()
			await page.keyboard.press("Tab")
			await expect(page.getByRole("listbox")).toHaveCount(0)
			await expect(theme).toBeFocused()
			await languageControl.focus()
			await page.keyboard.press("t")
			await page.keyboard.press("Enter")
			await expect(page.locator("html")).toHaveAttribute("lang", "vi")
			await expect(languageControl.locator("img")).toHaveAttribute(
				"src",
				"/flags/vn.svg",
			)
			const clipped = await page
				.locator(".settings-select__button .settings-select__value")
				.evaluateAll(elements =>
					elements.some(element => element.scrollWidth > element.clientWidth),
				)
			expect(clipped).toBe(false)
			await page.setViewportSize({ width: 375, height: 667 })
			await layout.scrollIntoViewIfNeeded()
			await layout.click()
			const bounds = await page.locator(".settings").boundingBox()
			const list = await page.getByRole("listbox").boundingBox()
			expect(list!.y).toBeGreaterThanOrEqual(bounds!.y)
			expect(list!.y + list!.height).toBeLessThanOrEqual(
				bounds!.y + bounds!.height,
			)
			expect(
				await page
					.locator(".settings")
					.evaluate(element => element.scrollWidth > element.clientWidth),
			).toBe(false)
			await page.keyboard.press("Escape")
			await expect(page.getByRole("dialog")).toBeVisible()
			await page.keyboard.press("Escape")
			await expect(page.getByRole("dialog")).toHaveCount(0)
		})
	}
}
