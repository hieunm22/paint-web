import { EMPTY_SIZE } from "common/constant"
import type { Surface } from "engine/Surface"
import type { EmptyVoid } from "types/common.types"
import type { HistoryLabel, Size } from "types/engine.types"
import type { Rect } from "types/store.types"

/**
 * one undo step over part of the bitmap, as it was before the stroke
 */
interface HistoryTiles {
	label: HistoryLabel
	kind: "tiles"
	/**
	 * the document size the tile grid was cut against
	 */
	docSize: Size
	tiles: Map<number, ImageData>
}

/**
 * one undo step over the whole bitmap, which a size change has to record
 */
interface HistoryFull {
	label: HistoryLabel
	kind: "full"
	/**
	 * the picture as it was, carrying the size to go back to
	 */
	image: ImageData
	/**
	 * the color mode as it was, going back with the pixels
	 */
	monochrome: boolean
}

type HistoryEntry = HistoryTiles | HistoryFull

const TILE = 256
const LIMIT = 50

/**
 * 50 steps of 1920x1080 would cost 415 MB. only a change of size falls back to
 * a full one
 */
export class History {
	private undoStack: HistoryEntry[] = []
	private redoStack: HistoryEntry[] = []
	private backup = new Map<number, ImageData>()
	/**
	 * the document size the pending backup was cut against
	 */
	private cutAt: Size = EMPTY_SIZE

	constructor(
		private surface: Surface,
		private onChange: EmptyVoid,
		/**
		 * a full step restored the picture at another size and color mode.
		 */
		private onRestore: (size: Size, monochrome: boolean) => boolean,
	) {}

	get canUndo(): boolean {
		return this.undoStack.length > 0
	}

	get canRedo(): boolean {
		return this.redoStack.length > 0
	}

	/**
	 * undo choices, newest first. the bitmap data remains private to History
	 */
	get undoLabels(): HistoryLabel[] {
		return [...this.undoStack].reverse().map(m => m.label)
	}

	/**
	 * redo choices, next first. the bitmap data remains private to History
	 */
	get redoLabels(): HistoryLabel[] {
		return [...this.redoStack].reverse().map(m => m.label)
	}

	/**
	 * true once the current gesture has snapshotted something
	 */
	get hasPending(): boolean {
		return this.backup.size > 0
	}

	beginStroke() {
		this.backup.clear()
		this.cutAt = this.surface.documentSize
	}

	/**
	 * a tool calls this before writing to an area; the first call wins
	 */
	touch(rect: Rect) {
		if (!this.backup.size) this.cutAt = this.surface.documentSize

		for (const id of this.tilesIn(rect, this.cutAt)) {
			if (this.backup.has(id)) continue

			const data = this.readTile(id, this.cutAt)
			if (data) this.backup.set(id, data)
		}
	}

	/**
	 * pushes the gesture as one step. returns false when nothing changed
	 */
	commitStroke(label: HistoryLabel): boolean {
		if (!this.backup.size) return false

		this.push({
			label,
			kind: "tiles",
			docSize: this.cutAt,
			tiles: this.backup,
		})
		this.backup = new Map()
		return true
	}

	/**
	 * the tile grid of every other step belongs to one size of paper
	 */
	pushFull(label: HistoryLabel, image: ImageData, monochrome: boolean) {
		this.push({ label, kind: "full", image, monochrome })
	}

	cancelStroke() {
		this.backup.clear()
	}

	/**
	 * puts the snapshotted pixels back and drops the stroke. this is Escape on
	 * a floating selection, which never becomes a step of its own.
	 */
	rollbackStroke() {
		for (const [id, data] of this.backup) this.writeTile(id, data, this.cutAt)
		this.backup.clear()
	}

	undo(): boolean {
		const entry = this.undoStack.pop()
		if (!entry) return false

		this.redoStack.push(this.swap(entry))
		this.onChange()
		return true
	}

	redo(): boolean {
		const entry = this.redoStack.pop()
		if (!entry) return false

		this.undoStack.push(this.swap(entry))
		this.onChange()
		return true
	}

	/**
	 * nothing on the stacks describes it any more
	 */
	clear() {
		this.undoStack = []
		this.redoStack = []
		this.backup.clear()
		this.onChange()
	}

	private push(entry: HistoryEntry) {
		this.undoStack.push(entry)
		if (this.undoStack.length > LIMIT) this.undoStack.shift()
		// a new branch invalidates everything that was undone
		this.redoStack.length = 0
		this.onChange()
	}

	/**
	 * restores an entry and returns the pixels it replaced, ready to go back
	 */
	private swap(entry: HistoryEntry): HistoryEntry {
		return entry.kind === "full" ? this.swapFull(entry) : this.swapTiles(entry)
	}

	private swapTiles(entry: HistoryTiles): HistoryTiles {
		const tiles = new Map<number, ImageData>()

		for (const [id, data] of entry.tiles) {
			const current = this.readTile(id, entry.docSize)
			if (current) tiles.set(id, current)
			this.writeTile(id, data, entry.docSize)
		}

		return { ...entry, tiles }
	}

	private swapFull(entry: HistoryFull): HistoryFull {
		const { height, width } = this.surface.documentSize
		const current = this.surface.readRegion({ x: 0, y: 0, w: width, h: height })
		if (!current) return entry

		this.surface.restoreDocument(entry.image)
		const was = this.onRestore(this.surface.documentSize, entry.monochrome)
		return { ...entry, image: current, monochrome: was }
	}

	private colsOf(doc: Size): number {
		return Math.max(1, Math.ceil(doc.width / TILE))
	}

	private tilesIn(rect: Rect, doc: Size): number[] {
		const cols = this.colsOf(doc)
		const x0 = Math.max(0, Math.floor(rect.x / TILE))
		const y0 = Math.max(0, Math.floor(rect.y / TILE))
		const x1 = Math.min(cols - 1, Math.floor((rect.x + rect.w - 1) / TILE))
		const rows = Math.max(1, Math.ceil(doc.height / TILE))
		const y1 = Math.min(rows - 1, Math.floor((rect.y + rect.h - 1) / TILE))

		const ids: number[] = []
		for (let ty = y0; ty <= y1; ty++) {
			for (let tx = x0; tx <= x1; tx++) ids.push(ty * cols + tx)
		}
		return ids
	}

	/**
	 * edge tiles are cut short rather than padded past the document
	 */
	private tileRect(id: number, doc: Size): Rect | null {
		const cols = this.colsOf(doc)
		const x = (id % cols) * TILE
		const y = Math.floor(id / cols) * TILE
		const w = Math.min(TILE, doc.width - x)
		const h = Math.min(TILE, doc.height - y)
		if (w <= 0 || h <= 0) return null

		return { x, y, w, h }
	}

	private readTile(id: number, doc: Size): ImageData | null {
		const rect = this.tileRect(id, doc)
		return rect ? this.surface.readRegion(rect) : null
	}

	private writeTile(id: number, data: ImageData, doc: Size) {
		const rect = this.tileRect(id, doc)
		if (rect) this.surface.writeRegion(data, rect.x, rect.y)
	}
}
