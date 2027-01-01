import { expect, test, type Page } from "@playwright/test"
import { selectSetting } from "./common"

/**
 * the hashed bundle, which is what a hand written precache list cannot name
 */
const BUNDLE = /^\/assets\/index-.+\.js$/

/**
 * the paths the worker holds, read back from the cache it filled
 */
function cached(page: Page): Promise<string[]> {
	return page.evaluate(async () => {
		const names = await caches.keys()
		const paths: string[] = []

		for (const name of names) {
			const cache = await caches.open(name)
			const requests = await cache.keys()
			paths.push(...requests.map(request => new URL(request.url).pathname))
		}
		return paths
	})
}

/**
 * the worker installs on the first load and claims the page from there
 */
async function install(page: Page): Promise<void> {
	await page.goto("/")
	await page.evaluate(() => navigator.serviceWorker.ready)
	await expect(page.locator(".ribbon__content")).toBeVisible()
}

test("one visit is enough to precache the bundle", async ({ page }) => {
	await install(page)

	const paths = await cached(page)
	expect(paths).toContain("/")
	expect(paths.some(path => BUNDLE.test(path))).toBe(true)
})

test("a reload with the network off still opens the editor", async ({
	context,
	page,
}) => {
	await install(page)
	await context.setOffline(true)
	await page.reload()

	await expect(page.locator(".ribbon__content")).toBeVisible()
	await expect(page.locator(".canvas__surface").first()).toBeVisible()
})

test("a new tab opens offline after that one visit", async ({
	context,
	page,
}) => {
	await install(page)
	await context.setOffline(true)

	const second = await context.newPage()
	await second.goto("/")
	await expect(second.locator(".ribbon__content")).toBeVisible()
})

test("both interfaces remain available when switching offline", async ({
	context,
	page,
}) => {
	await install(page)
	await context.setOffline(true)
	await page.getByRole("button", { name: "Pencil", exact: true }).click()
	const frame = await page.locator(".canvas__frame").boundingBox()
	await page.mouse.move(frame!.x + 40, frame!.y + 40)
	await page.mouse.down()
	await page.mouse.move(frame!.x + 140, frame!.y + 90, { steps: 8 })
	await page.mouse.up()
	await expect(page).toHaveTitle(/^\*/)
	const canvas = await page.locator(".canvas__surface").first().elementHandle()
	const pixels = await canvas!.evaluate(node =>
		(node as HTMLCanvasElement).toDataURL(),
	)
	for (const uiStyle of ["windows-11", "windows-10"]) {
		await page.getByRole("button", { name: "Settings", exact: true }).click()
		await selectSetting(page, "settings-ui-style", uiStyle)
		await expect(page.locator("html")).toHaveAttribute("data-ui-style", uiStyle)
		await expect(page.locator(".ribbon__content")).toBeVisible()
		await expect(page.locator(".canvas__surface").first()).toBeVisible()
		expect(await canvas!.evaluate(node => node.isConnected)).toBe(true)
		expect(
			await canvas!.evaluate(node => (node as HTMLCanvasElement).toDataURL()),
		).toBe(pixels)
		await expect(page).toHaveTitle(/^\*/)
		await expect(page.getByRole("dialog")).toBeVisible()
		await page.locator(".dialog__footer button").click()
	}
})
