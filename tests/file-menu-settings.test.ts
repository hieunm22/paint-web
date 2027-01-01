import { expect, test, type Page } from "@playwright/test"
import { documentSnapshot, openApp, selectSetting } from "./common"

async function seedRecents(page: Page, count: number) {
	await page.evaluate(async count => {
		const modulePath = "/src/common/recents.ts"
		const { rememberRecent } = await import(modulePath)
		const canvas = document.createElement("canvas")
		canvas.width = 64
		canvas.height = 64
		const context = canvas.getContext("2d")!
		context.fillStyle = "#0078d4"
		context.fillRect(0, 0, 64, 64)
		for (let index = 0; index < count; index++) {
			await rememberRecent({
				name: `picture-${index + 1}.png`,
				format: "png",
				openedAt: Date.UTC(2020, 0, 10, 12) - index * 86400000,
				thumbnail: canvas.toDataURL(),
				handle: null,
			})
		}
	}, count)
}

for (const language of ["en", "vi"]) {
	test(`Recent pictures scroll within the command height - ${language}`, async ({
		page,
	}) => {
		await openApp(page, language)
		await page.locator(".ribbon__tab--file").click()
		const menu = page.locator(".file-menu")
		const initial = await menu.boundingBox()
		await page.keyboard.press("Escape")
		await seedRecents(page, 9)
		await page.locator(".ribbon__tab--file").click()
		await expect(page.locator(".file-menu__recent-item")).toHaveCount(9)
		expect((await menu.boundingBox())!.height).toBe(initial!.height)
		const panel = page.locator(".file-menu__right")
		expect(await panel.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(
			true,
		)
		await page.locator(".file-menu__recent-open").last().focus()
		expect(await panel.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
		expect((await menu.boundingBox())!.height).toBe(initial!.height)
		const checker = await page
			.locator(".file-menu__thumb")
			.first()
			.evaluate(el => getComputedStyle(el).backgroundImage)
		expect(checker).toContain("rgb(244, 244, 244)")
		await page.keyboard.press("Escape")
		await page
			.getByRole("button", {
				name: language === "en" ? "Settings" : "Cài đặt",
				exact: true,
			})
			.click()
		await selectSetting(page, "settings-theme", "dark")
		await page.keyboard.press("Escape")
		await page.locator(".ribbon__tab--file").click()
		expect(
			await page
				.locator(".file-menu__thumb")
				.first()
				.evaluate(el => getComputedStyle(el).backgroundImage),
		).toBe(checker)
	})
}

test("About and Settings use adjacent toolbar icons and language changes persist", async ({
	page,
}) => {
	await page.goto("/")
	const before = await documentSnapshot(page)
	await page.locator(".ribbon__tab--file").click()
	await expect(
		page
			.locator(".file-menu")
			.getByRole("button", { name: "About Paint web", exact: true }),
	).toHaveCount(0)
	await expect(
		page
			.locator(".file-menu")
			.getByRole("button", { name: "Settings", exact: true }),
	).toHaveCount(0)
	await page.keyboard.press("Escape")
	const about = page.locator(".title-bar__actions button:first-child")
	const settingsButton = page.locator(".title-bar__actions button:last-child")
	await expect(about).toHaveText("")
	await expect(settingsButton).toHaveText("")
	await expect(about).toHaveAttribute("title", "About Paint web")
	await expect(settingsButton).toHaveAttribute("title", "Settings")
	expect(
		await about.evaluate(
			element =>
				element.nextElementSibling?.getAttribute("aria-label") === "Settings",
		),
	).toBe(true)
	await about.focus()
	await page.keyboard.press("Enter")
	await expect(
		page.getByRole("dialog", { name: "About Paint web", exact: true }),
	).toBeVisible()
	await page.keyboard.press("Escape")
	await expect(about).toBeFocused()
	await page.locator(".title-bar__actions button:last-child").click()
	const settings = page.getByRole("dialog", { name: "Settings", exact: true })
	await expect(settings).toBeVisible()
	await selectSetting(page, "settings-language", "vi")
	await expect(page.locator("html")).toHaveAttribute("lang", "vi")
	await expect(
		page.getByRole("dialog", { name: "Cài đặt", exact: true }),
	).toBeVisible()
	expect((await documentSnapshot(page)).pixels).toEqual(before.pixels)
	await page.reload()
	await expect(page.locator("html")).toHaveAttribute("lang", "vi")
	await page.getByRole("button", { name: "Cài đặt", exact: true }).click()
	const language = page.getByRole("combobox", { name: "Ngôn ngữ", exact: true })
	await expect(language).toHaveAttribute("value", "vi")
	await selectSetting(page, "settings-language", "en")
	await expect(page.locator("html")).toHaveAttribute("lang", "en")
})

test("Settings keyboard navigation does not commit text being edited", async ({
	page,
}) => {
	await openApp(page)
	await page.getByRole("button", { name: "Text", exact: true }).click()
	const frame = await page.locator(".canvas__frame").boundingBox()
	await page.mouse.click(frame!.x + 50, frame!.y + 50)
	await page.keyboard.type("Draft")
	await expect(page.locator(".canvas__text")).toHaveValue("Draft")
	const before = await documentSnapshot(page)
	await page.getByRole("button", { name: "Settings", exact: true }).click()
	await selectSetting(page, "settings-theme", "dark")
	await page.locator("#settings-theme").focus()
	await page.keyboard.press("Tab")
	await expect(page.locator("#settings-ui-style")).toBeFocused()
	await expect(page.locator(".status-bar__cell").nth(3)).toContainText("KB")
	await page.keyboard.press("Escape")
	await expect(page.getByRole("dialog")).toHaveCount(0)
	await expect(page.locator(".canvas__text")).toHaveValue("Draft")
	expect(await documentSnapshot(page)).toEqual(before)
})
