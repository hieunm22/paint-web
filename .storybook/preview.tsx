import { useEffect, useLayoutEffect, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Provider } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import type { Decorator, Preview } from "@storybook/react-vite"
import { LANGUAGES } from "common/constant"
import { setLanguage } from "locales/i18n"
import { reducer, store } from "store"
import type { Language } from "types/locales.types"
import type { RootState } from "types/store.types"
import type { StoryState } from "types/storybook.types"
import "../src/styles/reset.scss"
import "../src/styles/tokens.scss"
import "../src/styles/windows11.scss"
import "./preview.scss"
// the two styles the icon registry uses, as main.tsx loads them
import "@fortawesome/fontawesome-free/css/fontawesome.css"
import "@fortawesome/fontawesome-free/css/solid.css"
import "@fortawesome/fontawesome-free/css/regular.css"

const emptyStore = configureStore({ reducer })
const baseState = emptyStore.getState()

function merged(state: StoryState): RootState {
	const next = { ...baseState } as Record<string, object>
	for (const [slice, patch] of Object.entries(state)) {
		next[slice] = { ...next[slice], ...patch }
	}

	return next as RootState
}

function storeFor(state: StoryState | undefined) {
	if (!state) return store

	const preloadedState = merged(state)

	return configureStore({ reducer, preloadedState })
}

const withStore: Decorator = (Story, { parameters }) => {
	const state = parameters.state as StoryState | undefined
	const storyStore = useMemo(() => storeFor(state), [state])
	useLayoutEffect(() => {
		document.documentElement.dataset.uiStyle = storyStore.getState().ui.uiStyle
	}, [storyStore])

	return (
		<Provider store={storyStore}>
			<Story />
		</Provider>
	)
}

const withLanguage: Decorator = (Story, { globals }) => {
	// stories translate with no hook of their own and re-render from here
	useTranslation()
	useEffect(() => {
		setLanguage(globals.language as Language)
	}, [globals.language])

	return <Story />
}

const preview: Preview = {
	decorators: [withStore, withLanguage],
	globalTypes: {
		language: {
			toolbar: {
				icon: "globe",
				items: LANGUAGES.map(language => ({
					value: language.id,
					title: language.id,
				})),
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { language: "en" },
	parameters: {
		layout: "centered",
		controls: { matchers: { color: /(color|hex)$/i } },
	},
	tags: ["autodocs"],
}

export default preview
