import { useSyncExternalStore } from "react"
import { getAnnouncement, subscribeAnnouncement } from "engine/announce"
import { translate as t } from "locales/translate"
import "./LiveRegion.scss"

/**
 * reads out what the picture just did, which a canvas cannot say for itself
 */
export function LiveRegion() {
	const message = useSyncExternalStore(subscribeAnnouncement, getAnnouncement)

	return (
		<div
			className="live-region"
			role="status"
			aria-live="polite"
			aria-atomic
			aria-label={t("live.region.label")}
		>
			{message}
		</div>
	)
}
