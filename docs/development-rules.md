# Paint web - development rules

This is the single convention document for the app. How the repo is put together is in
[README.md](../README.md). All paths below are relative to the repo root, and `src/` is implied
for source folders. New markdown documents go in `docs/`, named in lower case with dashes
between words (`language-generation.md`); `README.md` stays at the root.

## 1. Types, interfaces and constants

- Used by one file only: declare it in that file, at the top (right after the imports, before
  functions and components), without `export`, not in a separate `types` or `constant` file.
- Shared by the files of one component folder: its `types.ts` or `constant.ts`.
- A constant that several component folders declare with the same value and purpose moves to
  `common/constant.ts`.
- Props holding only `children` use `ChildrenProps` from `types/components.types`; do not
  declare an interface for them.
- **Shared constants outside a component live in `common/constant.ts`**, one file, not one per
  root. `engine/`, `hooks/` and `store/` have no constants file, and a function file exports no
  constants. Objects and functions made by a call, such as `paint`, `store` or `useAppDispatch`,
  are not constants.
- Exported constants are named in `UPPER_SNAKE_CASE`. Drop `export` from a constant that no
  file imports.
- `constant.ts` files hold simple values only (literals, spreads or arithmetic on other
  constants). They hold no functions, no JSX and no values that need `map` / `filter` / loops /
  conditions to build: write those as functions in `common.ts`.
- `common/constant.ts` may import a **type** from any root and never a value, which keeps the
  layering intact. A browser probe in it is written `typeof window !== "undefined" && ...`, or
  the node tests fail with `window is not defined`.
- **A registry of live instances is not a constant.** `TOOLS` stays in
  `engine/tools/registry.ts`; moving it into `common/constant.ts` closes an import cycle on a
  class still being defined and `new FillTool()` throws.
- **Types shared across folders live in `types/<root>.types.ts`**, one file per root, imported
  by root specifier (`types/engine.types`), never `./types` or `../types`. A type that two or
  more component folders use goes in `types/components.types.ts`.
- Import a type only from a type module. Hooks, components, helpers and constant files never
  export or re-export a type.
- Use string unions; if an enum is needed, put it in `common/enums.ts`.
- Do not declare an object type nested inside another type; extract a separate `interface` and
  reference it.
- Do not name a contract file after a concept: a file holding only types is `types.ts` or
  `<root>.types.ts`. A `useX.ts` file exports a hook `useX`.
- Fields are required by default. A value that can be empty is `| null`; use `?` only when it
  can really be absent, such as optional React props.
- `common/` stays free of React, of the store and of the engine.

## 2. Writing code

- Prefer readable, explicit code and avoid unnecessary abbreviations; follow the style of the
  neighbouring code.
- Do not nest 3 or more function calls: `funcA(funcB(c))` is allowed, `funcA(funcB(funcC(d)))`
  needs an intermediate variable. Fluent chains do not count. The body of a callback is counted
  from its own start with the same limit. Test files are exempt from this rule.
- A function written inside a JSX prop may only do one thing, such as
  `onClick={() => dispatch(zoomIn())}`. A function that does two or more is declared in the
  component body and passed by name, such as `onClick={handleClose}`. A list item handler takes
  the item through such a one-call arrow or reads its key through `name` or `data-*`.
- A comment has at most one line of content, and a JSDoc comment at most two. JSDoc and block
  comments keep the multi-line format (`/**`, ` * content`, ` */`). This covers every file that
  takes comments, `Makefile`, YAML and nginx configuration included.
- TypeScript/React is indented with **tabs**, without semicolons.
- Code, comments, log strings, test names, commit messages and Markdown use plain ASCII
  punctuation. Translations in the CSV keep natural letters, and so does test input that checks
  how letters are handled. A test writes an expected symbol as a `\u` escape. A checklist in
  `docs/` marks a done item with ✅.
- **Prose follows the spelling the interface uses: `color`, not `colour`.**

## 3. Imports, exports and destructuring

- `import` statements sit together at the top of the file, with no function calls or
  declarations between them.
- Import across folders by root specifier: `assets`, `common`, `components`, `engine`, `hooks`,
  `locales`, `store`, `types`. Relative paths stay inside one folder such as a component folder.
