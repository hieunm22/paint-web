/**
 * icon registry of Font Awesome Pro webfont classes, keyed by meaning.
 */
export const ICONS = {
	// Quick Access Toolbar + title bar
	save: "fas fa-floppy-disk",
	undo: "fas fa-rotate-left",
	redo: "fas fa-rotate-right",
	caretDown: "fas fa-caret-down",
	caretRight: "fas fa-caret-right",
	caretUp: "fas fa-caret-up",
	maximize: "fas fa-window-maximize",
	close: "fas fa-xmark",

	// Windows 11 shell
	settings: "fas fa-gear",
	sun: "fas fa-sun",
	moon: "fas fa-moon",
	desktop: "fas fa-desktop",
	copilot: "fas fa-wand-magic-sparkles",
	showToolbar: "fas fa-eye",
	hideToolbar: "fas fa-eye-slash",
	toolbarOptions: "fas fa-chevron-down",
	dragHandle: "fas fa-grip-vertical",

	opacity: "fas fa-circle-half-stroke",

	// Clipboard
	paste: "fas fa-paste",
	cut: "fas fa-scissors",
	copy: "fas fa-copy",
	clipboard: "fas fa-clipboard",

	// shared marks that used to be typed as literal glyphs
	check: "fas fa-check",
	minus: "fas fa-minus",
	plus: "fas fa-plus",
	arrowsH: "fas fa-arrows-left-right",
	arrowsV: "fas fa-arrows-up-down",

	// Image
	select: "fal fa-square-dashed",
	delete: "fas fa-trash-can",
	crop: "fas fa-crop-simple",
	resize: "fas fa-up-right-and-down-left-from-center",
	aspectRatio: "fas fa-link",
	rotate: "fas fa-rotate",

	// Text tab
	bold: "fas fa-bold",
	italic: "fas fa-italic",
	underline: "fas fa-underline",
	strikethrough: "fas fa-strikethrough",
	backgroundOpaque: "fas fa-square",

	// Tools
	pencil: "fas fa-pencil",
	fill: "fas fa-fill-drip",
	text: "fas fa-a",
	eraser: "fas fa-eraser",
	picker: "fas fa-eye-dropper",
	magnifier: "fas fa-magnifying-glass",

	// Brushes
	brush: "fas fa-paintbrush-fine",
	calligraphy: "fas fa-pen-nib",
	airbrush: "fas fa-spray-can",
	oil: "fas fa-brush",
	marker: "fas fa-highlighter",
	"natural-pencil": "fas fa-pencil",
	watercolor: "fas fa-droplet",

	// Status bar cells
	crosshairs: "fas fa-crosshairs",
	folder: "fas fa-folder",

	// Size
	shapes: "fas fa-shapes",
	size: "fas fa-grip-lines",

	// Checkbox states
	checked: "far fa-square-check",
	emptySquare: "far fa-square",

	// View tab
	zoomIn: "far fa-magnifying-glass-plus",
	zoomOut: "far fa-magnifying-glass-minus",
	rulers: "fas fa-ruler-combined",
	gridlines: "fas fa-border-all",
	fullScreen: "fas fa-expand",
	thumbnail: "fas fa-image",

	// Backstage (File tab)
	printPreview: "fas fa-print-magnifying-glass",
	back: "fas fa-arrow-left",
	new: "fas fa-file",
	open: "fas fa-folder-open",
	saveAs: "fas fa-file-export",
	print: "fas fa-print",
	pageSetup: "fas fa-file-lines",
	camera: "fas fa-camera",
	properties: "fas fa-circle-info",
	about: "fas fa-circle-question",
	exit: "fas fa-right-from-bracket",
	recent: "fas fa-images",
	recentFiles: "fas fa-clock",
	importFile: "fas fa-file-import",
} satisfies Record<string, string>

/**
 * exact Paint outlines, by viewBox width; every glyph is 16 units tall.
 * the drawing itself is markup and lives in components.tsx.
 */
export const SVG_ICON_WIDTHS = {
	selectFree: 16,
	selectAll: 16,
	invertSelection: 16,
	shapeSize: 16,
} satisfies Record<string, number>
