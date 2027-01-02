import { expect, test } from "@playwright/test"
import { documentSize, openApp, openPicture } from "./common"

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		const stored = JSON.parse(localStorage.getItem("paint-web") ?? "{}")
		localStorage.setItem(
			"paint-web",
			JSON.stringify({ ...stored, uiStyle: "windows-11" }),
		)
	})
})

for (const language of ["en", "vi"]) {
	for (const showRuler of [false, true]) {
		test(`fit to window in ${language}, rulers ${showRuler}`, async ({
			page,
		}) => {
			await page.addInitScript(showRuler => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", view: { showRuler } }),
				)
			}, showRuler)
			await openApp(page, language)
			await expect(page.locator("html")).toHaveAttribute(
				"data-ui-style",
				"windows-11",
			)
			const fit = page.locator(".status-bar__zoom-btn").first()
			const fitLabel = language === "en" ? "Fit to window" : "Vừa cửa sổ"
			const actualLabel = language === "en" ? "Actual size" : "Kích thước thực"
			await expect(fit).toHaveAttribute("title", fitLabel)
			await expect(fit).toHaveAttribute("aria-pressed", "false")
			await expect(fit).toBeEnabled()

			for (const size of [
				{ width: 4800, height: 400 },
				{ width: 400, height: 4800 },
				{ width: 80, height: 60 },
			]) {
				const base64 = await page.evaluate(size => {
					const canvas = document.createElement("canvas")
					canvas.width = size.width
					canvas.height = size.height
					canvas.getContext("2d")!.fillRect(0, 0, 1, 1)
					return canvas.toDataURL().split(",")[1]
				}, size)
				await openPicture(page, Buffer.from(base64, "base64"), "fit.png")
				await page
					.locator(".status-bar__zoom-label")
					.selectOption({ label: "400%" })
				await page.locator(".canvas__viewport").evaluate(el => {
					el.scrollLeft = 1000
					el.scrollTop = 1000
				})
				await fit.click()
				await expect(fit).toHaveAttribute("title", actualLabel)
				await expect(fit).toHaveAttribute("aria-pressed", "true")
				await expect
					.poll(() =>
						page.locator(".canvas__viewport").evaluate(el => {
							return Math.max(
								el.scrollWidth - el.clientWidth,
								el.scrollHeight - el.clientHeight,
							)
						}),
					)
					.toBe(0)
				const paper = await page.locator(".canvas__frame").boundingBox()
				const viewport = await page.locator(".canvas__viewport").boundingBox()
				expect(paper!.x - viewport!.x).toBe(6)
				expect(paper!.y - viewport!.y).toBe(6)
				const zoom = paper!.width / size.width
				expect(zoom).toBeGreaterThan(0)
				expect(zoom).toBeLessThanOrEqual(8)
				const spare = Math.min(
					viewport!.width - paper!.width - 14,
					viewport!.height - paper!.height - 14,
				)
				if (zoom < 7.99) expect(Math.abs(spare)).toBeLessThan(1)
				await expect(
					page.locator(".status-bar__zoom-label option:checked"),
				).toHaveText(`${Math.round(zoom * 100)}%`)
				await expect(documentSize(page)).toHaveText(
					`${size.width} x ${size.height}px`,
				)
				await fit.click()
				await expect(
					page.locator(".status-bar__zoom-label option:checked"),
				).toHaveText("100%")
				await expect(fit).toHaveAttribute("title", fitLabel)
				await expect(fit).toHaveAttribute("aria-pressed", "false")
				for (const expectedWidth of [paper!.width, size.width]) {
					await fit.click()
					await expect
						.poll(async () => {
							const box = await page.locator(".canvas__frame").boundingBox()
							return box!.width
						})
						.toBe(expectedWidth)
				}
			}

			await fit.click()
			await page.locator(".status-bar__zoom-btn").last().click()
			await expect(fit).toHaveAttribute("title", fitLabel)
			await expect(fit).toHaveAttribute("aria-pressed", "false")

			const zoomSelect = page.locator(".status-bar__zoom-label")
			await zoomSelect.selectOption({ label: "100%" })
			await page.locator(".status-bar__zoom-btn").last().click()
			await expect(zoomSelect.locator("option:checked")).toHaveText("200%")
			await page.locator(".status-bar__zoom-btn").nth(1).click()
			await expect(zoomSelect.locator("option:checked")).toHaveText("100%")
		})
	}
}