- A new root is three edits: `tsconfig.json`, `ROOT_DIRS` in `vite.config.ts` and `importOrder`
  in `.prettierrc`. A root missing from the last one is sorted among the npm packages.
- **Do not collapse the two-entry `paths` pairs** in `tsconfig.json`.
- Order of `import` statements: builtins, packages, assets, constants, components, common
  functions, `engine`, `hooks`, `locales`, `store`, `types`, relative siblings, as listed in
  `importOrder` of [.prettierrc](../.prettierrc).
- Inside the braces of an `import`, follow what `yarn format` produces: alphabetical ignoring
  case, then the `type X` members, with no blank line.
- Inside the braces of an export, re-export or destructuring, variables/constants come first,
  then functions, then the `type` group; each group is alphabetical and separated by a blank line.
- A list of up to 3 members may stay on one line. More than 3 members go one member per line with
  a trailing comma. This applies to imports, exports, re-exports and destructuring.
- When editing a file, fix these in that file; do not reorganize unrelated files.

## 4. Component folders

Each component has a PascalCase folder in `components/`. Each file has one role:

| File | Holds |
| --- | --- |
| `index.tsx` | the component |
| `components.tsx` or `components/` | its sub-components |
| `hooks.ts` | its hooks |
| `common.ts` | its pure functions |
| `constant.ts` | its constants |
| `types.ts` | its types |
| `stories.tsx` | its Storybook stories |
| `<Name>.scss` | its styles |
| `*.test.ts(x)` | its tests |

`constant.ts` and `types.ts` hold only what several files of the folder share. A constant or type
used by one file is declared in that file, as section 1 says.

When a component file grows, move its logic to `hooks.ts` or `common.ts` and leave `index.tsx`
to read from the hook and return JSX.

A component that declares no variables and returns its JSX straight away is an arrow function
with an implicit return, `const Component = () => (...)`.

A component folder may import hooks, functions and sub-components from another component folder.

The Windows 11 folders (`components/*Windows11/`) keep the SCSS file names of their Windows 10
counterparts, such as `Ribbon.scss`, and a sub-component there may have its own, such as
`Shapes.scss`.

## 5. Layers, engine and store

```
src/engine/     no React import, ever. owns every bitmap.
src/store/      serializable scalars only.
src/components/ rendering.
```

- **`base` is never scaled by `devicePixelRatio`.** A 100x100 image would otherwise save as
  200x200 on a retina screen.
- **No `willReadFrequently` on `base` or `preview`.** It pins the surface to the CPU and costs
  well over a hundred megabytes on a large document. Pixel reads get a small scratch canvas.
- **The engine owns the canvas bitmap size**, React only sets the css size. Resizing while
  keeping pixels needs a snapshot taken before `.width` is assigned, which an effect runs too
  late to do.
- **Zoom scales through css width plus `image-rendering: pixelated`**, never by redrawing `base`.
- **Nothing non-serializable reaches the store**: no bitmaps, `FileSystemFileHandle` or `File`.
  Those live in module state (`common/fileSession.ts`); the store holds what the UI renders from.
- **One engine instance.** `engine/PaintEngine.ts` exports `paint`. Nothing else constructs a
  `Surface` or a `History`, and a component that needs pixels goes through `paint`.
- **The engine may import `store`, never `react-redux`.** The typed hooks sit in
  `store/hooks.ts` instead of `store/index.ts` for that reason.
- Components read the store with `useAppSelector` and dispatch with `useAppDispatch`. A selector
  does not build a new array/object on each call; select the data first, then `filter`/`map`.
- **A tool reads its state from `ToolContext`.** No module-level `store` import inside
  `engine/tools/`; a tool dispatches through `ctx.dispatch`.
- **A tool calls `ctx.markDirty(rect)` before writing those pixels into `base`**, never after.
  That call copies the old pixels onto the undo stack. Drawing on `preview` first is fine.
- **Live pointer values go through `engine/cursor.ts`**, the external store the status bar
  subscribes to, not through a slice.
