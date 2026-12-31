import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"
import { openApp, openPicture, primaryKey } from "./common"

test("Save remembers a successful Save as across new pictures and reloads", async ({
	page,
}) => {
	await openApp(page)
	const primary = await primaryKey(page)
	const saveShortcut = `${primary}+s`
	const saveAsShortcut = `${primary}+Shift+s`

	const firstDownload = page.waitForEvent("download")
	await page.keyboard.press(saveShortcut)
	const png = await firstDownload
	expect(png.suggestedFilename()).toMatch(/\.png$/)
	const pngPath = await png.path()
	const pngBytes = await readFile(pngPath)

	await page.keyboard.press(saveAsShortcut)
	const dialog = page.getByRole("dialog")
	await dialog.locator("select").selectOption("jpeg")
	const saveAsDownload = page.waitForEvent("download")
	await dialog.getByRole("button", { name: "OK", exact: true }).click()
	const jpeg = await saveAsDownload
	expect(jpeg.suggestedFilename()).toMatch(/\.jpg$/)
	const jpegPath = await jpeg.path()
	const jpegBytes = await readFile(jpegPath)
	const jpegHeader = [...jpegBytes.subarray(0, 3)]
	expect(jpegHeader).toEqual([0xff, 0xd8, 0xff])

	for (const action of ["same", "new", "reload"]) {
		if (action === "new") {
			await page.getByRole("button", { name: "File", exact: true }).click()
			await page.getByRole("button", { name: /^New\b/ }).click()
			await expect(page).toHaveTitle("Untitled - Paint web")
		}
		if (action === "reload") {
			await page.reload()
			await expect(page.locator(".ribbon__content")).toBeVisible()
		}
		const nextDownload = page.waitForEvent("download")
		await page.keyboard.press(saveShortcut)
		const next = await nextDownload
		expect(next.suggestedFilename()).toMatch(/\.jpg$/)
	}

	await openPicture(page, pngBytes, "opened.png")
	const openedDownload = page.waitForEvent("download")
	await page.keyboard.press(saveShortcut)
	const opened = await openedDownload
	expect(opened.suggestedFilename()).toBe("opened.png")

	await page.getByRole("button", { name: "File", exact: true }).click()
	await page.getByRole("button", { name: /^New\b/ }).click()
	await expect(page).toHaveTitle("Untitled - Paint web")
	const newDownload = page.waitForEvent("download")
	await page.keyboard.press(saveShortcut)
	const newPicture = await newDownload
	expect(newPicture.suggestedFilename()).toMatch(/\.jpg$/)
})

for (const failure of ["AbortError", "NotAllowedError"]) {
	test(`a picker ${failure} does not replace the saved preference`, async ({
		page,
	}) => {
		await openApp(page)
		await page.addInitScript(errorName => {
			const settings = JSON.stringify({ saveFormat: "webp" })
			localStorage.setItem("paint-web", settings)
			Object.defineProperty(window, "showSaveFilePicker", {
				value: () => {
					const error = new DOMException("test picker", errorName)
					return Promise.reject(error)
				},
				configurable: true,
			})
		}, failure)
		await page.reload()
		const primary = await primaryKey(page)
		const saveAsShortcut = `${primary}+Shift+s`
		await page.keyboard.press(saveAsShortcut)
		const dialog = page.getByRole("dialog")
		await dialog.locator("select").selectOption("jpeg")
		await dialog.getByRole("button", { name: "OK", exact: true }).click()
		await expect(dialog).not.toBeVisible()

		await page.keyboard.press(saveAsShortcut)
		await expect(dialog.locator("select")).toHaveValue("webp")
		const savedFormat = await page.evaluate(() => {
			const stored = localStorage.getItem("paint-web") ?? "{}"
			const settings = JSON.parse(stored)
			return settings.saveFormat
		})
		expect(savedFormat).toBe("webp")
	})
}
