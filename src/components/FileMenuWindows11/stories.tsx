import type { Meta, StoryObj } from "@storybook/react-vite"
import { FileMenu } from "./index"

const meta: Meta<typeof FileMenu> = {
	title: "Windows 11/FileMenu",
	component: FileMenu,
	parameters: { state: { ui: { uiStyle: "windows-11" } } },
}
export default meta

export const Default: StoryObj<typeof FileMenu> = {}
