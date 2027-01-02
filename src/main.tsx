import { StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { registerServiceWorker } from "common/pwa"
import { readSettings } from "common/settings"
import "locales/i18n"
import App from "./App"
import { store } from "store"
import "./styles/reset.scss"
import "./styles/tokens.scss"
// only the styles the registry uses; all.css would pull every Pro family.
import "@fortawesome/fontawesome-pro/css/fontawesome.css"
import "@fortawesome/fontawesome-pro/css/solid.css"
import "@fortawesome/fontawesome-pro/css/regular.css"
import "@fortawesome/fontawesome-pro/css/light.css"

document.documentElement.dataset.uiStyle = readSettings().uiStyle

registerServiceWorker()

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<Provider store={store}>
			<Suspense fallback={null}>
				<App />
			</Suspense>
		</Provider>
	</StrictMode>,
)
