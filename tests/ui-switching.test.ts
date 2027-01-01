import { expect, test } from "@playwright/test"
import { openApp, selectSetting } from "./common"

for (const language of ["en", "vi"]) {
	test(`switches both ways without navigation and preserves preferences - ${language}`, async ({
		page,
	}) => {
		let navigations = 0
		page.on("framenavigated", frame => {
			if (frame === page.mainFrame()) navigations++
		})
		await openApp(page, language)
		await expect(page.locator("html")).toHaveAttribute(
			"data-ui-style",
			"windows-10",
		)
		await page
			.getByRole("button", {
				name: language === "en" ? "Settings" : "Cài đặt",
				exact: true,
			})
			.click()
		await selectSetting(page, "settings-theme", "dark")
		const before = await page.evaluate(() =>
			JSON.parse(localStorage.getItem("paint-web")!),
		)
		const first = navigations
		await selectSetting(page, "settings-ui-style", "windows-10")
		expect(navigations).toBe(first)
		await selectSetting(page, "settings-ui-style", "windows-11")
		await expect(page.locator("html")).toHaveAttribute(
			"data-ui-style",
			"windows-11",
		)
		await expect(page.locator(".workspace")).toBeVisible()
		await expect(page.locator("[data-shell-menu='edit']")).toBeVisible()
		expect(navigations).toBe(first)
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
		await expect(page.locator(".title-bar__qat")).toHaveCount(1)
		await expect(page.locator(".canvas__frame")).toHaveCount(1)
		await expect(page.getByRole("dialog")).toBeVisible()
		const after = await page.evaluate(() =>
			JSON.parse(localStorage.getItem("paint-web")!),
		)
		expect(after).toEqual({ ...before, uiStyle: "windows-11" })
		await expect(page.locator("#settings-ui-style")).toHaveAttribute(
			"value",
			"windows-11",
		)
		await selectSetting(page, "settings-ui-style", "windows-10")
		await expect(page.locator("html")).toHaveAttribute(
			"data-ui-style",
			"windows-10",
		)
		await expect(
			page.getByRole("tab", {
				name: language === "en" ? "Home" : "Trang chủ",
				exact: true,
			}),
		).toBeVisible()
		await expect(page.locator(".workspace")).toHaveClass(
			"workspace workspace--classic",
		)
		await expect(page.getByRole("dialog")).toBeVisible()
		await expect(page.locator("#settings-ui-style")).toHaveAttribute(
			"value",
			"windows-10",
		)
		await page.locator(".dialog__footer button").click()
		await expect(page.getByRole("dialog")).toHaveCount(0)
		expect(navigations).toBe(first)
	})
}

