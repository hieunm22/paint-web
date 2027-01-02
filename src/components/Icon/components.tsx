import type { SVGProps } from "react"
import type { SvgIconName } from "./types"

interface SvgGlyphProps {
	name: SvgIconName
}

const LENS_STROKE: SVGProps<SVGGElement> = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.5,
	strokeLinecap: "round",
}

const PREVIEW_MASK = "icon-print-preview-lens"

const SVG_GLYPHS: Record<SvgIconName, JSX.Element> = {
	shapes: (
		<g fill="var(--menu-bg)" strokeWidth="0.8">
			<circle cx="6.5" cy="6" r="4.75" stroke="var(--accent)" />
			<rect
				x="8"
				y="5.5"
				width="10.5"
				height="9.5"
				rx="1.5"
				stroke="currentColor"
			/>
		</g>
	),
	shapeSize: (
		<g fill="none" stroke="currentColor" strokeLinecap="round">
			<path d="M1.5 2.5 C5 0 11 6 14.5 3.5" strokeWidth="0.75" />
			<path d="M1.5 6 C5 3.5 11 9.5 14.5 7" strokeWidth="1.25" />
			<path d="M1.5 10 C5 7.5 11 13.5 14.5 11" strokeWidth="2" />
			<path d="M1.5 13 C5 10.5 11 16.5 14.5 14" strokeWidth="2.5" />
		</g>
	),
	select: (
		<rect
			x="1.25"
			y="1"
			width="17.5"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1"
			strokeDasharray="2 1.5"
			strokeDashoffset="1"
		/>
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

	zoomIn: (
		<g {...LENS_STROKE}>
			<circle cx="6.5" cy="6.5" r="5" />
			<path d="M10.2 10.2 L14.5 14.5 M4.25 6.5 H8.75 M6.5 4.25 V8.75" />
		</g>
	),
	zoomOut: (
		<g {...LENS_STROKE}>
			<circle cx="6.5" cy="6.5" r="5" />
			<path d="M10.2 10.2 L14.5 14.5 M4.25 6.5 H8.75" />
		</g>
	),
	printPreview: (
		<>
			<mask id={PREVIEW_MASK}>
				<rect width="16" height="16" fill="#fff" />
				<g fill="#000" stroke="#000" strokeWidth="3.5" strokeLinecap="round">
					<circle cx="12.5" cy="12" r="2.5" />
					<path d="M14.3 13.8 L15.25 14.75" />
				</g>
			</mask>
			<path
				fill="currentColor"
				fillRule="evenodd"
				mask={`url(#${PREVIEW_MASK})`}
				d="M2 5 V2 A2 2 0 0 1 4 0 H11.1 L14 2.9 V5 H12 V2.9 L11.1 2 H4 V5 Z
					M2 12 H1 A1 1 0 0 1 0 11 V8 A2 2 0 0 1 2 6 H14 A2 2 0 0 1 16 8 V11
					A1 1 0 0 1 15 12 H14 V14 A2 2 0 0 1 12 16 H4 A2 2 0 0 1 2 14 Z
					M4 11 V14 H12 V11 Z"
			/>
			<g
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			>
				<circle cx="12.5" cy="12" r="2.5" />
				<path d="M14.3 13.8 L15.25 14.75" />
			</g>
		</>
	),
}

export const SvgGlyph = ({ name }: SvgGlyphProps) => SVG_GLYPHS[name]
