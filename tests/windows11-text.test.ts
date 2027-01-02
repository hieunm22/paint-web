import { expect, test } from "@playwright/test"
import { openApp, selectSetting } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`Windows 11 floating text toolbar - ${language} ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(
				value => {
					localStorage.setItem("paint-web", JSON.stringify(value))
				},
				{ uiStyle: "windows-11", theme },
			)
			await openApp(page, language)
			await page.locator('.tools-grid [data-keytip="T"]').click()
			const before = await page.locator(".canvas__viewport").boundingBox()
			await page
				.locator(".canvas__surface--preview")
				.click({ position: { x: 40, y: 50 } })
			const text = page.locator(".canvas__text")
			await text.fill("Paint text")
			const toolbar = page.locator(".text-toolbar")
			await expect(toolbar).toBeVisible()
			await expect(toolbar).toHaveCSS("position", "fixed")
			const after = await page.locator(".canvas__viewport").boundingBox()
			expect(after).toEqual(before)
			await expect(toolbar.locator(".ribbon-group")).toHaveCount(0)
			await expect(page.locator(".colors__palette")).toHaveCount(1)
			await expect(toolbar.locator("select")).toHaveCount(2)
			await expect(toolbar.locator("button")).toHaveCount(5)
			await expect(toolbar.locator("button:disabled")).toHaveCount(0)
			const box = await toolbar.boundingBox()
			expect(box!.height).toBeLessThanOrEqual(52)
			const controls = await toolbar
				.locator("select, button, input")
				.evaluateAll(items =>
					items.map(item => item.getBoundingClientRect().top),
				)
			expect(Math.max(...controls) - Math.min(...controls)).toBeLessThanOrEqual(
				8,
			)
			const inset = await toolbar
				.locator(".text-toolbar__dropdown")
				.first()
				.evaluate(root => {
					const caret = root.querySelector(".text-toolbar__caret")!
					return (
						root.getBoundingClientRect().right -
						caret.getBoundingClientRect().right
					)
				})
			expect(inset).toBeGreaterThanOrEqual(11)
			await expect(toolbar.locator("select").first()).toHaveCSS(
				"appearance",
				"none",
			)
			const handle = toolbar.locator(".text-toolbar__drag")
			const grip = await handle.boundingBox()
			await page.mouse.move(
				grip!.x + grip!.width / 2,
				grip!.y + grip!.height / 2,
			)
			await page.mouse.down()
			await page.mouse.move(
				grip!.x + grip!.width / 2 + 80,
				grip!.y + grip!.height / 2 + 100,
				{ steps: 8 },
			)
			await page.mouse.up()
			const moved = await toolbar.boundingBox()
			expect(moved!.x).toBeCloseTo(box!.x + 80, 0)
			expect(moved!.y).toBeCloseTo(box!.y + 100, 0)
			await expect(text).toHaveValue("Paint text")
			await handle.focus()
			await page.keyboard.press("Shift+ArrowRight")
			const keyboardMoved = await toolbar.boundingBox()
			expect(keyboardMoved!.x).toBeCloseTo(moved!.x + 20, 0)
			await toolbar.locator('[data-keytip="FF"]').selectOption("Arial")
			await toolbar.locator('[data-keytip="FS"]').selectOption("24")
			await toolbar.locator('[data-keytip="B"]').click()
			await expect(text).toHaveCSS("font-weight", "700")
			await expect(text).toHaveCSS("font-size", "32px")
			await expect(text).toHaveCSS("font-family", "Arial, sans-serif")
			const background = toolbar.getByRole("checkbox")
			await background.check()
			await expect(text).toHaveCSS("background-color", "rgb(255, 255, 255)")
			await background.uncheck()
			await expect(text).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
			await page.screenshot({
				path: `/tmp/paint-text-${language}-${theme}.png`,
			})
			await page
				.getByRole("button", {
					name: language === "en" ? "Settings" : "Cài đặt",
					exact: true,
				})
				.click()
			await selectSetting(page, "settings-ui-style", "windows-10")
			await page.keyboard.press("Escape")
			await expect(page.locator(".text-toolbar")).toHaveCount(0)
			await expect(page.locator(".font-grid")).toBeVisible()
			await expect(text).toHaveValue("Paint text")
			await expect(text).toHaveCSS("font-weight", "700")
		})
	}
}
