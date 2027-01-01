import { defineConfig, devices } from "@playwright/test"

const PORT = 3004

/**
 * the frame budget cannot be measured while other browsers hold the cpu
 */
const PERFORMANCE = "**/performance.test.ts"

const OFFLINE = "**/offline.test.ts"

/**
 * the ribbon screenshots, the editing flows, and the frame budget. the unit
 * tests run in vitest under node
 */
export default defineConfig({
	testDir: "./tests",
	snapshotDir: "./tests/snapshots",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	reporter: process.env.CI ? "github" : "list",
	use: {
		baseURL: `http://localhost:${PORT}`,
		channel: process.env.PLAYWRIGHT_CHANNEL,
		viewport: { width: 1280, height: 800 },
		deviceScaleFactor: 1,
	},
	expect: {
		toHaveScreenshot: { maxDiffPixels: 40, maxDiffPixelRatio: 0.001 },
	},
	projects: [
		{
			name: "chromium",
			testIgnore: [PERFORMANCE, OFFLINE],
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "performance",
			testMatch: PERFORMANCE,
			fullyParallel: false,
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: {
		command: "yarn dev",
		url: `http://localhost:${PORT}`,
		reuseExistingServer: !process.env.CI,
		timeout: 60_000,
	},
})
