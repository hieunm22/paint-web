import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const uiStyle of ["windows-10", "windows-11"]) {
	for (const language of ["en", "vi"]) {
		for (const theme of ["light", "dark"]) {
			test(`shape gallery ${uiStyle} ${language} ${theme}`, async ({
				page,
			}) => {
				await page.addInitScript(
					settings => {
						localStorage.setItem("paint-web", JSON.stringify(settings))
					},
					{ uiStyle, theme },
				)
				await openApp(page, language)
				const windows11 = uiStyle === "windows-11"
				const gallery = page.locator(
					windows11
						? ".shapes-panel .shape-gallery"
						: ".shape-gallery__viewport",
				)
				const cells = gallery.locator(".shape-gallery__cell")
				await expect(cells).toHaveCount(23)
				const positions = await cells.evaluateAll(items =>
					items.map(item => {
						const box = item.getBoundingClientRect()
						return {
							x: box.x,
							y: box.y,
							label: item.getAttribute("aria-label"),
						}
					}),
				)
				expect(
					positions.slice(0, 7).every(item => item.y === positions[0].y),
				).toBe(true)
				expect(positions[7].x).toBe(positions[0].x)
				expect(positions[7].y).toBeGreaterThan(positions[0].y)
				expect(positions[21].x).toBe(positions[0].x)
				if (language === "en") {
					expect(positions.map(item => item.label)).toEqual([
						"Line",
						"Curve",
						"Oval",
						"Rectangle",
						"Rounded rectangle",
						"Polygon",
						"Triangle",
						"Right triangle",
						"Diamond",
						"Pentagon",
						"Hexagon",
						"Right arrow",
						"Left arrow",
						"Up arrow",
						"Down arrow",
						"Four-point star",
						"Five-point star",
						"Six-point star",
						"Rounded rectangular callout",
						"Oval callout",
						"Cloud callout",
						"Heart",
						"Lightning",
					])
				}
				await gallery.screenshot({
					path: `/tmp/shape-gallery-${uiStyle}-${language}-${theme}.png`,
				})
				if (windows11) {
					await cells.first().focus()
					await page.keyboard.press("ArrowDown")
					await expect(cells.nth(7)).toBeFocused()
					await page.keyboard.press("End")
					await expect(cells.last()).toBeFocused()
					expect(await gallery.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
				} else {
					const box = await gallery.boundingBox()
					const last = await cells.last().boundingBox()
					expect(last!.y + last!.height).toBeLessThanOrEqual(
						box!.y + box!.height,
					)
				}
				await cells.last().click()
				await expect(cells.last()).toHaveClass(/--selected/)
				await expect(page.locator("canvas").first()).toHaveAttribute(
					"width",
					"1152",
				)
			})
		}
	}
}
