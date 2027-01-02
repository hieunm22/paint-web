import { expect, test } from "@playwright/test"
import { openApp, primaryKey } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`classic pencil opacity - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-10", theme }),
				)
			}, theme)
			await openApp(page, language)
			const group = page.locator(".ribbon-group").filter({
				has: page.locator("[data-keytip='SZ']"),
			})
			const toggle = page.locator("[data-keytip='OP']")
			await expect(toggle).toHaveCount(0)
			await page.locator("[data-keytip='P1']").click()
			await expect(toggle).toBeVisible()
			await expect(group.locator("[data-keytip='OP']")).toHaveCount(1)
			await expect(group).toHaveAttribute(
				"aria-label",
				language === "en" ? "Stroke" : "Nét vẽ",
			)
			const size = await page.locator("[data-keytip='SZ']").boundingBox()
			const opacity = await toggle.boundingBox()
			expect(opacity!.x).toBeGreaterThanOrEqual(size!.x + size!.width)
			expect(Math.abs(opacity!.y - size!.y)).toBeLessThan(2)
			expect(opacity!.width).toBe(size!.width)
			expect(opacity!.height).toBe(size!.height)
			await toggle.click()
			const slider = page.locator("#pencil-opacity")
			await expect(slider).toBeFocused()
			await slider.fill("50")
			await expect(toggle).toHaveAttribute("title", /50%$/)
			await page.keyboard.press("ArrowRight")
			await expect(slider).toHaveValue("51")
			await slider.fill("50")
			await page.screenshot({
				path: `/tmp/paint-classic-opacity-${language}-${theme}.png`,
			})
			await page.keyboard.press("Escape")
			await expect(slider).toHaveCount(0)
			await expect(toggle).toBeFocused()
			const canvas = page.locator(".canvas__surface[role=img]")
			const box = await canvas.boundingBox()
			await page.mouse.move(box!.x + 40, box!.y + 50)
			await page.mouse.down()
			await page.mouse.move(box!.x + 100, box!.y + 50, { steps: 12 })
			await page.mouse.move(box!.x + 40, box!.y + 50, { steps: 12 })
			await page.mouse.up()
			const pixel = () =>
				canvas.evaluate(element => {
					const context = (element as HTMLCanvasElement).getContext("2d")!
					return [...context.getImageData(60, 50, 1, 1).data]
				})
			const gray = await pixel()
			expect(gray[0]).toBeGreaterThanOrEqual(126)
			expect(gray[0]).toBeLessThanOrEqual(128)
			const primary = await primaryKey(page)
			await page.keyboard.press(`${primary}+z`)
			expect(await pixel()).toEqual([255, 255, 255, 255])
			await page.keyboard.press(`${primary}+y`)
			expect(await pixel()).toEqual(gray)
			await toggle.click()
			await page.locator("[data-keytip='ER']").click()
			await expect(toggle).toHaveCount(0)
			await expect(group).toHaveAttribute(
				"aria-label",
				language === "en" ? "Size" : "Cỡ nét",
			)
			await expect(slider).toHaveCount(0)
			await page
				.locator(".ribbon-split:has([data-keytip='B']) .ribbon-split__top")
				.click()
			await expect(toggle).toHaveCount(0)
			await page.locator("[data-keytip='P1']").click()
			await expect(toggle).toHaveAttribute("title", /50%$/)
			await toggle.click()
			await expect(slider).toHaveValue("50")
			await page
				.locator(".canvas__viewport")
				.click({ position: { x: 2, y: 2 } })
			await expect(slider).toHaveCount(0)
		})
	}
}
