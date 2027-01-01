import { useEffect } from "react"
import { useFileCommands } from "hooks/useFileCommands"

/**
 * the files an installed app was opened with, which lib.dom does not declare
 */
interface LaunchParams {
	files: FileSystemFileHandle[]
}

interface LaunchQueue {
	setConsumer: (consumer: (params: LaunchParams) => void) => void
}

interface LaunchWindow {
	launchQueue?: LaunchQueue
}

/**
 * the file arrives as a handle through the launch queue rather than through a picker
 */
export function useLaunchFiles() {
	const files = useFileCommands()

	useEffect(() => {
		const queue = (window as unknown as LaunchWindow).launchQueue
		if (!queue) return

		queue.setConsumer(params => {
			const handle = params.files[0]
			if (!handle) return

			void handle
				.getFile()
				.then(file => files.openPicked({ file, handle }))
				.catch(() => undefined)
		})
	}, [files])
}
