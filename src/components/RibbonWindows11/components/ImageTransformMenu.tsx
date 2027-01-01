import { Icon } from "components/Icon"
import Menu from "components/Menu"
import { MenuAnchor, MenuItem } from "components/Menu/components"
import { paint } from "engine/PaintEngine"
import { useAppDispatch, useAppSelector } from "store/hooks"
import { useShapePropertyKeyboard } from "../hooks"
import { translate as t } from "locales/translate"
import { toggleMenu } from "store/slices/uiSlice"

interface ImageTransformMenuProps {
	kind: "rotate" | "flip"
}

export function ImageTransformMenu({ kind }: ImageTransformMenuProps) {
	const dispatch = useAppDispatch()
	const open = useAppSelector(s => s.ui.openMenu) === kind
	const rotate = kind === "rotate"
	const label = t(rotate ? "ribbon.image.rotate" : "ribbon.image.flip")
	const toggle = () => dispatch(toggleMenu(kind))
	const keyboard = useShapePropertyKeyboard(open, toggle)

	return (
		<MenuAnchor>
			<button
				type="button"
				className="image-tools__transform"
				aria-label={label}
				title={label}
				aria-haspopup="menu"
				aria-expanded={open}
				data-keytip={rotate ? "RO" : "FL"}
				onKeyDown={keyboard}
				onClick={toggle}
			>
				<Icon name={rotate ? "rotate" : "arrowsH"} size={16} />
				<Icon name="caretDown" size={8} />
			</button>
			{open && (
				<Menu>
					{rotate ? (
						<>
							<MenuItem
								label={t("ribbon.image.rotate-right")}
								icon="redo"
								onClick={() => paint.rotate(1)}
							/>
							<MenuItem
								label={t("ribbon.image.rotate-left")}
								icon="undo"
								onClick={() => paint.rotate(-1)}
							/>
							<MenuItem
								label={t("ribbon.image.rotate-180")}
								icon="rotate"
								onClick={() => paint.rotate(2)}
							/>
						</>
					) : (
						<>
							<MenuItem
								label={t("ribbon.image.flip-vertical")}
								icon="arrowsV"
								onClick={() => paint.flip("v")}
							/>
							<MenuItem
								label={t("ribbon.image.flip-horizontal")}
								icon="arrowsH"
								onClick={() => paint.flip("h")}
							/>
						</>
					)}
				</Menu>
			)}
		</MenuAnchor>
	)
}
