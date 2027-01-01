import type { Meta, StoryObj } from "@storybook/react-vite"
import { TitleBar } from "./index"

const meta: Meta<typeof TitleBar> = {
	title: "Windows 11/TitleBar",
	component: TitleBar,
	parameters: { state: { ui: { uiStyle: "windows-11" } } },
}
export default meta

export const Default: StoryObj<typeof TitleBar> = {}
