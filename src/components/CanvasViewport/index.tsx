import { useTranslation } from "react-i18next"
import {
	ResizeHandles,
	Ruler,
	TextBox,
	Thumbnail,
} from "./components"
import {
	gridCell,
	lassoPoints,
	overlayBox,
	overlayGrip,
	zoomedSize,
} from "./common"
import { useAppSelector } from "store/hooks"
import {
	useOverlayReset,
	useOverlayState,
	usePointerTools,
	useSurface,
	useVirtualView,
	useWheelZoom,
	useZoomFocus,
} from "./hooks"
import type { ToolId } from "types/store.types"
import "./CanvasViewport.scss"

/**
 * macOS scales a css cursor by the accessibility pointer size, and these keep
 * the size drawn
 */
const TOOL_CURSORS: Record<ToolId, string> = {
	pencil: "none",
	fill: "none",
	text: "text",
	eraser: "none",
	picker: "none",
	magnifier: "none",
	brush: "crosshair",
	shape: "crosshair",
	"select-rect": "crosshair",
	"select-free": "crosshair",
}

export function CanvasViewport() {
	const { t } = useTranslation()
	const { height, width } = useAppSelector(s => s.doc)
	const {
		showGrid,
		showRuler,
		showThumbnail,
		zoom,
	} = useAppSelector(
		s => s.view,
	)
	const focus = useAppSelector(s => s.view.focus)
	const activeTool = useAppSelector(s => s.tool.active)
	const overlay = useOverlayState()
	const {
		baseRef,
		overlayRef,
		paneRef,
		previewRef,
	} = useSurface(width, height)
	const pointerProps = usePointerTools(zoom, paneRef, previewRef)
	const viewportRef = useZoomFocus(focus)
	useVirtualView(viewportRef, zoom)
	useWheelZoom(viewportRef, zoom)
	useOverlayReset(activeTool)

	// rulers and grid both draw at every zoom, coarser when far out
	const gridSize = gridCell(zoom) * zoom
	const layerSize = zoomedSize(width, height, zoom)

	return (
		<div className="canvas">
			{showRuler ? <div className="canvas__corner" /> : <div />}
			{showRuler ? (
				<Ruler orientation="h" length={width} zoom={zoom} />
			) : (
				<div />
			)}
			{showRuler ? (
				<Ruler orientation="v" length={height} zoom={zoom} />
			) : (
				<div />
			)}

			<div className="canvas__pane" ref={paneRef}>
				<div className="canvas__viewport" ref={viewportRef}>
					<div className="canvas__stage">
						<div
							className="canvas__frame"
							style={{ ...layerSize, cursor: TOOL_CURSORS[activeTool] }}
						>
							<canvas
								ref={baseRef}
								className="canvas__surface"
								role="img"
								aria-label={t("canvas.surface.label", {
									0: width,
									1: height,
								})}
							/>
							<canvas
								ref={previewRef}
								className="canvas__surface canvas__surface--preview"
								{...pointerProps}
							/>

							{showGrid && (
								<div
									className="canvas__grid"
									style={{ backgroundSize: `${gridSize}px ${gridSize}px` }}
								/>
							)}

							{overlay.lasso ? (
								<svg
									className="canvas__lasso"
									width={layerSize.width}
									height={layerSize.height}
								>
									<polygon
										className="canvas__lasso-base"
										points={lassoPoints(overlay.lasso, zoom)}
									/>
									<polygon
										className="canvas__lasso-ants"
										points={lassoPoints(overlay.lasso, zoom)}
									/>
								</svg>
							) : (
								overlay.selection && (
									<div
										className="canvas__ants"
										style={overlayBox(overlay.selection, zoom)}
									/>
								)
							)}

							{overlay.draft?.bounds && (
								<div
									className="canvas__draft"
									style={overlayBox(overlay.draft.bounds, zoom)}
								/>
							)}

							{overlay.draft?.handles.map((handle, i) => (
								<span
									// the position repeats while a shape is still a point
									key={i}
									className="canvas__grip"
									style={overlayGrip(handle, zoom)}
								/>
							))}

							{overlay.grips?.map((handle, i) => (
								<span
									key={i}
									className="canvas__grip"
									style={overlayGrip(handle, zoom)}
								/>
							))}

							{overlay.text && <TextBox box={overlay.text} zoom={zoom} />}

							<ResizeHandles doc={{ width, height }} zoom={zoom} />
						</div>
					</div>
				</div>

				<canvas ref={overlayRef} className="canvas__overlay" />

				{showThumbnail && (
					<Thumbnail
						doc={{ width, height }}
						zoom={zoom}
						scrollRef={viewportRef}
					/>
				)}
			</div>
		</div>
	)
}
