# Paint web

A browser-based drawing app built with React and TypeScript. The application runs
entirely on the client, with no backend or database server. Images are processed
locally in the browser.

## Technology

| Area | Technologies |
| --- | --- |
| Interface | React 18, TypeScript, SCSS, Font Awesome Free |
| State management | Redux Toolkit, React Redux |
| Drawing and image processing | Canvas 2D, Web Workers, WebAssembly, gifenc, libheif-js |
| Localization | i18next, react-i18next |
| Browser storage and offline support | localStorage, IndexedDB, service worker, web app manifest |
| Development and build | Vite 5, Yarn Classic |
| Testing and component development | Vitest, React Testing Library, Playwright, Storybook |

## Architecture

The React interface handles presentation and user interaction. Shared hooks connect
the interface to application commands, the drawing engine, and Redux state.

The drawing engine owns canvas rendering, image data, and editing history outside
React. Redux holds serializable application and interface state. Browser APIs
provide local file access, storage, and offline support. The production build is a
static site.

## Project structure

| Directory | Contents |
| --- | --- |
| `src/` | Application entry points and the modules below |
| `src/components/` | React components grouped by interface area, with related styles, hooks, and stories |
| `src/hooks/` | Shared React hooks for application commands, keyboard shortcuts, and browser events |
| `src/engine/` | Canvas rendering, drawing tools, editing history, image codecs, workers, and related unit tests |
| `src/store/` | Redux store configuration, typed hooks, and domain state slices |
| `src/common/` | Shared constants and helpers for files, settings, storage, and browser APIs |
| `src/types/` | Shared TypeScript types grouped by module |
| `src/locales/` | Translation CSV, generated language JSON files, i18next setup, and generation scripts |
| `src/styles/` | Global styles, resets, design tokens, and SCSS mixins |
| `src/assets/` | Assets imported by the application |
| `public/` | Static introduction page, app icons, web app manifest, and service worker |
| `tests/` | Playwright specs, shared browser test helpers, and visual snapshot baselines |
| `.storybook/` | Storybook configuration and shared story setup |
| `.github/workflows/` | GitHub Actions deployment workflow |
| `scripts/` | Service worker build utilities and formatting and localization checks |
| `deploy/` | nginx configuration and HTTP security headers for Docker hosting |
| `docs/` | Project coding conventions |

Root configuration includes `package.json`, TypeScript and Vite configuration,
Playwright configuration, `Dockerfile`, `Makefile`, and `wrangler.jsonc`.
Generated production assets go into `dist/`.

## Prerequisites

- Git to clone the repository.
- Node.js 24 LTS recommended.
- Yarn Classic 1.x.
- A modern browser.

Python 3 is needed only to regenerate localization files. Playwright requires its
own Chromium installation for browser tests. Docker is not required for local
development.

## Run locally

```sh
git clone https://github.com/hieunm22/paint-web.git
cd paint-web
yarn install
yarn dev
```

Open <http://localhost:3004>. No backend service or environment variables are
required for local development.

For a local preview of the production build:

```sh
yarn build
yarn preview
```

Open the URL printed by Vite. Build output is written to `dist/`.

## Testing

Install project dependencies with `yarn install` first. Unit and component tests
use Vitest; browser, visual, performance, and offline tests use Playwright.

```sh
yarn typecheck
yarn test
```

Install Chromium once before running browser tests:

```sh
yarn playwright install chromium
```

On Linux or CI, use `yarn playwright install --with-deps chromium` when browser
system libraries are also needed. Playwright starts the application server
automatically.

| Command | Coverage |
| --- | --- |
| `yarn test:watch` | Unit and component tests in watch mode |
| `yarn test:e2e` | Editing, saving, large-canvas rendering, pressure input, and touch targets |
| `yarn test:visual` | Ribbon and menu screenshots in English and Vietnamese |
| `yarn test:perf` | Drawing performance checks |
| `yarn test:browser` | All regular browser tests followed by performance checks |
| `yarn test:offline` | Production build and offline browser checks |

For a focused browser test:

```sh
yarn playwright test --project=chromium tests/save.test.ts
```

Visual baselines are stored in `tests/snapshots/`. After an intentional interface
change, run `yarn test:visual:update` and review the resulting image changes.

## Development tools

| Command | Purpose |
| --- | --- |
| `yarn storybook` | Start Storybook at <http://localhost:6006> |
| `yarn build-storybook` | Build a static Storybook site |
| `yarn format` | Format source files |
| `yarn check:format` | Check member wrapping conventions |
| `yarn check:lang` | Check localization conventions |
| `yarn lang` | Regenerate localization files with Python 3 |

See [Development rules](docs/development-rules.md) before contributing.

## Generate language files

Edit `src/locales/language.csv`, then run `yarn lang` and `yarn check:lang`. See
[Language generation](docs/language-generation.md) for the CSV format and rules.

## Deployment

The application builds to static files in `dist/`; it does not require a Node.js
server in production. Serve it over HTTPS for browser APIs that require a secure
origin.

### GitHub Actions

The [Deploy workflow](.github/workflows/deploy.yml) supports GitHub Pages,
Cloudflare, and a Docker-based VPS. Pushes to `master` deploy automatically,
except changes limited to `README.md` and `docs/`.

Set the repository variable `DEPLOY_TARGET` under **Settings > Secrets and
variables > Actions**. It defaults to `pages` when unset.

| Target | Required setup |
| --- | --- |
| `pages` | Enable GitHub Pages with **GitHub Actions** as its source |
| `cloudflare` | Repository variable `CLOUDFLARE_ACCOUNT_ID` and secret `CLOUDFLARE_API_TOKEN` with deployment permissions |
| `vps` | Repository variables `SERVER_IP`, `SSH_PORT`, and secret `SSH_PRIVATE_KEY` for root SSH access |

For a manual deployment, open **Actions > Deploy > Run workflow** and select the
target. This selection overrides `DEPLOY_TARGET`.

The VPS workflow currently expects the checkout at `/root/projects/paint-web`
and nvm at `/root/.nvm/nvm.sh`. Prepare that checkout or update `APP_DIR` in the
workflow before using this target. The server needs Git, Node.js, Yarn, Make, and
Docker. The workflow replaces the server checkout with the selected remote branch
and runs `make publish-sync`, which rebuilds and replaces the application container.
Keep server-only changes outside that checkout.

Optional deployment notifications use the repository variable `TELEGRAM_CHAT_ID`
and secret `TELEGRAM_BOT_TOKEN`.

### Manual Docker deployment

On a host with Node.js, Yarn, and Docker installed, run from the repository root:

```sh
yarn install --frozen-lockfile
yarn build
docker build -t paint-web .
docker run --name paint-web -d -p 3004:80 --restart unless-stopped paint-web
```

The container serves the build through nginx at port 3004 on the host. Configure a
reverse proxy with HTTPS for public access. nginx settings and security headers
live in `deploy/`.

Alternatively, `make publish-sync` installs dependencies, builds, and replaces the
existing `paint-web` container. Use `make logs` to view its logs.

### Manual Cloudflare deployment

With access to a Cloudflare account:

```sh
yarn build
npx wrangler login
npx wrangler deploy
```

The [Wrangler configuration](wrangler.jsonc) publishes `dist/` as static assets.
Docker/nginx configuration does not apply to Cloudflare or GitHub Pages.

## Project independence

Paint web is an independent personal project. It is not affiliated with,
endorsed by, or sponsored by Microsoft. Microsoft and Paint are trademarks of
Microsoft Corporation. No Microsoft code, artwork, icons, sounds, or other
proprietary assets are used.
