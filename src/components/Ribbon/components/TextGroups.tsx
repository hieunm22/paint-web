import { useTranslation } from "react-i18next"
import { IconButton, SmallButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { ButtonStack } from "components/RibbonGroup/components"
import { ClipboardGroup } from "./ClipboardGroup"
import { ColorsGroup } from "./ColorsGroup"
import { useFontFamilies, useTextRibbon } from "../hooks"
import type { IconName } from "types/components.types"
import type { FontStyleId } from "../types"

interface FontStyleDef {
	id: FontStyleId
	icon: IconName
	labelKey: string
	keyTip: string
}

/**
 * the point sizes Paint's size box offers
 */
const FONT_SIZES = [
	8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72,
]

/**
 * the four character styles, each a toggle of its own
 */
const FONT_STYLES: FontStyleDef[] = [
	{
		id: "bold",
		icon: "bold",
		labelKey: "ribbon.font.bold",
		keyTip: "B",
	},
	{
		id: "italic",
		icon: "italic",
		labelKey: "ribbon.font.italic",
		keyTip: "I",
	},
	{
		id: "underline",
		icon: "underline",
		labelKey: "ribbon.font.underline",
		keyTip: "U",
	},
	{
		id: "strikethrough",
		icon: "strikethrough",
		labelKey: "ribbon.font.strikethrough",
		keyTip: "S",
	},
]

/**
 * it exists only while a text box is open on the canvas
 */
export function TextTabGroups() {
	return (
		<>
			<ClipboardGroup />
			<FontGroup />
			<BackgroundGroup />
			<ColorsGroup />
		</>
	)
}

/**
 * family and size boxes over the four character styles, as Paint stacks them
 */
function FontGroup() {
	const { t } = useTranslation()
	const {
		options,

		setFamily,
		setSize,
		toggleStyle,
	} = useTextRibbon()
	const { families, load } = useFontFamilies(options.fontFamily)

	return (
		<RibbonGroup label={t("ribbon.font.label")}>
			<div className="font-grid">
				<select
					className="font-grid__box font-grid__box--family"
					aria-label={t("ribbon.font.family")}
					data-keytip="FF"
					value={options.fontFamily}
					onPointerDown={load}
					onChange={e => setFamily(e.target.value)}
				>
					{families.map(family => (
						<option key={family} value={family} style={{ fontFamily: family }}>
							{family}
						</option>
					))}
				</select>

				<select
					className="font-grid__box font-grid__box--size"
					aria-label={t("ribbon.font.size")}
					data-keytip="FS"
					value={options.fontSize}
					onChange={e => setSize(Number(e.target.value))}
				>
					{FONT_SIZES.map(size => (
						<option key={size} value={size}>
							{size}
						</option>
					))}
				</select>

				<div className="font-grid__styles">
					{FONT_STYLES.map(style => (
						<IconButton
							key={style.id}
							label={t(style.labelKey)}
							icon={style.icon}
							selected={options[style.id]}
							keyTip={style.keyTip}
							onClick={() => toggleStyle(style.id)}
						/>
					))}
				</div>
			</div>
		</RibbonGroup>
	)
}

/**
 * whether the box carries color 2 behind the glyphs or lets the picture through
 */
function BackgroundGroup() {
	const { t } = useTranslation()
	const { options, setBackground } = useTextRibbon()

	return (
		<RibbonGroup label={t("ribbon.background.label")}>
			<ButtonStack>
				<SmallButton
					label={t("ribbon.background.transparent")}
					icon="backgroundTransparent"
					selected={options.background === "transparent"}
					keyTip="T"
					onClick={() => setBackground("transparent")}
				/>
				<SmallButton
					label={t("ribbon.background.opaque")}
					icon="backgroundOpaque"
					selected={options.background === "opaque"}
					keyTip="O"
					onClick={() => setBackground("opaque")}
				/>
			</ButtonStack>
		</RibbonGroup>
	)
}
