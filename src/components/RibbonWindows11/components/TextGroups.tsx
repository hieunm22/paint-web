import { FONT_SIZES, FONT_STYLES } from "common/constant"
import { ClipboardGroup } from "components/Ribbon/components/ClipboardGroup"
import { IconButton, SmallButton } from "components/RibbonButton/components"
import { RibbonGroup } from "components/RibbonGroup"
import { ButtonStack } from "components/RibbonGroup/components"
import { ColorsGroup } from "./ColorsGroup"
import { useFontFamilies, useTextRibbon } from "components/Ribbon/hooks"
import { translate as t } from "locales/translate"

/**
 * it exists only while a text box is open on the canvas
 */
export const TextTabGroups = () => (
	<>
		<ClipboardGroup />
		<FontGroup />
		<BackgroundGroup />
		<ColorsGroup />
		<RibbonGroup label={t("shell.text.alignment")}>
			<TextAlignment />
		</RibbonGroup>
	</>
)

/**
 * family and size boxes over the 4 character styles, as Paint stacks them
 */
function FontGroup() {
	const {
		options,

		setFamily,
		setSize,
		toggleStyle,
	} = useTextRibbon()
	const {
		families,

		load,
	} = useFontFamilies(options.fontFamily)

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
	const {
		options,

		setBackground,
	} = useTextRibbon()

	return (
		<RibbonGroup label={t("ribbon.background.label")}>
			<ButtonStack>
				<SmallButton
					label={t("ribbon.background.transparent")}
					icon="emptySquare"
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

const TextAlignment = () => (
	<div data-drop-blocked title={t("shell.feature.unavailable")}>
		{(["alignLeft", "alignCenter", "alignRight"] as const).map(icon => (
			<IconButton
				key={icon}
				label={t(`shell.text.${icon}`)}
				icon={icon}
				disabled
			/>
		))}
	</div>
)
