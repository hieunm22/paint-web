import { createPortal } from "react-dom"
import { FONT_SIZES, FONT_STYLES } from "common/constant"
import { Icon } from "components/Icon"
import { IconButton } from "components/RibbonButton/components"
import { useFontFamilies, useTextRibbon } from "components/Ribbon/hooks"
import { useFloatingTextToolbar } from "../hooks"
import { translate as t } from "locales/translate"
import "./Text.scss"

function FontControls() {
	const {
		options,
		setFamily,
		setSize,
		toggleStyle,
	} = useTextRibbon()
	const { families, load } = useFontFamilies(options.fontFamily)

	return (
		<>
			<div className="text-toolbar__dropdown">
				<select
					className="text-toolbar__select text-toolbar__select--family"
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
				<Icon name="caretDown" size={10} className="text-toolbar__caret" />
			</div>
			<div className="text-toolbar__dropdown">
				<select
					className="text-toolbar__select text-toolbar__select--size"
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
				<Icon name="caretDown" size={10} className="text-toolbar__caret" />
			</div>
			<div
				className="text-toolbar__section"
				role="group"
				aria-label={t("ribbon.font.label")}
			>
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
		</>
	)
}

export function TextTabGroups() {
	const { options, setBackground } = useTextRibbon()
	const { ref, position, handleProps } = useFloatingTextToolbar()

	return createPortal(
		<div
			className="text-toolbar"
			role="toolbar"
			ref={ref}
			aria-label={t("ribbon.tab.text")}
			data-positioned={position !== null}
			data-keytip-layer="root"
			style={{ left: position?.x, top: position?.y }}
		>
			<button
				type="button"
				className="text-toolbar__drag"
				aria-label={t("shell.text.move-toolbar")}
				title={t("shell.text.move-toolbar")}
				{...handleProps}
			>
				<Icon name="dragHandle" size={14} />
			</button>
			<FontControls />
			<label className="text-toolbar__background">
				<input
					type="checkbox"
					checked={options.background === "opaque"}
					data-keytip="O"
					onChange={e =>
						setBackground(e.target.checked ? "opaque" : "transparent")
					}
				/>
				{t("shell.text.background-fill")}
			</label>
		</div>,
		document.body,
	)
}
