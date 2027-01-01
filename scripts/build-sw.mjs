#!/usr/bin/env node

import { createHash } from "node:crypto"
import {
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync,
} from "node:fs"
import {
	dirname,
	join,
	relative,
	resolve,
	sep,
} from "node:path"
import { fileURLToPath } from "node:url"
import { ON_DEMAND } from "./precache.config.mjs"

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(SCRIPT_DIR, "..")
const DIST = resolve(REPO, "dist")
const WORKER = resolve(DIST, "sw.js")

const SKIP = "/sw.js"

function onDemand(url) {
	const name = url.slice(url.lastIndexOf("/") + 1)
	return ON_DEMAND.some(prefix => name.startsWith(prefix))
}

const START = "/* precache:start */"
const END = "/* precache:end */"

function built(dir, found = []) {
	for (const entry of readdirSync(dir)) {
		if (entry.startsWith(".")) continue

		const path = join(dir, entry)
		const stats = statSync(path)
		if (stats.isDirectory()) built(path, found)
		else found.push(path)
	}
	return found
}

function urls() {
	const paths = built(DIST).map(path => {
		const parts = relative(DIST, path).split(sep)
		return `/${parts.join("/")}`
	})
	const served = paths
		.filter(url => url !== SKIP && !onDemand(url))
		.sort()
	return ["/", ...served]
}

function cacheName(shell) {
	const list = shell.join("\n")
	const digest = createHash("sha1").update(list).digest("hex")
	return `paint-web-${digest.slice(0, 8)}`
}

function block(shell) {
	const rows = shell.map(url => `\t"${url}",`)
	return [
		START,
		`const CACHE = "${cacheName(shell)}"`,
		"",
		"/** every file a cold start needs, written by scripts/build-sw.mjs. */",
		`const SHELL = [\n${rows.join("\n")}\n]`,
		END,
	].join("\n")
}

const worker = readFileSync(WORKER, "utf8")
const start = worker.indexOf(START)
const end = worker.indexOf(END)
if (start < 0 || end < 0) {
	console.error("build-sw: no precache markers in dist/sw.js")
	process.exit(1)
}

const shell = urls()
const head = worker.slice(0, start)
const tail = worker.slice(end + END.length)
writeFileSync(WORKER, `${head}${block(shell)}${tail}`)
console.log(`build-sw: ${shell.length} files precached`)
