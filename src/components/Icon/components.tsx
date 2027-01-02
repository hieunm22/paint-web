import type { SvgIconName } from "./types"

interface SvgGlyphProps {
	name: SvgIconName
}

const SVG_GLYPHS: Record<SvgIconName, JSX.Element> = {
	shapeSize: (
		<g fill="none" stroke="currentColor" strokeLinecap="round">
			<path d="M1.5 2.5 C5 0 11 6 14.5 3.5" strokeWidth="0.75" />
			<path d="M1.5 6 C5 3.5 11 9.5 14.5 7" strokeWidth="1.25" />
			<path d="M1.5 10 C5 7.5 11 13.5 14.5 11" strokeWidth="2" />
			<path d="M1.5 13 C5 10.5 11 16.5 14.5 14" strokeWidth="2.5" />
		</g>
	),
	selectFree: (
		<path
			d="M7 1.5 C3 -0.5 0.5 4 1.5 8 C-0.5 12 4 15.5 8 14
				C13 16 16 12 14 8 C14 5 10 6 10 3 C10 1 8 1 7 1.5 Z"
			fill="none"
			stroke="currentColor"
			strokeWidth="1"
			strokeDasharray="2 1.5"
			strokeLinecap="round"
		/>
	),
	selectAll: (
		<g fill="none" stroke="currentColor" strokeWidth="1">
			<rect x="1" y="1" width="14" height="14" rx="2" strokeDasharray="2 1.5" />
			<path d="M4 4 H7 V7 H4 Z M9 4 H12 V7 H9 Z M4 9 H7 V12 H4 Z M9 9 H12 V12 H9 Z" />
		</g>
	),
	invertSelection: (
		<g stroke="currentColor" strokeWidth="1">
			<rect
				x="1"
				y="1"
				width="14"
				height="14"
				rx="2"
				fill="none"
				strokeDasharray="2 1.5"
			/>
			<path d="M4 4 H7 V7 H4 Z M9 9 H12 V12 H9 Z" fill="currentColor" />
			<path d="M9 4 H12 V7 H9 Z M4 9 H7 V12 H4 Z" fill="none" />
		</g>
	),
}

export const SvgGlyph = ({ name }: SvgGlyphProps) => SVG_GLYPHS[name]
