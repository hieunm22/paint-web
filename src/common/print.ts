import { MM_PER_INCH } from "common/constant"
import type { PrintLayout } from "types/common.types"
import type { Size } from "types/engine.types"
import type { PaperSize, PrintSetup } from "types/store.types"

const PAPER_SIZES: Record<PaperSize, Size> = {
	a4: { width: 210, height: 297 },
	letter: { width: 216, height: 279 },
}

const PAPER_CSS_NAMES: Record<PaperSize, string> = {
	a4: "A4",
	letter: "Letter",
}

const CSS_DPI = 96

const PRINT_RELEASE_MS = 1000

const HIDDEN_FRAME =
	"position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden"

const ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"]/g, match => ESCAPES[match] ?? match)
}

function naturalSize({ height, width }: Size): Size {
	return {
		width: (width / CSS_DPI) * MM_PER_INCH,
		height: (height / CSS_DPI) * MM_PER_INCH,
	}
}

export function printLayout(doc: Size, setup: PrintSetup): PrintLayout {
	const paper = PAPER_SIZES[setup.paper]
	const upright = setup.orientation === "portrait"
	const pageWidth = upright ? paper.width : paper.height
	const pageHeight = upright ? paper.height : paper.width
	const {
		bottom,
		left,
		right,
		top,
	} = setup.margins
	const boxWidth = Math.max(1, pageWidth - left - right)
	const boxHeight = Math.max(1, pageHeight - top - bottom)

	const natural = naturalSize(doc)
	const scale = setup.fit
		? Math.min(1, boxWidth / natural.width, boxHeight / natural.height)
		: Math.max(0, setup.scale) / 100
	const width = natural.width * scale
	const height = natural.height * scale

	return {
		pageWidth,
		pageHeight,
		boxX: left,
		boxY: top,
		boxWidth,
		boxHeight,
		width,
		height,
		x: setup.centerH ? Math.max(0, (boxWidth - width) / 2) : 0,
		y: setup.centerV ? Math.max(0, (boxHeight - height) / 2) : 0,
	}
}

function printDocument(
	src: string,
	layout: PrintLayout,
	setup: PrintSetup,
	title: string,
): string {
	const { margins } = setup
	const page = `${PAPER_CSS_NAMES[setup.paper]} ${setup.orientation}`

	return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
@page {
	size: ${page};
	margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
}
html, body { margin: 0; padding: 0; }
img {
	position: absolute;
	left: ${layout.x}mm;
	top: ${layout.y}mm;
	width: ${layout.width}mm;
	height: ${layout.height}mm;
	image-rendering: pixelated;
}
</style>
</head>
<body><img src="${escapeHtml(src)}" alt=""></body>
</html>`
}

function whenLoaded(image: HTMLImageElement): Promise<void> {
	if (image.complete) return Promise.resolve()

	return new Promise((resolve, reject) => {
		image.addEventListener("load", () => resolve(), { once: true })
		image.addEventListener(
			"error",
			() => reject(new Error("the sheet holds no picture")),
			{ once: true },
		)
	})
}

export function printImage(
	src: string,
	doc: Size,
	setup: PrintSetup,
	title: string,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const frame = document.createElement("iframe")
		frame.setAttribute("aria-hidden", "true")
		frame.style.cssText = HIDDEN_FRAME

		const release = () => {
			window.setTimeout(() => frame.remove(), PRINT_RELEASE_MS)
		}

		frame.addEventListener("load", () => {
			const view = frame.contentWindow
			const image = frame.contentDocument?.querySelector("img")
			if (!view || !image) {
				frame.remove()
				reject(new Error("the print frame stayed empty"))
				return
			}

			whenLoaded(image)
				.then(() => {
					view.addEventListener("afterprint", release, { once: true })
					view.focus()
					view.print()
					// a browser that never fires afterprint still gets tidied up
					release()
					resolve()
				})
				.catch(error => {
					frame.remove()
					reject(error)
				})
		})

		const layout = printLayout(doc, setup)
		frame.srcdoc = printDocument(src, layout, setup, title)
		document.body.append(frame)
	})
}
