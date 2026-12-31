import i18next from "i18next"
import type { TranslateParams } from "types/locales.types"

/**
 * the engine and history labels translate here, with no React to hand
 * i18n.ts is left alone, keeping the bootstrap out of the engine's graph
 */
export function translate(key: string, params?: TranslateParams): string {
	if (!i18next.isInitialized) return key

	return i18next.t(key, params ?? {})
}
