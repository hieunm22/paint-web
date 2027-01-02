import { expect, test } from "@playwright/test"
import { openApp } from "./common"

for (const language of ["en", "vi"]) {
	test(`switch Windows 11 menus by hover - ${language}`, async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem(
				"paint-web",
				JSON.stringify({ uiStyle: "windows-11" }),
			)
		})
		await openApp(page, language)
		const file = page.locator("[data-shell-menu='file']")
		const edit = page.locator("[data-shell-menu='edit']")
		const view = page.locator("[data-shell-menu='view']")
		const fileMenu = page.locator(".file-menu")
		const viewMenu = page.locator(".view-menu")
		const shellMenus = page.locator(".menu--shell")

		for (const button of [file, edit, view]) {
			await button.hover()
			await expect(button).toHaveAttribute("aria-expanded", "false")
		}
		await file.click()
		await expect(fileMenu).toBeVisible()
		for (const button of [edit, view, file, view, edit, file]) {
			await button.hover()
			await expect(button).toHaveAttribute("aria-expanded", "true")
			for (const other of [file, edit, view]) {
				if (other === button) continue
				await expect(other).toHaveAttribute("aria-expanded", "false")
			}
		}
		await view.hover()
		await viewMenu.locator(".view-menu__zoom button").first().hover()
		await expect(page.locator(".view-menu__zoom-items")).toBeVisible()
		await edit.hover()
		await expect(page.locator(".view-menu__zoom-items")).toHaveCount(0)
		await expect(fileMenu).toHaveCount(0)
		await expect(shellMenus).toHaveCount(1)
		await page.keyboard.press("Escape")
		await expect(shellMenus).toHaveCount(0)
		await expect(edit).toBeFocused()
		await view.hover()
		await expect(viewMenu).toHaveCount(0)
		await view.click()
		await expect(viewMenu).toBeVisible()
		await page
			.locator(".canvas__viewport")
			.click({ position: { x: 300, y: 300 } })
		await expect(viewMenu).toHaveCount(0)
		await file.hover()
		await expect(fileMenu).toHaveCount(0)
	})
}
