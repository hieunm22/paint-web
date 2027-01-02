/**
 * icon registry of Font Awesome Free webfont classes, keyed by meaning.
 */
export const ICONS = {
	// Quick Access Toolbar + title bar
	save: "fa-solid fa-floppy-disk",
	undo: "fa-solid fa-rotate-left",
	redo: "fa-solid fa-rotate-right",
	caretDown: "fa-solid fa-caret-down",
	caretRight: "fa-solid fa-caret-right",
	caretUp: "fa-solid fa-caret-up",
	maximize: "fa-solid fa-window-maximize",
	close: "fa-solid fa-xmark",

	// Windows 11 shell
	settings: "fa-solid fa-gear",
	sun: "fa-solid fa-sun",
	moon: "fa-solid fa-moon",
	desktop: "fa-solid fa-desktop",
	copilot: "fa-solid fa-wand-magic-sparkles",
	showToolbar: "fa-regular fa-eye",
	hideToolbar: "fa-regular fa-eye-slash",
	toolbarOptions: "fa-solid fa-chevron-down",
	dragHandle: "fa-solid fa-grip-vertical",

	opacity: "fa-solid fa-circle-half-stroke",

	// Clipboard
	paste: "fa-solid fa-paste",
	cut: "fa-solid fa-scissors",
	copy: "fa-solid fa-copy",
	clipboard: "fa-solid fa-clipboard",

	// shared marks that used to be typed as literal glyphs
	check: "fa-solid fa-check",
	minus: "fa-solid fa-minus",
	plus: "fa-solid fa-plus",
	arrowsH: "fa-solid fa-arrows-left-right",
	arrowsV: "fa-solid fa-arrows-up-down",

	// Image
	delete: "fa-solid fa-trash-can",
	crop: "fa-solid fa-crop-simple",
	resize: "fa-solid fa-up-right-and-down-left-from-center",
	aspectRatio: "fa-solid fa-link",
	rotate: "fa-solid fa-rotate",

	// Text tab
	bold: "fa-solid fa-bold",
	italic: "fa-solid fa-italic",
	underline: "fa-solid fa-underline",
	strikethrough: "fa-solid fa-strikethrough",
	backgroundOpaque: "fa-solid fa-square",

	// Tools
	pencil: "fa-solid fa-pencil",
	fill: "fa-solid fa-fill-drip",
	text: "fa-solid fa-a",
	eraser: "fa-solid fa-eraser",
	picker: "fa-solid fa-eye-dropper",
	magnifier: "fa-solid fa-magnifying-glass",

	// Brushes
	brush: "fa-solid fa-paintbrush",
	calligraphy: "fa-solid fa-pen-nib",
	airbrush: "fa-solid fa-spray-can",
	oil: "fa-solid fa-brush",
	marker: "fa-solid fa-highlighter",
	"natural-pencil": "fa-solid fa-pen-fancy",
	watercolor: "fa-solid fa-droplet",

	// Status bar cells
	crosshairs: "fa-solid fa-crosshairs",
	folder: "fa-solid fa-folder",

	// Size
	size: "fa-solid fa-grip-lines",

	// regular keeps the empty box an outline, a solid faSquare reads as checked
	checked: "fa-regular fa-square-check",
	emptySquare: "fa-regular fa-square",

	// View tab
	rulers: "fa-solid fa-ruler-combined",
	gridlines: "fa-solid fa-border-all",
	fullScreen: "fa-solid fa-expand",
	thumbnail: "fa-solid fa-image",

	// Backstage (File tab)
	back: "fa-solid fa-arrow-left",
	new: "fa-solid fa-file",
	open: "fa-solid fa-folder-open",
	saveAs: "fa-solid fa-file-export",
	print: "fa-solid fa-print",
	pageSetup: "fa-solid fa-file-lines",
	camera: "fa-solid fa-camera",
	properties: "fa-solid fa-circle-info",
	about: "fa-solid fa-circle-question",
	exit: "fa-solid fa-right-from-bracket",
	recent: "fa-solid fa-images",
	recentFiles: "fa-regular fa-clock",
	importFile: "fa-solid fa-file-import",
} satisfies Record<string, string>

/**
 * glyphs Font Awesome Free does not carry, by viewBox width; every one is
 * 16 units tall. the drawing itself is markup and lives in components.tsx.
 */
export const SVG_ICON_WIDTHS = {
	select: 20,
	selectFree: 16,
	selectAll: 16,
	invertSelection: 16,
	shapes: 20,
	shapeSize: 16,
	zoomIn: 16,
	zoomOut: 16,
	printPreview: 16,
} satisfies Record<string, number>
