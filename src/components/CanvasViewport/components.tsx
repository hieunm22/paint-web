import classnames from "classnames"
import { useMemo, useState, type RefObject } from "react"
import {
	NO_AUTOFILL,
	POINT_TO_PIXEL,
	TEXT_LINE_HEIGHT,
	TEXT_PADDING,
} from "common/constant"
import { readSettings } from "common/settings"
import {
	buildRulerTicks,
	textDecoration,
	textFrameBox,
	thumbnailBox,
} from "./common"
import { useAppSelector } from "store/hooks"
import { useDialogDrag } from "components/DialogHost/hooks"
import {
	useDocumentResize,
	usePaneSize,
	useRulerAlignment,
	useTextBox,
	useTextBoxDrag,
	useThumbnail,
	useThumbnailResize,
} from "./hooks"
import { translate as t } from "locales/translate"
import type { Size } from "types/engine.types"
import type { Rect } from "types/store.types"
import type { HandlePosition, RulerOrientation, ThumbnailCorner } from "./types"

/**
 * the picture is anchored top left, and a top or left handle would have to carry
 * it along
 */
const HANDLES: HandlePosition[] = ["e", "s", "se"]

const RULER_SIZE = 20

/**
 * the band around a text box that drags it, in screen pixels
 */
const TEXT_GRAB_BAND = 5

/**
 * the width the floating thumbnail opens at, in css pixels
 */
const THUMBNAIL_WIDTH = 336

/**
 * its 5px margins and two 1px borders
 */
const THUMBNAIL_CHROME = 14

/**
 * the same frame down the panel, which carries the title strip as well
 */
const THUMBNAIL_CHROME_Y = 32

/**
 * clear space kept between the panel and the edges of the drawing area
 */
const THUMBNAIL_GAP = 12

/**
 * the corners a grip sits on, clockwise from the top left
 */
const THUMBNAIL_CORNERS: ThumbnailCorner[] = ["nw", "ne", "se", "sw"]

interface ResizeHandlesProps {
	doc: Size
	zoom: number
}

interface RulerProps {
	orientation: RulerOrientation
	/**
	 * length in image pixels
	 */
	length: number
	zoom: number
}

interface ThumbnailProps {
	/**
	 * the open picture, whose proportions the thumbnail keeps
	 */
	doc: Size
	zoom: number
	/**
	 * the scrolling viewport the frame moves
	 */
	scrollRef: RefObject<HTMLDivElement>
}

interface TextBoxProps {
	/**
	 * the open box in image pixels, which the zoom turns into screen ones
	 */
	box: Rect
	zoom: number
}

export function Ruler({ length, orientation, zoom }: RulerProps) {
	const horizontal = orientation === "h"
	const ticks = buildRulerTicks(length, zoom)
	const px = length * zoom
	const cls = classnames("canvas__ruler", `canvas__ruler--${orientation}`)
	const markerCls = classnames(
		"canvas__ruler-marker",
		`canvas__ruler-marker--${orientation}`,
	)
	const { markerRef, scaleRef } = useRulerAlignment(orientation, zoom)

	return (
		<div className={cls} aria-hidden>
			<svg
				ref={scaleRef}
				width={horizontal ? px + 40 : RULER_SIZE}
				height={horizontal ? RULER_SIZE : px + 40}
				shapeRendering="crispEdges"
			>
				{ticks.map(tick =>
					horizontal ? (
						<line
							key={tick.pos}
							x1={tick.pos}
							y1={RULER_SIZE - tick.size}
							x2={tick.pos}
							y2={RULER_SIZE}
							stroke="var(--ruler-tick)"
							strokeWidth={1}
						/>
					) : (
						<line
							key={tick.pos}
							x1={RULER_SIZE - tick.size}
							y1={tick.pos}
							x2={RULER_SIZE}
							y2={tick.pos}
							stroke="var(--ruler-tick)"
							strokeWidth={1}
						/>
					),
				)}
				{ticks
					.filter(t => t.label !== null)
					.map(tick =>
						horizontal ? (
							<text
								key={`l${tick.pos}`}
								x={tick.pos + 2}
								y={9}
								fontSize={8}
								fill="var(--ruler-ink)"
							>
								{tick.label}
							</text>
						) : (
							<text
								key={`l${tick.pos}`}
								x={7}
								y={tick.pos + 2}
								fontSize={8}
								fill="var(--ruler-ink)"
								transform={`rotate(-90 7 ${tick.pos + 2})`}
							>
								{tick.label}
							</text>
						),
					)}
			</svg>
			<div ref={markerRef} className={markerCls} />
		</div>
	)
}

