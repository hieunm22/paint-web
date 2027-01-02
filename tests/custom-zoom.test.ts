import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const uiStyle of ["windows-10", "windows-11"]) {
	for (const language of ["en", "vi"]) {
		test(`custom zoom ${uiStyle} ${language}`, async ({ page }) => {
			await page.addInitScript(uiStyle => {
				localStorage.setItem("paint-web", JSON.stringify({ uiStyle }))
			}, uiStyle)
			await openApp(page, language)
			const select = page.locator(".status-bar__zoom-label")
			const selected = select.locator("option:checked")
			const fit = page.locator(".status-bar__zoom-btn").first()
			const dialog = page.getByRole("dialog")
			const input = dialog.getByRole("spinbutton")
			const apply = dialog.locator(".dialog__btn--primary")
			const canvas = page.locator("canvas").first()
			const dimensions = await canvas.evaluate(el => [el.width, el.height])

			await select.selectOption("custom")
			await expect(dialog).toBeVisible()
			await expect(input).toHaveValue("100")
			for (const invalid of ["", "0", "12.4", "801"]) {
				await input.fill(invalid)
				await expect(apply).toBeDisabled()
				await input.press("Enter")
				await expect(dialog).toBeVisible()
			}
			await input.fill("125")
			await page.screenshot({
				path: `/tmp/custom-zoom-${uiStyle}-${language}.png`,
			})
			await input.press("Enter")
			await expect(dialog).toBeHidden()
			await expect(selected).toHaveText("125%")
			const width = dimensions[0]
			await expect
				.poll(async () => {
					const box = await canvas.boundingBox()
					return box!.width
				})
				.toBe(width * 1.25)
			await expect(fit).toHaveAttribute("aria-pressed", "false")

			await select.selectOption("custom")
			await expect(input).toHaveValue("125")
			await input.fill("250")
			await input.press("Escape")
			await expect(dialog).toBeHidden()
			await expect(selected).toHaveText("125%")
			await expect(select).toBeFocused()

			await fit.click()
			await expect(fit).toHaveAttribute("aria-pressed", "true")
			await select.selectOption("custom")
			await input.fill("137.5")
			await apply.click()
			await expect(selected).toHaveText("137.5%")
			await expect(fit).toHaveAttribute("aria-pressed", "false")
			await page.locator(".status-bar__zoom-btn").last().click()
			await expect(selected).toHaveText("200%")

			for (const percent of ["12.5", "800"]) {
				await select.selectOption("custom")
				await input.fill(percent)
				await apply.click()
				await expect(selected).toHaveText(`${percent}%`)
			}
			await select.selectOption({ label: "100%" })
			await expect(selected).toHaveText("100%")
			expect(await canvas.evaluate(el => [el.width, el.height])).toEqual(
				dimensions,
			)
		})
	}
}
