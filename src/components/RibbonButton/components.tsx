import classnames from "classnames"
import type { ReactNode } from "react"
import { Icon } from "components/Icon"
import { MenuAnchor } from "components/Menu/components"
import type { EmptyVoid } from "types/common.types"
import type { RibbonButtonProps } from "./types"
import "./RibbonButton.scss"

interface SplitButtonProps extends RibbonButtonProps {
	/**
	 * dropdown content, rendered when `open` is true
	 */
	menu?: ReactNode
	open?: boolean
	onToggleMenu?: EmptyVoid
}

/**
 * 32px icon on top, label below. with `caret` the whole button opens a menu
 * rather than splitting in two, which is what Size does
 */
export function LargeButton({
	caret,
	disabled,
	icon,
	iconNode,
	keyTip,
	label,
	selected,
	title,

	onClick,
}: RibbonButtonProps) {
	const cls = classnames("ribbon-btn ribbon-btn--large", {
		"ribbon-btn--selected": selected,
	})

	return (
		<button
			type="button"
			className={cls}
			title={title ?? label}
			disabled={disabled}
			aria-pressed={caret ? undefined : selected}
			aria-expanded={caret ? selected : undefined}
			aria-haspopup={caret ? "menu" : undefined}
			data-keytip={keyTip}
			onClick={onClick}
		>
			<span className="ribbon-btn__icon ribbon-btn__icon--large">
				{iconNode ?? (icon && <Icon name={icon} size={30} />)}
			</span>
			<span className="ribbon-btn__label ribbon-btn__label--large">
				{label}
			</span>
			{caret && (
				<Icon
					name="caretDown"
					size={8}
					className="ribbon-btn__caret ribbon-btn__caret--large"
				/>
			)}
		</button>
	)
}

/**
 * 16px icon and a single-line label
 */
export function SmallButton({
	caret,
	disabled,
	icon,
	iconNode,
	keyTip,
	label,
	selected,
	title,

	onClick,
}: RibbonButtonProps) {
	const cls = classnames("ribbon-btn ribbon-btn--small", {
		"ribbon-btn--selected": selected,
	})

	return (
		<button
			type="button"
			className={cls}
			aria-label={label}
			title={title ?? label}
			disabled={disabled}
			aria-pressed={selected}
			data-keytip={keyTip}
			onClick={onClick}
		>
			<span className="ribbon-btn__icon ribbon-btn__icon--small">
				{iconNode ?? (icon && <Icon name={icon} size={15} />)}
			</span>
			<span className="ribbon-btn__label">{label}</span>
			{caret && (
				<Icon name="caretDown" size={8} className="ribbon-btn__caret" />
			)}
		</button>
	)
}

/**
 * 24x24 icon-only button used by the tools grid
 */
export function IconButton({
	disabled,
	icon,
	iconNode,
	keyTip,
	label,
	selected,
	title,

	onClick,
}: RibbonButtonProps) {
	const cls = classnames("ribbon-btn ribbon-btn--icon-only", {
		"ribbon-btn--selected": selected,
	})

	return (
		<button
			type="button"
			className={cls}
			title={title ?? label}
			aria-label={label}
			disabled={disabled}
			aria-pressed={selected}
			data-keytip={keyTip}
			onClick={onClick}
		>
			{iconNode ?? (icon && <Icon name={icon} size={16} />)}
		</button>
	)
}

/**
 * the top half is the main action, the bottom half opens the menu.
 * Each half hovers separately, divided by a 1px line shown on hover
 */
export function SplitButton({
	disabled,
	icon,
	iconNode,
	keyTip,
	label,
	menu,
	open,
	selected,
	title,

	onClick,
	onToggleMenu,
}: SplitButtonProps) {
	const topCls = classnames("ribbon-split__top", {
		"ribbon-btn--selected": selected,
	})

	function handleTopClick() {
		onClick?.()
		if (open) onToggleMenu?.()
	}

	return (
		<MenuAnchor className="ribbon-split">
			<button
				type="button"
				className={topCls}
				title={title ?? label}
				disabled={disabled}
				onClick={handleTopClick}
			>
				<span className="ribbon-btn__icon ribbon-btn__icon--large">
					{iconNode ?? (icon && <Icon name={icon} size={30} />)}
				</span>
			</button>
			<button
				type="button"
				className="ribbon-split__bottom"
				aria-label={label}
				title={title ?? label}
				disabled={disabled}
				aria-expanded={open}
				aria-haspopup="menu"
				data-keytip={keyTip}
				onClick={onToggleMenu}
			>
				<span className="ribbon-split__label-row">
					{label}
					<Icon name="caretDown" size={8} className="ribbon-btn__caret" />
				</span>
			</button>
			{open && menu}
		</MenuAnchor>
	)
}
