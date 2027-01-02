import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	for (const theme of ["light", "dark"]) {
		test(`Windows 11 selection commands - ${language} - ${theme}`, async ({
			page,
		}) => {
			await page.addInitScript(theme => {
				localStorage.setItem(
					"paint-web",
					JSON.stringify({ uiStyle: "windows-11", theme }),
				)
			}, theme)
			await openApp(page, language)
			const toggle = page.locator(" .ribbon-split__bottom[data-keytip='SE']")
			await toggle.click()
			const menu = page.getByRole("menu")
			const labels =
				language === "en"
					? [
							"Rectangle",
							"Free-form",
							"Select all",
							"Invert selection",
							"Transparent selection",
							"Delete",
						]
					: [
							"Hình chữ nhật",
							"Tự do",
							"Chọn tất cả",
							"Đảo vùng chọn",
							"Vùng chọn trong suốt",
							"Xoá",
						]
			await expect(menu.locator(".menu__item-label")).toHaveText(labels)
			await expect(
				menu.locator(".menu__section-label, .menu__sep"),
			).toHaveCount(0)
			for (const index of [0, 1, 2, 3, 5]) {
				await expect(
					menu
						.locator(".menu__item")
						.nth(index)
						.locator(".menu__item-icon svg, .menu__item-icon i"),
				).toHaveCount(1)
			}
			await expect(menu.locator(".menu__item").nth(3)).toBeDisabled()
			await expect(menu.locator(".menu__item").nth(5)).toBeDisabled()
			await menu
				.getByRole("menuitemradio", { name: labels[1], exact: true })
				.click()
			await toggle.click()
			await expect(
				menu.getByRole("menuitemradio", { name: labels[1], exact: true }),
			).toBeChecked()
			await expect(
				menu.getByRole("menuitemradio", { name: labels[0], exact: true }),
			).not.toBeChecked()
			await menu.locator(".menu__item").nth(2).click()
			await toggle.click()
			await expect(menu.locator(".menu__item").nth(3)).toBeEnabled()
			await expect(menu.locator(".menu__item").nth(5)).toBeEnabled()
			const transparent = menu.getByRole("menuitemcheckbox", {
				name: labels[4],
				exact: true,
			})
			const checked = await transparent.isChecked()
			await transparent.click()
			await toggle.click()
			await expect(transparent).toBeChecked({ checked: !checked })
			await page.screenshot({
				path: `/tmp/paint-selection-${language}-${theme}.png`,
			})
			await menu.locator(".menu__item").nth(5).click()
			await toggle.click()
			await expect(menu.locator(".menu__item").nth(5)).toBeDisabled()
		})
	}
}
