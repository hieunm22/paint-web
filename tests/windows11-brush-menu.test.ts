import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`Windows 11 brush list and selection - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", theme }),
				)
			}, theme)
			await openApp(page, language)
			const toggle = page.locator(".ribbon-split__bottom[data-keytip='B']")
			await toggle.click()
			const list = page.locator(".brush-list")
			const choices = list.getByRole("menuitemradio")
			await expect(choices).toHaveCount(9)
			await expect(page.locator(".brush-gallery")).toHaveCount(0)
			await expect(list.locator(".brush-list__label")).toHaveText(
				language === "en"
					? [
							"Brush",
							"Calligraphy brush 1",
							"Calligraphy brush 2",
							"Airbrush",
							"Oil brush",
							"Crayon",
							"Marker",
							"Natural pencil",
							"Watercolor",
						]
					: [
							"Cọ",
							"Cọ thư pháp 1",
							"Cọ thư pháp 2",
							"Bình xịt",
							"Cọ sơn dầu",
							"Bút sáp",
							"Bút dạ",
							"Bút chì tự nhiên",
							"Màu nước",
						],
			)
			await expect(list.locator(".brush-list__sample")).toHaveCount(9)
			let previousBottom = 0
			for (let index = 0; index < 9; index++) {
				const row = await choices.nth(index).boundingBox()
				expect(row!.y).toBeGreaterThanOrEqual(previousBottom)
				previousBottom = row!.y + row!.height
			}
			await page.screenshot({
				path: `/tmp/paint-brushes-${language}-${theme}.png`,
			})
			for (let index = 0; index < 9; index++) {
				await choices.nth(index).click()
				await expect(list).toHaveCount(0)
				await toggle.click()
				await expect(choices.nth(index)).toBeChecked()
				await expect(list.locator('[aria-checked="true"]')).toHaveCount(1)
			}
			await choices.nth(0).focus()
			await page.keyboard.press("ArrowDown")
			await expect(choices.nth(1)).toBeFocused()
			await page.keyboard.press("Enter")
			await expect(list).toHaveCount(0)
			await toggle.click()
			await expect(choices.nth(1)).toBeChecked()
		})
	}

	test(`Windows 10 retains the brush grid - ${language}`, async ({ page }) => {
		await openApp(page, language)
		await page.locator(".ribbon-split__bottom[data-keytip='B']").click()
		await expect(page.locator(".brush-gallery__cell")).toHaveCount(9)
		await expect(page.locator(".brush-list")).toHaveCount(0)
	})
}