- **One localStorage key**, `paint-web`, holding the whole `Settings` object.
  `common/settings.ts` is the only module that touches localStorage: a reader takes
  `readSettings().<field>`, a writer calls `writeSettings({ <field>: value })`. Adding a setting
  means a field on `Settings`, a default in `SETTINGS_DEFAULT` and a parser in `parseSettings`.
  A missing or damaged key is a first visit, and every field falls back on its own.
  `public/about.js` reads the same key by hand, outside the bundle.

## 6. CSS and time display

- Style with `className` and the SCSS file of the component folder. Global styles, design tokens
  and mixins go in `styles/`.
- Use `style` only for a value CSS cannot define, such as a position, size or color computed at
  run time. A value that CSS can define goes in a class.
- Class names follow BEM, one block per component: `.ribbon`, `.ribbon__tab`,
  `.ribbon__tab--active`, nested with `&__` and `&--`. Sub-components of a folder may add their
  own blocks to its SCSS file, such as `.ribbon-split`.
- The SCSS of a Windows 11 folder may restyle blocks of other components, inside
  `:where(html[data-ui-style="windows-11"])`.
- **Every overlay takes its `z-index` from a token** in `styles/tokens.scss`. A hard-coded
  `z-index` is how the Save as flyout ended up hidden behind the backstage. Stacking that stays
  inside one component is not an overlay and may use a small literal.
- A time from today shows the time only, with no tooltip. Any other day shows the date, and the
  tooltip shows the time only.

## 7. Icons

- **Every glyph is registered once** in `components/Icon/constant.ts` and used through
  `<Icon name="..." />`. A glyph the font lacks registers its width there and draws itself in
  `Icon/components.tsx`.
- **Class names are generated from the packages, never hand-typed.** `faVectorSquare` resolves
  to `fa-draw-square`, and aliases like that are why.
- **`main.tsx` imports only the styles in use** (`solid`, `regular`, `light`). Each extra style is another
  ~300 kB font file; check whether a `solid` glyph will do first.
- **Font Awesome uses Solid (`fas`) by default.** Only Windows 11 Quick Access Toolbar glyphs use
  Regular (`far`) through the `regular` prop on `Icon`. Select uses Light (`fal`).
- **`Icon` sizes a glyph with `font-size`, never `width`.** A fixed `width` does not scale a
  webfont glyph. Color and rotation may be set too.
- **Every glyph must exist in the installed Font Awesome Pro package and loaded style.**
  A missing glyph or an unloaded style renders as a blank box.
- **A canvas cursor takes path data** from `@fortawesome/pro-solid-svg-icons`, and only the
  solid style of that package is installed.
- **Hand-written SVG is for outlines that must be exact**: the gallery shapes, the app icons and
  the `SvgGlyph` drawings for glyphs the font lacks.
- **Never extract or reuse artwork from Microsoft binaries.**

## 8. Browser APIs

- **An API `lib.dom` does not declare is an ordinary interface**, declared in the file that calls
  it, or in `types/common.types.ts` when several files do, and reached with one cast at the call
  site, not an ambient `.d.ts` that widens `Window`. That keeps a missing feature a runtime check
  rather than a silent `undefined` call.
- The only ambient declarations for packages are `engine/gifenc.d.ts`, because `gifenc` ships no
  types, and `engine/libheif.d.ts`, because `libheif-js` types its raw module and not the decoder
  it exports.

## 9. A control with no behavior is disabled

The ribbon and the backstage are built from the full Paint design before the features behind
them exist. Every control that does nothing yet carries `disabled`.

**Derive it, do not list it.** Anything tool-shaped reads `engine/tools/registry`:

```tsx
import { TOOLS as IMPLEMENTED } from "engine/tools/registry"
disabled={!IMPLEMENTED[tool.id]}
```

Only a feature with nothing to derive from gets a literal `disabled` or a `pending` flag in its
constant table.

**Disabled has to look disabled.** `reset.scss` sets `button:disabled { color: #a0a0a0 }`, which
only reaches what inherits color. Two habits break it:

- an icon with a hard-coded color. `ShapeIcon` uses `stroke="currentColor"`, and an icon wrapper
  takes `color: var(--rb-ink)` rather than a literal gray.