for (const style of ["windows-10", "windows-11"]) {
	test(`switch preserves dirty pixels and editable text without a leave prompt - ${style}`, async ({
		page,
	}) => {
		await page.addInitScript(style => {
			if (!localStorage.getItem("paint-web")) {
				localStorage.setItem("paint-web", JSON.stringify({ uiStyle: style }))
			}
		}, style)
		await openApp(page)
		await page.getByRole("button", { name: "Pencil", exact: true }).click()
		const frame = await page.locator(".canvas__frame").boundingBox()
		await page.mouse.move(frame!.x + 20, frame!.y + 20)
		await page.mouse.down()
		await page.mouse.move(frame!.x + 100, frame!.y + 50, { steps: 8 })
		await page.mouse.up()
		await expect(page).toHaveTitle(/^\*/)
		expect(
			await page.evaluate(() => {
				const event = new Event("beforeunload", { cancelable: true })
				return window.dispatchEvent(event)
			}),
		).toBe(false)
		await page.getByRole("button", { name: "Text", exact: true }).click()
		const textFrame = await page.locator(".canvas__frame").boundingBox()
		await page.mouse.click(textFrame!.x + 150, textFrame!.y + 80)
		await page.keyboard.type("Unsaved draft")
		await expect(page.locator(".canvas__text")).toHaveValue("Unsaved draft")
		const canvas = await page
			.locator(".canvas__surface")
			.first()
			.elementHandle()
		const pixels = await canvas!.evaluate(node =>
			(node as HTMLCanvasElement).toDataURL(),
		)
		const text = await page.locator(".canvas__text").elementHandle()
		const prompts: string[] = []
		page.on("dialog", async dialog => {
			prompts.push(dialog.type())
			await dialog.dismiss()
		})
		await page.getByRole("button", { name: "Settings", exact: true }).click()
		await selectSetting(
			page,
			"settings-ui-style",
			style === "windows-10" ? "windows-11" : "windows-10",
		)
		await expect(page.locator("html")).toHaveAttribute(
			"data-ui-style",
			style === "windows-10" ? "windows-11" : "windows-10",
		)
		expect(prompts).toEqual([])
		await expect(page).toHaveTitle(/^\*/)
		expect(await canvas!.evaluate(node => node.isConnected)).toBe(true)
		expect(await text!.evaluate(node => node.isConnected)).toBe(true)
		expect(
			await canvas!.evaluate(node => (node as HTMLCanvasElement).toDataURL()),
		).toBe(pixels)
		await expect(page.locator(".canvas__text")).toHaveValue("Unsaved draft")
		await expect(page.getByRole("dialog")).toBeVisible()
		await page.locator(".dialog__footer button").click()
		await page.locator(".canvas__text").fill("Continue editing after switching")
		await expect(page.locator(".canvas__text")).toHaveValue(
			"Continue editing after switching",
		)
		expect(
			await page.evaluate(() => {
				const event = new Event("beforeunload", { cancelable: true })
				return window.dispatchEvent(event)
			}),
		).toBe(false)
	})

	test(`storage failure leaves the current interface usable - ${style}`, async ({
		page,
	}) => {
		await page.addInitScript(style => {
			localStorage.setItem("paint-web", JSON.stringify({ uiStyle: style }))
		}, style)
		await openApp(page)
		await page.getByRole("button", { name: "Settings", exact: true }).click()
		await page.evaluate(() => {
			Storage.prototype.setItem = () => {
				throw new DOMException("Storage unavailable", "QuotaExceededError")
			}
		})
		await selectSetting(
			page,
			"settings-ui-style",
			style === "windows-10" ? "windows-11" : "windows-10",
		)
		await expect(page.getByRole("alert")).toBeVisible()
		await expect(page.locator("#settings-ui-style")).toHaveAttribute(
			"value",
			style,
		)
		await expect(page.locator("#settings-ui-style")).toBeEnabled()
		await expect(page.locator("html")).toHaveAttribute("data-ui-style", style)
		await page.keyboard.press("Escape")
		await expect(page.getByRole("dialog")).toHaveCount(0)
	})
}

for (const theme of ["light", "dark"]) {
	for (const language of ["en", "vi"]) {
		test(`Win11 toolbar, menus and settings remain usable - ${theme} - ${language}`, async ({
			page,
		}) => {
			const errors: string[] = []
			page.on("pageerror", error => errors.push(error.message))
			await page.addInitScript(
				({ language, theme }) => {
					localStorage.setItem(
						"paint-web",
						JSON.stringify({ theme, language, uiStyle: "windows-11" }),
					)
				},
				{ theme, language },
			)
			await openApp(page, language)
			await expect(page.locator(".shape-gallery")).toBeVisible()
			await expect(page.locator(".image-tools")).toBeVisible()
			await page.locator("[data-shell-menu='edit']").focus()
			await page.keyboard.press("ArrowDown")
			await expect(page.locator(".menu--shell")).toBeVisible()
			await page.keyboard.press("Escape")
			await expect(page.locator("[data-shell-menu='edit']")).toBeFocused()
			await page.locator("[data-shell-menu='view']").click()
			await expect(page.locator(".ribbon__view-options")).toBeVisible()
			await page.keyboard.press("Escape")
			await page.locator(".ribbon__tab--file").focus()
			await page.keyboard.press("ArrowDown")
			await expect(page.locator(".file-menu")).toBeVisible()
			await expect(page.locator(".file-menu__item").first()).toBeFocused()
			await page.keyboard.press("Escape")
			await page
				.getByRole("button", {
					name: language === "en" ? "Settings" : "Cài đặt",
					exact: true,
				})
				.click()
			await expect(page.locator("#settings-ui-style")).toHaveAttribute(
				"value",
				"windows-11",
			)
			await page.setViewportSize({ width: 375, height: 667 })
			await expect(page.locator("#settings-ui-style")).toBeInViewport()
			expect(errors).toEqual([])
		})
	}
}
