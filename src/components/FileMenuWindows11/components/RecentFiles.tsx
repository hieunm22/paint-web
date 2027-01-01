import { Icon } from "components/Icon"
import { stampLabel, stampTooltip } from "common/format"
import { useFileCommands } from "hooks/useFileCommands"
import { useRecents } from "components/FileMenu/hooks"
import { currentLanguage } from "locales/i18n"
import { translate as t } from "locales/translate"
import type { EmptyVoid, RecentEntry } from "types/common.types"
import "../FileMenu.scss"

interface RecentPictureProps {
	entry: RecentEntry
	onOpen: EmptyVoid
	onForget: EmptyVoid
}

/**
 * the row opens the picture; the cross beside it only drops the row
 */
function RecentPicture({
	entry,

	onForget,
	onOpen,
}: RecentPictureProps) {
	const language = currentLanguage()
	const format = entry.format.toUpperCase()
	const opened = stampLabel(entry.openedAt, language)
	const openedTime = stampTooltip(entry.openedAt, language)
	const meta = t("filemenu.recent.meta", { 0: format, 1: opened })
	const forgetLabel = t("filemenu.recent.forget")

	return (
		<div className="file-menu__recent-item">
			<button type="button" className="file-menu__recent-open" onClick={onOpen}>
				<img className="file-menu__thumb" src={entry.thumbnail} alt="" />
				<span className="file-menu__recent-text">
					<div className="file-menu__recent-name" title={entry.name}>
						{entry.name}
					</div>
					<div
						className="file-menu__recent-meta"
						title={openedTime ?? undefined}
					>
						{meta}
					</div>
				</span>
			</button>
			<button
				type="button"
				className="file-menu__recent-forget"
				title={forgetLabel}
				aria-label={forgetLabel}
				onClick={onForget}
			>
				<Icon name="close" size={11} />
			</button>
		</div>
	)
}

export function RecentPictureList() {
	const files = useFileCommands()
	const {
		entries,

		forget,
	} = useRecents()

	if (!entries.length) {
		return (
			<div className="file-menu__recent-empty">
				{t("filemenu.recent.empty")}
			</div>
		)
	}

	return (
		<div className="file-menu__recent-list">
			{entries.map(entry => (
				<RecentPicture
					key={entry.name}
					entry={entry}
					onOpen={() => void files.openRecent(entry)}
					onForget={() => void forget(entry.name)}
				/>
			))}
		</div>
	)
}
