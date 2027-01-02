import { EDGE_GAP } from "common/constant"
import type { MenuPosition } from "./types"

interface Viewport {
	width: number
	height: number
}

/**
 * places a menu under its anchor, flipping or shifting it to stay on screen.
 * pure, which makes the flip logic unit testable without a DOM.
 */
export function placeMenu(
	anchor: Pick<DOMRect, "top" | "bottom" | "left">,
	menu: Pick<DOMRect, "width" | "height">,
	viewport: Viewport,
): MenuPosition {
	let left = anchor.left
	let top = anchor.bottom

	if (left + menu.width > viewport.width - EDGE_GAP) {
		left = Math.max(EDGE_GAP, viewport.width - menu.width - EDGE_GAP)
	}

	// flip above the anchor
	if (top + menu.height > viewport.height - EDGE_GAP) {
		top = Math.max(EDGE_GAP, anchor.top - menu.height)
	}

	return { top, left }
}

/**
 * a plain item, one of a set that drops the others, or a switch that stands
 * on its own. the mark drawn beside it is the same; what it means is not.
 */
export function menuItemRole(checked?: boolean, radio?: boolean): string {
	if (checked === undefined) return "menuitem"

	return radio ? "menuitemradio" : "menuitemcheckbox"
}

/**
 * a submenu opens beside its row and flips left when the right edge is too close
 */
export function placeSubmenu(
	anchor: Pick<DOMRect, "top" | "left" | "right">,
	menu: Pick<DOMRect, "width" | "height">,
	viewport: Viewport,
): MenuPosition {
	const right = viewport.width - menu.width - EDGE_GAP
	const bottom = viewport.height - menu.height - EDGE_GAP
	const left = anchor.right <= right ? anchor.right : anchor.left - menu.width
	return {
		top: Math.max(EDGE_GAP, Math.min(anchor.top, bottom)),
		left: Math.max(EDGE_GAP, Math.min(left, right)),
	}
}
