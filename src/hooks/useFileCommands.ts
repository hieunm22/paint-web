import { useMemo } from "react"
import { CAN_SAVE_IN_PLACE, MAX_DIMENSION, MIME_TYPES } from "common/constant"
import {
	activeHandle,
	deferOpen,
	setActiveHandle,
	takeDeferredOpen,
} from "common/fileSession"
import {
	downloadBlob,
	ensurePermission,
	pickImageFile,
	pickSaveTarget,
	writeFile,
} from "common/fileSystem"
import {
	formatOfMime,
	isReadOnlyImage,
	stemOf,
	withExtension,
} from "common/format"
import { printImage } from "common/print"
import { rememberRecent } from "common/recents"
import { readSettings, writeSettings } from "common/settings"
import { documentName } from "store/common"
import { fitsCanvas } from "engine/canvasLimit"
import {
	decodeImage,
	encodeImage,
	imageObjectUrl,
	isAnimatedGif,
	thumbnailDataUrl,
} from "engine/codec"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppStore } from "store/hooks"
import { translate } from "locales/translate"
import {
	documentOpened,
	documentSaved,
	resetDocument,
} from "store/slices/docSlice"
import {
	closeBackstage,
	closeDialog,
	confirmDiscard,
	showToast,
} from "store/slices/uiSlice"
import type { EmptyVoid, PickedFile, RecentEntry } from "types/common.types"
import type { ImageFormat } from "types/store.types"

interface SaveOptions {
	/**
	 * overrides the document name, as the Save As dialog lets the user do
	 */
	fileName?: string
	/**
	 * jpeg and webp only, 0 to 1
	 */
	quality?: number
}

/**
 * every File command in one object, shared by the backstage, QAT and dialogs
 */
interface FileCommands {
	newDocument: EmptyVoid
	openDocument: () => Promise<void>
	openPicked: (picked: PickedFile) => Promise<void>
	openRecent: (entry: RecentEntry) => Promise<void>
	/**
	 * false when the save did not happen, which cancels whatever waited on it
	 */
	save: () => Promise<boolean>
	saveAs: (format: ImageFormat, options?: SaveOptions) => Promise<boolean>
	copyImage: () => Promise<void>
	/**
	 * hands the picture to the browser's print dialog on its own sheet
	 */
	print: () => Promise<void>
	/**
	 * a frame straight off the camera, taken like a file that was opened
	 */
	openCapture: (blob: Blob) => Promise<void>
	/**
	 * the selected pixels, or the whole picture when nothing is picked
	 */
	copySelection: () => Promise<void>
	cutSelection: () => Promise<void>
	pasteImage: () => Promise<void>
	pasteBlob: (blob: Blob) => Promise<void>
	/**
	 * a picture off disk, stamped like a clipboard paste
	 */
	pasteFrom: () => Promise<void>
	exit: EmptyVoid
	/**
	 * runs whatever the discard dialog was holding back
	 */
	resume: EmptyVoid
	cancelPending: EmptyVoid
}

const THUMBNAIL = 64

const CLOSE_GRACE = 300

