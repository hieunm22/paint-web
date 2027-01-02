import classnames from "classnames"
import { ICONS, SVG_ICON_WIDTHS } from "./constant"
import { SvgGlyph } from "./components"
import type { IconName } from "types/components.types"
import type { SvgIconName } from "./types"

interface IconProps {
	name: IconName
	regular?: boolean
	/**
	 * 16 for small buttons, 24 for the tools grid, 32 for large
	 */
	size?: number
	color?: string
	className?: string
	/**
	 * glyph rotation in degrees, used by the calligraphy brushes
	 */
	rotate?: number
}

/**
 * a font glyph, or an svg sized in em for glyphs the font lacks. a fixed width
 * would let wide glyphs spill out
 */
export function Icon({
	className,
	color,
	name,
	regular = false,
	rotate,
	size = 16,
}: IconProps) {
	const style = {
		fontSize: size,
		color,
		transform: rotate ? `rotate(${rotate}deg)` : undefined,
	}

	if (name in SVG_ICON_WIDTHS) {
		const svgName = name as SvgIconName
		const width = SVG_ICON_WIDTHS[svgName]

		return (
			<svg
				className={className}
				style={style}
				width={`${width / 16}em`}
				height="1em"
				viewBox={`0 0 ${width} 16`}
				aria-hidden
			>
				<SvgGlyph name={svgName} />
			</svg>
		)
	}

	const iconClass = ICONS[name as keyof typeof ICONS]
	const glyphClass = regular ? iconClass.replace(/^fas /, "far ") : iconClass

	return (
		<i
			className={classnames(glyphClass, className)}
			style={style}
			aria-hidden
		/>
	)
}
