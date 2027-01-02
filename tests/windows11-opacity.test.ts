import { expect, test, type Page } from "@playwright/test"
import { openApp, primaryKey, selectSetting } from "./common"

async function chooseTool(page: Page, tool: string) {
	const selector =
		tool === "brush"
			? ".ribbon-split:has([data-keytip='B']) .ribbon-split__top"
			: `[data-keytip='${tool === "pencil" ? "P1" : "ER"}']`
	await page.locator(selector).click()
}

async function pixel(page: Page, x: number, y: number) {
	return page.locator(".canvas__surface[role=img]").evaluate(
		(canvas, at) => {
			const context = (canvas as HTMLCanvasElement).getContext("2d")!
			return [...context.getImageData(at.x, at.y, 1, 1).data]
		},
		{ x, y },
	)
}

async function stroke(page: Page, y: number, retrace = false) {
	const box = await page.locator(".canvas__surface[role=img]").boundingBox()
	await page.mouse.move(box!.x + 40, box!.y + y)
	await page.mouse.down()
	await page.mouse.move(box!.x + 100, box!.y + y, { steps: 12 })
	if (retrace) await page.mouse.move(box!.x + 40, box!.y + y, { steps: 12 })
	await page.mouse.up()
}

async function opacity(page: Page, value: number) {
	await page.locator("#stroke-opacity").fill(String(value))
}

for (const language of ["en", "vi"]) {
	test(`Windows 11 stroke opacity and shared pencil state - ${language}`, async ({
		page,
	}) => {
		await page.addInitScript(() => {
			localStorage.setItem(
				"paint-web",
				JSON.stringify({ uiStyle: "windows-11" }),
			)
		})
		await openApp(page, language)
		await chooseTool(page, "pencil")
		await expect(page.locator("#stroke-opacity")).toBeEnabled()
		await opacity(page, 50)
		await stroke(page, 40, true)
		const gray = await pixel(page, 60, 40)
		expect(gray[0]).toBeGreaterThanOrEqual(126)
		expect(gray[0]).toBeLessThanOrEqual(128)
		expect(await pixel(page, 80, 40)).toEqual(gray)
		const primary = await primaryKey(page)
		await page.keyboard.press(`${primary}+z`)
		expect(await pixel(page, 60, 40)).toEqual([255, 255, 255, 255])
		await page.keyboard.press(`${primary}+y`)
		expect(await pixel(page, 60, 40)).toEqual(gray)
		await stroke(page, 40)
		expect((await pixel(page, 60, 40))[0]).toBeLessThan(gray[0])
		await opacity(page, 0)
		await stroke(page, 60)
		expect(await pixel(page, 60, 60)).toEqual([255, 255, 255, 255])
		await opacity(page, 100)
		await stroke(page, 80)
		expect(await pixel(page, 60, 80)).toEqual([0, 0, 0, 255])
		await chooseTool(page, "brush")
		await opacity(page, 0)
		await stroke(page, 100)
		expect(await pixel(page, 60, 100)).toEqual([255, 255, 255, 255])
		await opacity(page, 25)
		await stroke(page, 110)
		const fadedBrush = await pixel(page, 60, 110)
		await opacity(page, 100)
		await stroke(page, 140)
		const solidBrush = await pixel(page, 60, 140)
		expect(fadedBrush[0]).toBeGreaterThan(solidBrush[0])
		expect(fadedBrush[0]).toBeLessThan(255)
		await chooseTool(page, "eraser")
		await expect(page.locator("#stroke-opacity")).toHaveCount(0)
		await chooseTool(page, "pencil")
		await opacity(page, 25)
		await page.screenshot({ path: `/tmp/paint-opacity-${language}.png` })
		await page
			.getByRole("button", {
				name: language === "en" ? "Settings" : "Cài đặt",
				exact: true,
			})
			.click()
		await selectSetting(page, "settings-ui-style", "windows-10")
		await page.keyboard.press("Escape")
		await expect(page.locator("#stroke-opacity")).toHaveCount(0)
		await stroke(page, 170)
		const classicPencil = await pixel(page, 60, 170)
		expect(classicPencil[0]).toBeGreaterThanOrEqual(190)
		expect(classicPencil[0]).toBeLessThanOrEqual(192)
		await page
			.getByRole("button", {
				name: language === "en" ? "Settings" : "Cài đặt",
				exact: true,
			})
			.click()
		await selectSetting(page, "settings-ui-style", "windows-11")
		await page.keyboard.press("Escape")
		await expect(page.locator("#stroke-opacity")).toHaveValue("25")
		await stroke(page, 200)
		const restored = await pixel(page, 60, 200)
		expect(restored[0]).toBeGreaterThanOrEqual(190)
		expect(restored[0]).toBeLessThanOrEqual(192)
	})
}
