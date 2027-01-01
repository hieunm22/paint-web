import type { Meta, StoryObj } from "@storybook/react-vite"
import { Ribbon } from "./index"

const meta: Meta<typeof Ribbon> = {
	title: "Windows 11/Ribbon",
	component: Ribbon,
	parameters: { state: { ui: { uiStyle: "windows-11" } } },
}
export default meta

export const Default: StoryObj<typeof Ribbon> = {}
