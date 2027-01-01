import { expect, test } from "@playwright/test"
import { openApp } from "./common"

const LANGUAGES = ["en", "vi"] as const
const TABS = ["home", "view"] as const

for (const language of LANGUAGES) {
	test.describe(`ribbon in ${language}`, () => {
		for (const tab of TABS) {
			test(`the ${tab} tab looks as it did`, async ({ page }) => {
				await openApp(page, language)
				await page
					.locator(`.ribbon__tab-strip [role="tab"]`)
					.nth(TABS.indexOf(tab))
					.click()

				await expect(page.locator(".ribbon__content")).toHaveScreenshot(
					`ribbon-${tab}-${language}.png`,
				)
			})
		}

		test("the file backstage looks as it did", async ({ page }) => {
			await openApp(page, language)
			await page.locator(".ribbon__tab--file").click()

			await expect(page.locator(".file-menu")).toHaveScreenshot(
				`backstage-${language}.png`,
			)
		})
	})
}
