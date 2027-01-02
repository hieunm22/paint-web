import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`compact View menu and Zoom submenu - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", theme }),
				)
			}, theme)
			await openApp(page, language)
			await page.locator("[data-shell-menu='view']").click()
			const view = page.locator(".view-menu")
			await expect(view.locator(".ribbon-group")).toHaveCount(0)
			const labels =
				language === "en"
					? [
							"Zoom",
							"Rulers",
							"Gridlines",
							"Status bar",
							"Always show toolbar",
							"Automatically hide toolbar",
							"Full screen",
							"Thumbnail",
						]
					: [
							"Thu phóng",
							"Thước",
							"Lưới",
							"Thanh trạng thái",
							"Luôn hiện thanh công cụ",
							"Tự động ẩn thanh công cụ",
							"Toàn màn hình",
							"Ảnh thu nhỏ",
						]
			await expect(view.locator(".menu__item-label")).toHaveText(labels)
			await expect(view.locator(".menu__sep")).toHaveCount(3)
			await expect(view.locator(".menu__section-label")).toHaveCount(0)
			const always = view.getByRole("menuitemcheckbox", {
				name: labels[4],
				exact: true,
			})
			const auto = view.getByRole("menuitemcheckbox", {
				name: labels[5],
				exact: true,
			})
			await expect(always).toBeChecked()
			await auto.click()
			await expect(auto).toBeChecked()
			await expect(always).not.toBeChecked()
			await expect(page.locator(".ribbon__content")).toHaveCount(0)
			await expect(page.locator("[data-show-toolbar]")).toBeVisible()
			await always.click()
			await expect(always).toBeChecked()
			await expect(auto).not.toBeChecked()
			await expect(page.locator(".ribbon__content")).toBeVisible()
			const thumbnail = view.getByRole("menuitemcheckbox", {
				name: labels[7],
				exact: true,
			})
			await expect(thumbnail.locator("i")).toHaveClass(/fa-images/)
			await thumbnail.click()
			await expect(thumbnail).toBeChecked()
			await expect(page.locator(".canvas__thumbnail")).toBeVisible()
			await thumbnail.click()
			await expect(thumbnail).not.toBeChecked()
			await expect(page.locator(".canvas__thumbnail")).toHaveCount(0)
			const zoom = page.locator(".view-menu__zoom button").first()
			await zoom.hover()
			const items = page.locator(".view-menu__zoom-items")
			await expect(items).toBeVisible()
			const row = await zoom.boundingBox()
			const submenu = await items.boundingBox()
			expect(submenu!.x).toBeGreaterThanOrEqual(row!.x + row!.width)
			await items.getByRole("menuitem", { name: "100%", exact: true }).click()
			await expect(page.locator(".menu--shell")).toHaveCount(0)
			await page.locator("[data-shell-menu='view']").click()
			const rulers = view.getByRole("menuitemcheckbox").nth(0)
			const checked = await rulers.getAttribute("aria-checked")
			await rulers.click()
			await expect(rulers).toHaveAttribute(
				"aria-checked",
				checked === "true" ? "false" : "true",
			)
			await expect(view).toBeVisible()
			await page
				.locator(".menu--shell")
				.screenshot({ path: `/tmp/paint-view-${language}-${theme}.png` })
			await zoom.focus()
			await page.keyboard.press("ArrowRight")
			await expect(items.locator("button").first()).toBeFocused()
			await page.keyboard.press("ArrowLeft")
			await expect(items).toHaveCount(0)
			await expect(zoom).toBeFocused()
			await page.keyboard.press("ArrowRight")
			await page.keyboard.press("Escape")
			await expect(items).toHaveCount(0)
			await expect(view).toBeVisible()
			await page.keyboard.press("Escape")
			await expect(page.locator(".menu--shell")).toHaveCount(0)
			await expect(page.locator("[data-shell-menu='view']")).toBeFocused()
		})
	}
}