export function useFileCommands(): FileCommands {
	const dispatch = useAppDispatch()
	const store = useAppStore()

	return useMemo(() => {
		const toast = (key: string) => void dispatch(showToast(key))

		const remember = (
			name: string,
			format: ImageFormat,
			handle: FileSystemFileHandle | null,
			source: ImageData | ImageBitmap,
		) => {
			if (!handle) return

			void rememberRecent({
				name,
				format,
				openedAt: Date.now(),
				thumbnail: thumbnailDataUrl(source, THUMBNAIL),
				handle,
			})
		}

		const snapshot = () => {
			const image = paint.readDocument()
			if (!image) throw new Error("no document")

			return image
		}

		const applyNew = () => {
			const settings = readSettings()
			const size = settings.pageSize
			paint.newDocument(size)
			setActiveHandle(null)
			dispatch(resetDocument({ ...size, format: settings.saveFormat }))
			dispatch(closeBackstage())
		}

		const applyOpen = async ({ file, handle }: PickedFile) => {
			try {
				if (await isAnimatedGif(file)) toast("toast.file.gif-flattened")

				const bitmap = await decodeImage(file)
				const { height, width } = bitmap
				if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
					bitmap.close()
					toast("toast.file.too-large")
					return
				}
				if (!fitsCanvas({ width, height })) {
					bitmap.close()
					toast("toast.file.over-canvas-limit")
					return
				}

				paint.loadImage(bitmap)
				const format = formatOfMime(file.type)
				// save would write png bytes over the heic file; save as asks first
				const fsHandle = isReadOnlyImage(file) ? null : handle
				setActiveHandle(fsHandle)
				dispatch(
					documentOpened({
						width,
						height,
						fileName: file.name,
						format,
						savedAt: file.lastModified || null,
					}),
				)
				dispatch(closeBackstage())
				remember(file.name, format, handle, bitmap)
				bitmap.close()
			} catch {
				toast("toast.file.open-failed")
			}
		}

		const openPicked = async (picked: PickedFile) => {
			if (!store.getState().doc.isDirty) {
				await applyOpen(picked)
				return
			}

			deferOpen(picked)
			dispatch(confirmDiscard("load"))
		}

		const saveToTarget = async (
			format: ImageFormat,
			options: SaveOptions = {},
		) => {
			const { fileName } = store.getState().doc
			const stem =
				stemOf(options.fileName || fileName) ||
				translate("document.name.untitled")
			const name = withExtension(stem, format)

			try {
				const handle = await pickSaveTarget(name, format)
				// a browser with a picker and no handle means the user dismissed it
				if (!handle && CAN_SAVE_IN_PLACE) return false

				const image = snapshot()
				const blob = await encodeImage(image, format, options.quality)

				if (handle) {
					await writeFile(handle, blob)
					setActiveHandle(handle)
					dispatch(documentSaved({ fileName: handle.name, format }))
					remember(handle.name, format, handle, image)
					return true
				}

				downloadBlob(blob, name)
				setActiveHandle(null)
				dispatch(documentSaved({ fileName: name, format }))
				toast("toast.file.downloaded")
				return true
			} catch {
				toast("toast.file.save-failed")
				return false
			}
		}

		const saveAs = async (format: ImageFormat, options: SaveOptions = {}) => {
			const saved = await saveToTarget(format, options)
			if (saved) writeSettings({ saveFormat: format })
			return saved
		}

		const save = async () => {
			const { fileName, format } = store.getState().doc
			const handle = activeHandle()
			if (!handle) return saveToTarget(format)

			try {
				if (!(await ensurePermission(handle, "readwrite"))) {
					toast("toast.file.permission-denied")
					return false
				}

				const blob = await encodeImage(snapshot(), format)
				await writeFile(handle, blob)
				dispatch(documentSaved({ fileName, format }))
				return true
			} catch {
				toast("toast.file.save-failed")
				return false
			}
		}

		const writeClipboard = async (image: ImageData) => {
			try {
				const item = new ClipboardItem({
					// Safari wants the promise, not the blob
					[MIME_TYPES.png]: encodeImage(image, "png"),
				})
				await navigator.clipboard.write([item])
			} catch {
				toast("toast.clipboard.copy-failed")
			}
		}

		const pasteBlob = async (blob: Blob) => {
			try {
				const bitmap = await decodeImage(blob)
				paint.pasteBitmap(bitmap)
				bitmap.close()
			} catch {
				toast("toast.clipboard.no-image")
			}
		}

		const closeWindow = () => {
			window.close()
			// a tab the script did not open stays put, and nothing can close it
			window.setTimeout(() => toast("toast.file.close-blocked"), CLOSE_GRACE)
		}

		return {
			newDocument: () => {
				if (store.getState().doc.isDirty) dispatch(confirmDiscard("new"))
				else applyNew()
			},

			openDocument: async () => {
				const picked = await pickImageFile()
				if (picked) await openPicked(picked)
			},

			openPicked,

			openRecent: async (entry: RecentEntry) => {
				const handle = entry.handle
				if (!handle) return

				if (!(await ensurePermission(handle, "read"))) {
					toast("toast.file.permission-denied")
					return
				}
				try {
					await openPicked({ file: await handle.getFile(), handle })
				} catch {
					toast("toast.file.open-failed")
				}
			},

			save,
			saveAs,

			copyImage: () => {
				dispatch(closeBackstage())
				return writeClipboard(snapshot())
			},

			print: async () => {
				const { fileName, height, width } = store.getState().doc
				const setup = store.getState().print
				const title = documentName(fileName)
				let src = ""

				try {
					const image = snapshot()
					src = await imageObjectUrl(image)
					await printImage(src, { width, height }, setup, title)
				} catch {
					toast("toast.print.failed")
				} finally {
					if (src) URL.revokeObjectURL(src)
				}
			},

			openCapture: (blob: Blob) => {
				const stem = translate("document.name.camera")
				const name = withExtension(stem, "png")
				const file = new File([blob], name, { type: MIME_TYPES.png })

				return openPicked({ file, handle: null })
			},

			copySelection: () => {
				const image = paint.readSelection() ?? snapshot()
				return writeClipboard(image)
			},

			cutSelection: async () => {
				const image = paint.readSelection()
				if (!image) return

				await writeClipboard(image)
				paint.deleteSelection()
			},

			pasteImage: async () => {
				if (!navigator.clipboard?.read) {
					toast("toast.clipboard.paste-shortcut")
					return
				}
				try {
					for (const item of await navigator.clipboard.read()) {
						const type = item.types.find(one => one.startsWith("image/"))
						if (!type) continue

						await pasteBlob(await item.getType(type))
						return
					}
					toast("toast.clipboard.no-image")
				} catch {
					toast("toast.clipboard.paste-shortcut")
				}
			},

			pasteBlob,

			pasteFrom: async () => {
				const picked = await pickImageFile()
				if (picked) await pasteBlob(picked.file)
			},

			exit: () => {
				if (store.getState().doc.isDirty) dispatch(confirmDiscard("exit"))
				else closeWindow()
			},

			resume: () => {
				const { pending } = store.getState().ui
				dispatch(closeDialog())

				if (pending === "new") applyNew()
				else if (pending === "exit") closeWindow()
				else if (pending === "load") {
					const picked = takeDeferredOpen()
					if (picked) void applyOpen(picked)
				}
			},

			cancelPending: () => {
				takeDeferredOpen()
				dispatch(closeDialog())
			},
		}
	}, [dispatch, store])
}
