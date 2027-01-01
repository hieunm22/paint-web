import { expect, test, type Page } from "@playwright/test"
import { openApp, openPicture, primaryKey, selectSetting } from "./common"

async function switchInterface(page: Page, style: string) {
	await page.getByRole("button", { name: "Settings", exact: true }).click()
	await selectSetting(page, "settings-ui-style", style)
	await expect(page.locator("html")).toHaveAttribute("data-ui-style", style)
	await expect(page.getByRole("dialog")).toBeVisible()
	await page.locator(".dialog__footer button").click()
	await expect(page.getByRole("dialog")).toHaveCount(0)
}

async function drag(page: Page) {
	const frame = await page.locator(".canvas__frame").boundingBox()
	await page.mouse.move(frame!.x + 40, frame!.y + 40)
	await page.mouse.down()
	await page.mouse.move(frame!.x + 160, frame!.y + 90, { steps: 8 })
	await page.mouse.up()
}

function pixels(page: Page) {
	return page
		.locator(".canvas__surface")
		.first()
		.evaluate(node => (node as HTMLCanvasElement).toDataURL())
}

for (const style of ["windows-10", "windows-11"]) {
	const other = style === "windows-10" ? "windows-11" : "windows-10"

	test.describe(style, () => {
		test.beforeEach(async ({ page }) => {
			await page.addInitScript(style => {
				localStorage.setItem("paint-web", JSON.stringify({ uiStyle: style }))
			}, style)
			await openApp(page)
		})

		test("preserves a named document, undo, redo, zoom and scroll through repeated switches", async ({
			page,
		}) => {
			const encoded = await page.evaluate(() => {
				const canvas = document.createElement("canvas")
				canvas.width = 900
				canvas.height = 600
				const context = canvas.getContext("2d")!
				context.fillStyle = "#40a060"
				context.fillRect(0, 0, canvas.width, canvas.height)
				return canvas.toDataURL("image/png").split(",")[1]
			})
			await openPicture(page, Buffer.from(encoded, "base64"), "working.png")
			const original = await pixels(page)
			await page.getByRole("button", { name: "Pencil", exact: true }).click()
			await drag(page)
			const drawn = await pixels(page)
			expect(drawn).not.toBe(original)
			const primary = await primaryKey(page)
			await page.keyboard.press(`${primary}+z`)
			expect(await pixels(page)).toBe(original)
			await page
				.locator(".status-bar__zoom-label")
				.selectOption({ label: "200%" })
			await page
				.locator(".canvas__viewport")
				.evaluate(node => node.scrollTo(120, 80))
			const scroll = await page
				.locator(".canvas__viewport")
				.evaluate(node => ({ x: node.scrollLeft, y: node.scrollTop }))
			const canvas = await page
				.locator(".canvas__surface")
				.first()
				.elementHandle()
			for (const target of [other, style, other]) {
				await switchInterface(page, target)
				expect(await canvas!.evaluate(node => node.isConnected)).toBe(true)
				await expect(page).toHaveTitle(/working\.png - Paint web$/)
				await expect(
					page.locator(".status-bar__zoom-label").locator("option:checked"),
				).toHaveText("200%")
				expect(
					await page
						.locator(".canvas__viewport")
						.evaluate(node => ({ x: node.scrollLeft, y: node.scrollTop })),
				).toEqual(scroll)
			}
			await page.keyboard.press(`${primary}+y`)
			expect(await pixels(page)).toBe(drawn)
			await expect(page).toHaveTitle(/^\*working\.png/)
			await page.keyboard.press(`${primary}+z`)
			expect(await pixels(page)).toBe(original)
		})

		for (const tool of ["shape", "selection"]) {
			test(`keeps an editable ${tool} and its preview`, async ({ page }) => {
				if (tool === "shape") {
					await page
						.getByRole(style === "windows-10" ? "button" : "radio", {
							name: "Rectangle",
							exact: true,
						})
						.click()
				} else {
					await page
						.getByRole("button", { name: "Pencil", exact: true })
						.click()
					await drag(page)
					await page.locator(".ribbon-split__top[title='Select']").click()
				}
				await drag(page)
				const boundary = page.locator(
					tool === "shape" ? ".canvas__draft" : ".canvas__ants",
				)
				await expect(boundary).toHaveCSS("width", "120px")
				await expect(boundary).toHaveCSS("height", "50px")
				const before = await boundary.getAttribute("style")
				const preview = await page
					.locator(".canvas__surface--preview")
					.evaluate(node => (node as HTMLCanvasElement).toDataURL())
				await switchInterface(page, other)
				await expect(boundary).toBeVisible()
				await expect(boundary).toHaveAttribute("style", before!)
				expect(
					await page
						.locator(".canvas__surface--preview")
						.evaluate(node => (node as HTMLCanvasElement).toDataURL()),
				).toBe(preview)
				const box = await boundary.boundingBox()
				await page.mouse.move(box!.x + 60, box!.y + 25)
				await page.mouse.down()
				await page.mouse.move(box!.x + 85, box!.y + 45, { steps: 4 })
				await page.mouse.up()
				await expect(boundary).not.toHaveAttribute("style", before!)
				const moved = await boundary.getAttribute("style")
				const floating = await page
					.locator(".canvas__surface--preview")
					.evaluate(node => (node as HTMLCanvasElement).toDataURL())
				await switchInterface(page, style)
				await expect(boundary).toHaveAttribute("style", moved!)
				expect(
					await page
						.locator(".canvas__surface--preview")
						.evaluate(node => (node as HTMLCanvasElement).toDataURL()),
				).toBe(floating)
			})
		}
	})
}
