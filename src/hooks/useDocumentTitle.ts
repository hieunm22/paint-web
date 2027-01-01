import { useEffect } from "react"
import { windowTitle } from "store/common"
import { useAppSelector } from "store/hooks"
import { currentLanguage } from "locales/i18n"

/**
 * file name, unsaved star and language of the browser tab
 * index.html only carries the bare product name
 */
export function useDocumentTitle() {
	const language = currentLanguage()
	const fileName = useAppSelector(s => s.doc.fileName)
	const isDirty = useAppSelector(s => s.doc.isDirty)

	useEffect(() => {
		document.title = windowTitle(fileName, isDirty)
	}, [fileName, isDirty, language])
}