export function ResizeHandles({ doc, zoom }: ResizeHandlesProps) {
	const {
		previewRef,

		handleProps,
	} = useDocumentResize(doc, zoom)

	return (
		<>
			<div ref={previewRef} className="canvas__resize-preview" />
			{HANDLES.map(pos => {
				const cls = classnames("canvas__handle", `canvas__handle--${pos}`)

				return <span key={pos} className={cls} {...handleProps(pos)} />
			})}
		</>
	)
}

export function TextBox({ box, zoom }: TextBoxProps) {
	const options = useAppSelector(s => s.tool.text)
	const color1 = useAppSelector(s => s.colors.color1)
	const color2 = useAppSelector(s => s.colors.color2)
	const {
		ref,
		value,

		onChange,
	} = useTextBox(zoom)
	const dragProps = useTextBoxDrag(box, zoom)
	const em = options.fontSize * POINT_TO_PIXEL * zoom
	const linePx = options.fontSize * POINT_TO_PIXEL * TEXT_LINE_HEIGHT
	const lineHeight = Math.round(linePx) * zoom

	return (
		<div
			className="canvas__text-frame"
			style={textFrameBox(box, zoom, TEXT_GRAB_BAND)}
			{...dragProps}
		>
			<textarea
				ref={ref}
				className="canvas__text"
				style={{
					padding: TEXT_PADDING * zoom,
					fontFamily: `"${options.fontFamily}", sans-serif`,
					fontSize: em,
					lineHeight: `${lineHeight}px`,
					fontWeight: options.bold ? "bold" : "normal",
					fontStyle: options.italic ? "italic" : "normal",
					textDecoration: textDecoration(options),
					color: color1,
					background: options.background === "opaque" ? color2 : "transparent",
				}}
				aria-label={t("canvas.text.label")}
				autoFocus
				{...NO_AUTOFILL}
				value={value}
				onChange={onChange}
			/>
		</div>
	)
}

export function Thumbnail({ doc, scrollRef, zoom }: ThumbnailProps) {
	const [width, setWidth] = useState(
		() => readSettings().thumbnailWidth ?? THUMBNAIL_WIDTH,
	)
	const pane = usePaneSize(scrollRef)
	const max = useMemo(
		() => ({
			width: pane.width
				? pane.width - THUMBNAIL_GAP * 2 - THUMBNAIL_CHROME
				: THUMBNAIL_WIDTH,
			height: pane.height
				? pane.height - THUMBNAIL_GAP * 2 - THUMBNAIL_CHROME_Y
				: THUMBNAIL_WIDTH,
		}),
		[pane.width, pane.height],
	)
	const box = useMemo(
		() => thumbnailBox(doc, width, max),
		[doc.width, doc.height, width, max],
	)
	const {
		ref,

		onPointerDown,
		onPointerMove,
	} = useThumbnail(zoom, scrollRef, box)
	const reach = { width: box.width, doc, max, onResize: setWidth }
	const grips = {
		nw: useThumbnailResize({ corner: "nw", ...reach }),
		ne: useThumbnailResize({ corner: "ne", ...reach }),
		se: useThumbnailResize({ corner: "se", ...reach }),
		sw: useThumbnailResize({ corner: "sw", ...reach }),
	}
	const { dialogRef, handleProps, offset } = useDialogDrag()

	return (
		<div
			ref={dialogRef}
			className="canvas__thumbnail"
			style={{
				width: box.width + THUMBNAIL_CHROME,
				transform: `translate(${offset.x}px, ${offset.y}px)`,
			}}
		>
			<div className="canvas__thumbnail-title" {...handleProps}>
				{t("canvas.thumbnail.title")}
			</div>
			<canvas
				ref={ref}
				className="canvas__thumbnail-body"
				width={box.width}
				height={box.height}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
			/>
			{THUMBNAIL_CORNERS.map(corner => (
				<span
					key={corner}
					className={`canvas__thumbnail-grip canvas__thumbnail-grip--${corner}`}
					{...grips[corner]}
				/>
			))}
		</div>
	)
}
