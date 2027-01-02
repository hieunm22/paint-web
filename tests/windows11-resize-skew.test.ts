import { expect, test } from "@playwright/test"
import { documentSize, openApp, primaryKey } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`Windows 11 resize and skew dialog - ${language} ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(
				settings => {
					localStorage.setItem("paint-web", JSON.stringify(settings))
				},
				{ uiStyle: "windows-11", theme },
			)
			await openApp(page, language)
			const opener = page.getByRole("button", {
				name: language === "en" ? "Resize" : "Đổi cỡ",
				exact: true,
			})
			await opener.click()
			const dialog = page.locator(".resize-skew")
			await expect(dialog).toBeVisible()
			await expect(dialog.locator(".dialog__close")).toBeHidden()
			const fields = dialog.getByRole("spinbutton")
			const horizontal = fields.nth(0)
			const vertical = fields.nth(1)
			const ratio = dialog.locator(".resize-skew__ratio")
			await expect(ratio).toHaveAttribute("aria-pressed", "true")
			await expect(horizontal).toHaveValue("100")
			await expect(vertical).toHaveValue("100")
			const boxes = await fields.evaluateAll(items =>
				items.map(item => {
					const { x, y } = item.getBoundingClientRect()
					return { x, y }
				}),
			)
			expect(boxes[0].y).toBe(boxes[1].y)
			expect(boxes[2].y).toBe(boxes[3].y)
			expect(boxes[1].x).toBeGreaterThan(boxes[0].x)
			await page.screenshot({
				path: `/tmp/paint-resize-${language}-${theme}.png`,
			})
			await horizontal.fill("50")
			await expect(vertical).toHaveValue("50")
			await dialog.getByRole("radio").nth(1).check()
			await expect(horizontal).toHaveValue("576")
			await expect(vertical).toHaveValue("324")
			await ratio.click()
			await expect(ratio).toHaveAttribute("aria-pressed", "false")
			await horizontal.fill("300")
			await expect(vertical).toHaveValue("324")
			await vertical.fill("200")
			await expect(horizontal).toHaveValue("300")
			await fields.nth(2).fill("90")
			await expect(fields.nth(2)).toHaveValue("89")
			await page.keyboard.press("Escape")
			await expect(dialog).toHaveCount(0)
			await expect(documentSize(page)).toHaveText("1152 x 648px")
			await expect(opener).toBeFocused()
			await opener.click()
			await horizontal.fill("50")
			await page.keyboard.press("Enter")
			await expect(dialog).toHaveCount(0)
			await expect(documentSize(page)).toHaveText("576 x 324px")
			const primary = await primaryKey(page)
			await page.keyboard.press(`${primary}+z`)
			await expect(documentSize(page)).toHaveText("1152 x 648px")
			await opener.click()
			await fields.nth(2).fill("10")
			await dialog.locator(".dialog__btn--primary").click()
			await expect(documentSize(page)).not.toHaveText("1152 x 648px")
			await page.keyboard.press(`${primary}+z`)
			await expect(documentSize(page)).toHaveText("1152 x 648px")
			await page.setViewportSize({ width: 360, height: 640 })
			await opener.click()
			const narrow = await dialog.boundingBox()
			expect(narrow!.x).toBeGreaterThanOrEqual(0)
			expect(narrow!.x + narrow!.width).toBeLessThanOrEqual(360)
			await expect(dialog.locator(".dialog__btn").last()).toBeInViewport()
			await page.screenshot({
				path: `/tmp/paint-resize-narrow-${language}-${theme}.png`,
			})
		})
	}
}