- a `&:hover` without `:not(:disabled)`, which keeps lighting a dead button up.

A block redefines `--rb-ink` on its own `&:disabled` and the glyph inherits it.
`.ribbon-split__top` and `.ribbon-split__bottom` are not `.ribbon-btn` and carry their own copy.

**Do not paint a selected state on a disabled control.**

## 10. Localization

- **No user-visible string is written in a `.ts` or `.tsx` file**, `constant.ts` included.
  `locales/language.csv` is the only source; see [language-generation.md](language-generation.md).
- Ids and enum values (`'pencil'`), css class names, hex colors, font names, format names such
  as `PNG` and developer-only log text stay as they are.
- **A constant table holds the key, not the text**: `labelKey`, `titleKey`, `shortcutKey`. State
  does too: `ui.toast` holds a key, which lets a notice on screen follow a language change. A
  history step holds a `HistoryLabel` of keys, translated when the undo list is drawn.
- **Every key goes through `translate()`**, components as `translate as t`. Only `App` and the
  language decorator of `.storybook/preview.tsx` call `useTranslation()`, which re-renders the
  tree on a language change; no `React.memo` may cut that off.
- **A mark the interface needs is an icon, never a character**, in a string, the CSV or JSX.
  The Mac key symbols in `MAC_KEY_LABELS` are the exception, since they sit inside tooltip text
  where no icon can go. A unit symbol such as the degree sign is part of the text, not a mark.
- **Key tips are keys, not text.** The letters Alt shows over a control (`keyTip="SE"`,
  `data-keytip`) are written in code like an id and never get a CSV row.

## 11. Adding to a sectioned file

- In a file split into sections, such as `common/constant.ts` or `language.csv`, add to the right
  section at the alphabetical position or next to its group, without reordering the groups.
- One feature often spans several files; put each piece in its own place.

## 12. Tests

- **Vitest is pinned to 2.x**: 3.x needs Vite 6 and this repo is on Vite 5.
- **Config lives in `vite.config.ts`**, so tests resolve the root imports through the same alias
  list the app uses.
- **`environment: "node"`.** jsdom carries no canvas. Anything needing a real canvas is an
  end-to-end test, not a unit one. A component test that needs a DOM asks for jsdom in its own
  docblock, `// @vitest-environment jsdom`.
- **A unit test sits beside what it tests**, as `<name>.test.ts`. A test that covers several
  files of one folder may take a concept name, such as `tools.test.ts`. `describe` and `it` are
  imported from `vitest`; globals stay off.
- **Prefer a hand-written stand-in over a mocking framework.**
- **Visual specs live in `tests/`, outside `src/`.**
- **Every screen is captured in both languages.** Vietnamese runs longer than English.
- **The allowance is 40 pixels, not a percentage.** A tenth of a percent of a 1280x688 panel is
  some 900 pixels of license. The ratio stays as a second bound for a bigger capture.
- **Baselines are committed, and re-blessed only after looking at the diff.**
  `yarn test:visual:update` is never a reflex.

## 13. Checks and workflow

- No `console` in app code, `debugger`, `var` or trailing semicolons; use `===`. Limit files to
  250 lines (500 for files under `components/` and for `*.types.ts`), lines to 100 characters,
  functions to 5 parameters and block depth to 3. Exceptions to the file limit: `hooks.ts`,
  `common.ts`, `types.ts`, `constant.ts` and hook files (`use*.ts`, `hooks/` folders).
- Run `yarn typecheck`, `yarn test` and `yarn check:lang` before work is called done.
- `yarn check:format` is run by the user only. Do not run it when editing or checking code.
- **Formatting runs in two passes.** `yarn format` is `prettier --write` followed by
  `scripts/wrap-members.mjs`, which breaks lists of more than 3 members.
  - Do not run bare `prettier --write` or format-on-save with Prettier alone; both re-join
    four-member lists.
  - Do not add `prettier --check` to CI; `yarn check:format` is the check that belongs there.
- Do not commit unless asked, and make sure tests pass before asking to commit.

## Differences to note

The code has not been changed to match these rules:

- Some files are longer than the limits, such as `engine/PaintEngine.ts` and
  `engine/Surface.ts`.
