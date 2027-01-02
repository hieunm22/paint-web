import { useId } from "react"
import type { BrushKind } from "types/store.types"

interface BrushSampleProps {
	kind: BrushKind
}

const WAVE = "M8 17 C32 -5 64 40 104 12"

const BRUSH_SAMPLES: Record<BrushKind, JSX.Element> = {
	brush: <path d={WAVE} strokeWidth="7" opacity="0.8" />,
	calligraphy1: (
		<path
			d="M6 22 C30 -11 61 39 107 8 C72 43 30 1 6 22 Z"
			fill="currentColor"
			stroke="none"
		/>
	),
	calligraphy2: (
		<path
			d="M5 17 C31 -7 61 37 102 8 L108 13 C66 46 30 3 10 24 Z"
			fill="currentColor"
			stroke="none"
		/>
	),
	airbrush: <path d={WAVE} strokeWidth="10" opacity="0.55" />,
	oil: (
		<>
			<path d={WAVE} strokeWidth="9" opacity="0.8" />
			<path d="M8 14 C32 -8 64 37 104 9" strokeWidth="1" opacity="0.4" />
			<path d="M8 20 C32 -2 64 43 104 15" strokeWidth="1" opacity="0.5" />
		</>
	),
	crayon: <path d={WAVE} strokeWidth="8" />,
	marker: (
		<path d={WAVE} strokeWidth="12" strokeLinecap="butt" opacity="0.55" />
	),
	"natural-pencil": <path d={WAVE} strokeWidth="4" opacity="0.75" />,
	watercolor: (
		<>
			<path d={WAVE} strokeWidth="10" opacity="0.18" />
			<path d={WAVE} strokeWidth="7" opacity="0.25" />
			<path d={WAVE} strokeWidth="4" opacity="0.3" />
		</>
	),
}

export function BrushSample({ kind }: BrushSampleProps) {
	const textureId = useId()
	const textured =
		kind === "airbrush" || kind === "crayon" || kind === "natural-pencil"

	return (
		<svg className="brush-list__sample" viewBox="0 0 112 32" aria-hidden="true">
			<defs>
				<filter id={textureId} x="-10%" y="-50%" width="120%" height="200%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.9"
						numOctaves="3"
						seed="7"
					/>
					<feColorMatrix
						type="matrix"
						values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0"
					/>
					<feComponentTransfer>
						<feFuncA type="discrete" tableValues="0 0.15 0.5 1" />
					</feComponentTransfer>
					<feComposite in="SourceGraphic" operator="in" />
				</filter>
			</defs>
			<g
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				filter={textured ? `url(#${textureId})` : undefined}
			>
				{BRUSH_SAMPLES[kind]}
			</g>
		</svg>
	)
}
