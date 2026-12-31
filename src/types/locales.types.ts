export type Language = "en" | "vi"

/**
 * values for the {0}, {1} placeholders inside a translated string
 */
export type TranslateParams = Record<string, string | number>
