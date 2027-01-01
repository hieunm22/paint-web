import { expect, test, type Page } from "@playwright/test"
import {
	documentSize,
	openApp,
	openPicture,
	pixelOf,
	savePicture,
} from "./common"
import type { ImagePoint } from "./types"

interface BitmapSize {
	width: number
	height: number
}

/**
 * the page a fresh app opens with
 */
const PAGE = { width: 1152, height: 648 }

/**
 * the palette's red, which a swatch carries as its own label
 */
const RED = "#ED1C24"

/**
 * a picture past the side the windowed renderer takes over at
 */
const WIDE = { width: 4800, height: 400 }

/**
 * where the pencil is put down, in image pixels
 */
const TARGET = { x: 260, y: 150 }

/**
 * the bitmap of the layer the picture is drawn onto, in device pixels
 */
function surfaceBitmap(page: Page): Promise<BitmapSize> {
	return page
		.locator(".canvas__surface")
		.first()
		.evaluate(el => {
			const canvas = el as HTMLCanvasElement
			return { width: canvas.width, height: canvas.height }
		})
}

/**
 * steps the status bar zoom up to the asked-for level
 */
async function zoomTo(page: Page, percent: number): Promise<void> {
	await page
		.locator(".status-bar__zoom-label")
		.selectOption({ label: `${percent}%` })
}

/**
 * presses the pencil down on one image pixel and lifts it again
 */
async function dotAt(page: Page, at: ImagePoint, zoom: number) {
	const frame = await page.locator(".canvas__frame").boundingBox()
	if (!frame) throw new Error("the paper is not on screen")

	// the middle of the pixel, which a floor at the edge would round elsewhere
	const x = frame.x + (at.x + 0.5) * zoom
	const y = frame.y + (at.y + 0.5) * zoom
	await page.mouse.move(x, y)
	await page.mouse.down()
	await page.mouse.up()
}

test("a deep zoom keeps the picture layer down to what the viewport shows", async ({
	page,
}) => {
	await openApp(page)

	const whole = await surfaceBitmap(page)
	expect(whole).toEqual(PAGE)

	await zoomTo(page, 800)
	const windowed = await surfaceBitmap(page)

	// the whole page at 800% would be 9216 by 5184; a window is viewport sized
	expect(windowed.width).toBeLessThan(PAGE.width * 8)
	expect(windowed.height).toBeLessThan(PAGE.height * 8)
})

test("a picture wider than the limit is windowed at any zoom", async ({
	page,
}) => {
	await openApp(page)
	const base64 = await page.evaluate(async ({ height, width }) => {
		const canvas = document.createElement("canvas")
		canvas.width = width
		canvas.height = height
		canvas.getContext("2d")?.fillRect(0, 0, 1, 1)
		return canvas.toDataURL("image/png").split(",")[1]
	}, WIDE)

	await openPicture(page, Buffer.from(base64, "base64"), "wide.png")
	await expect(documentSize(page)).toHaveText(
		`${WIDE.width} x ${WIDE.height}px`,
	)

	// at 100% the paper alone would be 4800 pixels of canvas in the dom
	const windowed = await surfaceBitmap(page)
	expect(windowed.width).toBeLessThan(WIDE.width)
})

test("a stroke through the window lands on the pixel under the pointer", async ({
	page,
}) => {
	await openApp(page)
	await page.getByRole("button", { name: "Pencil", exact: true }).click()
	await page.locator(`.colors__swatch[title="${RED}"]`).click()
	await zoomTo(page, 800)

	// scroll far enough in that the window holds neither corner of the paper
	await page.locator(".canvas__viewport").evaluate(el => {
		el.scrollLeft = 1400
		el.scrollTop = 900
	})
	await dotAt(page, TARGET, 8)

	const saved = await savePicture(page)
	const [r, g, b] = await pixelOf(page, saved, TARGET.x, TARGET.y)
	expect([r, g, b]).toEqual([237, 28, 36])

	const elsewhere = await pixelOf(page, saved, TARGET.x + 40, TARGET.y + 40)
	expect(elsewhere.slice(0, 3)).toEqual([255, 255, 255])
})

test("rulers and pointer markers follow top-left paper, resize, zoom and scroll", async ({
	page,
}) => {
	await page.addInitScript(() => {
		localStorage.setItem(
			"paint-web",
			JSON.stringify({
				view: { showRuler: true, showGrid: false, showStatusBar: true },
			}),
		)
	})
	await openApp(page)
	const checkAlignment = async () => {
		const viewport = await page.locator(".canvas__viewport").boundingBox()
		const paper = await page.locator(".canvas__frame").boundingBox()
		const target = {
			x: Math.max(viewport!.x, paper!.x) + 100,
			y: Math.max(viewport!.y, paper!.y) + 100,
		}
		await page.mouse.move(target.x, target.y)
		await expect
			.poll(async () =>
				page.evaluate(() => {
					const paper = document.querySelector<HTMLElement>(".canvas__frame")!
					const box = paper.getBoundingClientRect()
					const horizontal = document.querySelector(".canvas__ruler--h line")!
					const vertical = document.querySelector(".canvas__ruler--v line")!
					return Math.max(
						Math.abs(
							horizontal.getBoundingClientRect().left -
								box.left -
								paper.clientLeft,
						),
						Math.abs(
							vertical.getBoundingClientRect().top - box.top - paper.clientTop,
						),
					)
				}),
			)
			.toBeLessThan(1)
		for (const axis of ["h", "v"]) {
			const marker = page.locator(`.canvas__ruler-marker--${axis}`)
			await expect(marker).toBeVisible()
			const expected = axis === "h" ? target.x : target.y
			await expect
				.poll(async () => {
					const box = await marker.boundingBox()
					const actual = axis === "h" ? box!.x : box!.y
					return Math.abs(actual - expected)
				})
				.toBeLessThanOrEqual(2)
		}
	}
	await zoomTo(page, 50)
	const checkTopLeft = async () => {
		const viewport = await page.locator(".canvas__viewport").boundingBox()
		const paper = await page.locator(".canvas__frame").boundingBox()
		expect(paper!.x - viewport!.x).toBe(6)
		expect(paper!.y - viewport!.y).toBe(6)
	}
	await checkTopLeft()
	await checkAlignment()
	await page.setViewportSize({ width: 1000, height: 720 })
	await checkTopLeft()
	await checkAlignment()
	await zoomTo(page, 200)
	await page.locator(".canvas__viewport").evaluate(el => {
		el.scrollLeft = 400
		el.scrollTop = 300
	})
	await checkAlignment()
})
