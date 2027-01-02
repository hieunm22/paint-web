import { expect, test } from "@playwright/test"
import { openApp, seedRecents } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`File flyouts preserve command height - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", theme }),
				)
			}, theme)
			await openApp(page, language)
			await seedRecents(page, 9)
			await page.locator(".ribbon__tab--file").click()
			const menu = page.locator(".file-menu")
			const initial = await menu.boundingBox()
			const labels =
				language === "en"
					? [
							"New",
							"Open",
							"Import to canvas",
							"From camera",
							"Recent",
							"Save",
							"Save as",
							"Print",
							"Copy image",
							"Image properties",
							"Exit",
						]
					: [
							"Mới",
							"Mở",
							"Chèn vào trang vẽ",
							"Từ máy ảnh",
							"Gần đây",
							"Lưu",
							"Lưu thành",
							"In",
							"Chép ảnh",
							"Thuộc tính ảnh",
							"Thoát",
						]
			await expect(menu.locator(".file-menu__item-label")).toHaveText(labels)
			await expect(menu.getByRole("separator")).toHaveCount(3)
			const save = menu.getByRole("menuitem").nth(6)
			await save.focus()
			await page.keyboard.press("ArrowRight")
			const panel = page.locator(".file-menu__right")
			await expect(panel.getByRole("menuitem").first()).toBeFocused()
			await expect(panel.locator(".menu__item-label")).toHaveText(
				language === "en"
					? [
							"PNG picture",
							"JPEG picture",
							"BMP picture",
							"GIF picture",
							"Other formats...",
						]
					: ["Ảnh PNG", "Ảnh JPEG", "Ảnh BMP", "Ảnh GIF", "Định dạng khác..."],
			)
			const row = await save.boundingBox()
			const flyout = await panel.locator("..").boundingBox()
			expect(flyout!.x).toBeGreaterThanOrEqual(row!.x + row!.width)
			expect((await menu.boundingBox())!.width).toBe(initial!.width)
			await page.keyboard.press("ArrowLeft")
			await expect(panel).toHaveCount(0)
			await expect(save).toBeFocused()
			const recent = page.locator(".file-menu__recent-body")
			await menu.getByRole("menuitem").nth(4).focus()
			await page.keyboard.press("ArrowRight")
			await expect(
				recent.locator(".file-menu__recent-open").first(),
			).toBeFocused()
			await expect(menu.locator(".file-menu__recent-panel")).toBeVisible()
			await expect(panel).toHaveCount(0)
			await expect(recent.locator(".file-menu__recent-item")).toHaveCount(9)
			expect((await menu.boundingBox())!.height).toBe(initial!.height)
			expect((await menu.boundingBox())!.width).toBeGreaterThan(initial!.width)
			expect((await recent.boundingBox())!.height).toBeLessThan(initial!.height)
			expect(
				await recent.evaluate(el => el.scrollHeight > el.clientHeight),
			).toBe(true)
			await recent.locator(".file-menu__recent-open").last().focus()
			expect(await recent.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
			await page.screenshot({
				path: `/tmp/paint-file-recent-${language}-${theme}.png`,
			})
			await recent.locator(".file-menu__recent-forget").last().click()
			await expect(recent.locator(".file-menu__recent-item")).toHaveCount(8)
			await expect(menu).toBeVisible()
			await page.keyboard.press("Escape")
			await expect(recent).toHaveCount(0)
			await expect(menu).toBeVisible()
			expect((await menu.boundingBox())!.width).toBe(initial!.width)
			await menu.getByRole("menuitem").nth(2).hover()
			await expect(panel.locator(".menu__item-label")).toHaveText([
				language === "en" ? "From file" : "Từ tệp",
			])
			await expect(panel.locator(".menu__item-icon i")).toHaveClass(
				/fa-folder-open/,
			)
			await panel
				.locator("..")
				.screenshot({ path: `/tmp/paint-file-import-${language}-${theme}.png` })
			await menu.getByRole("menuitem").nth(7).click()
			await expect(panel.locator(".menu__item-label")).toHaveText(
				language === "en"
					? ["Print", "Page setup", "Print preview"]
					: ["In", "Thiết lập trang", "Xem trước khi in"],
			)
			await page.screenshot({
				path: `/tmp/paint-file-${language}-${theme}.png`,
			})
			await panel.getByRole("menuitem").nth(1).click()
			await expect(page.getByRole("dialog")).toBeVisible()
			await expect(menu).toHaveCount(0)
		})
	}
}

for (const uiStyle of ["windows-10", "windows-11"]) {
	for (const language of ["en", "vi"]) {
		test(`Copy image closes File and copies the whole document - ${uiStyle} - ${language}`, async ({
			page,
		}) => {
			await page.addInitScript(uiStyle => {
				localStorage.setItem("paint-web", JSON.stringify({ uiStyle }))
				Object.defineProperty(navigator, "clipboard", {
					value: {
						write: async (items: ClipboardItem[]) => {
							const blob = await items[0].getType("image/png")
							const bitmap = await createImageBitmap(blob)
							document.documentElement.dataset.copiedSize = `${bitmap.width}x${bitmap.height}`
							bitmap.close()
						},
					},
				})
			}, uiStyle)
			await openApp(page, language)
			await page
				.locator(
					language === "en"
						? '.ribbon-split__top[title="Select"]'
						: '.ribbon-split__top[title="Chọn"]',
				)
				.click()
			const frame = await page.locator(".canvas__frame").boundingBox()
			await page.mouse.move(frame!.x + 20, frame!.y + 20)
			await page.mouse.down()
			await page.mouse.move(frame!.x + 100, frame!.y + 100, { steps: 5 })
			await page.mouse.up()
			await page.locator(".ribbon__tab--file").click()
			await page
				.locator(".file-menu__item")
				.filter({ hasText: language === "en" ? "Copy image" : "Chép ảnh" })
				.click()
			await expect(page.locator(".file-menu")).toHaveCount(0)
			await expect(page.locator("html")).toHaveAttribute(
				"data-copied-size",
				"1152x648",
			)
		})
	}
}

for (const language of ["en", "vi"]) {
	test(`Recent panel returns to commands on narrow screens - ${language}`, async ({
		page,
	}) => {
		await page.addInitScript(() => {
			localStorage.setItem(
				"paint-web",
				JSON.stringify({ uiStyle: "windows-11" }),
			)
		})
		await openApp(page, language)
		await seedRecents(page, 9)
		await page.setViewportSize({ width: 390, height: 844 })
		await page.locator(".ribbon__tab--file").click()
		const menu = page.locator(".file-menu")
		const initial = await menu.boundingBox()
		await menu.getByRole("menuitem").nth(4).click()
		await expect(menu.locator(".file-menu__recent-item")).toHaveCount(9)
		expect((await menu.boundingBox())!.height).toBe(initial!.height)
		const back = menu.locator(".file-menu__recent-back")
		await expect(back).toBeVisible()
		await back.click()
		await expect(menu.locator(".file-menu__recent-panel")).toHaveCount(0)
		await expect(menu.getByRole("menuitem").first()).toBeVisible()
	})
}
