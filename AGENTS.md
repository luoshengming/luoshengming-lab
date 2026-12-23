# AGENTS.md

This repository hosts the Lab / workbench at `luoshengming.com.cn` and is the third technical experiment among the three sites. Read this file before changing code.

## Tech stack

- SvelteKit 3 (static output, prerender, adapter-static)
- Svelte 5 (runes: `$state`, `$derived`, `$props`)
- TypeScript 7 (strict mode; SvelteKit 3.5's peer range includes `^7.1.0`; `svelte-check`'s TS7 support needs `@sveltejs/ts-content-mapper` and a top-level `contentMappers` entry in tsconfig)
- Vite 8 + Tailwind CSS 4 + `@tailwindcss/vite`
- `@lucide/svelte` icons; self-hosted Geist / Geist Mono through Fontsource
- Biome for JS/TS/CSS/JSON; Prettier + `prettier-plugin-svelte` for `.svelte`
- Vitest 5 + Testing Library for unit tests; Playwright for E2E smoke tests
- pnpm 12; Node >= 26.14.0

Dependency policy: prefer latest releases, subject to SvelteKit 3's peer range. `minimumReleaseAge: 0` in `pnpm-workspace.yaml` is intentional; run the complete checks after every upgrade.

## Common commands

```bash
pnpm dev        # vite dev
pnpm build      # Static output to build/
pnpm preview    # Preview build/
pnpm test       # Vitest unit tests
pnpm test:e2e   # Playwright smoke tests
pnpm test:static # Static 404 and offline navigation, after pnpm build
pnpm check      # svelte-check
pnpm lint       # biome check + prettier --check "**/*.svelte"
pnpm format     # biome check --write + prettier --write "**/*.svelte"
```

If pnpm is unavailable locally, use `npx --yes pnpm@12.26.0 <command>`. Node 25 and later no longer ship Corepack; do not recommend `corepack pnpm`.

Run at least these commands before committing:

```bash
pnpm lint
pnpm check
pnpm test
pnpm build
```

For changes to interaction, also run `pnpm test:e2e` and `pnpm exec playwright test --browser=webkit` after installing the respective Playwright browsers. Run `pnpm test:static` on both the root and subpath builds. For new work, follow the project registration checklist in README.md. Keep the checks for offline routes, two-tab updates, keyboard navigation and large text intact.

## Architectural constraints (important)

- Fully static site: keep `adapter-static` and `prerender = true`; never introduce runtime SSR, `+server.ts` APIs, form actions, or any server-side dependency.
- If server-side capability is required, switch to a Cloudflare/Vercel adapter instead of trying to run it on GitHub Pages.
- SvelteKit 3 configuration belongs in `sveltekit()` inside `vite.config.ts`; **never** create `svelte.config.js`.
- Use `#lib` for internal modules (the package.json imports field); `$lib` was removed in SvelteKit 3.
- Use `pageHref()` from `#lib/links.ts` for internal page links; it resolves the route against the base and adds the trailing slash the static export and offline precache require. Use `asset()` for static assets; never construct base paths manually.
- Use `page.url` from `$app/state` for the current URL; do not use legacy stores.
- Every page must be prerenderable at build time; new dynamic routes must provide `entries` or be changed to static pages.
- Tool pages are frontend-only: never upload user input or call external APIs.
- The theme initialization script must run in `<head>` of `app.html` without FOUC; hide the theme toggle when JS is unavailable.

## Code organization

- `src/lib/site.ts`: site metadata and sister-site links; `src/lib/links.ts`: the trailing-slash link helper.
- `src/lib/catalog.ts`: typed project registry. A tool requires an icon, an experiment requires a cover. Each guide gives a reproducible action, implementation and tradeoff. Validate these against the actual renderer, worker or transform. The curated tour is in `src/lib/components/ProjectTour.svelte`.
- `src/lib/resources.ts`: resource IDs, categories and links. Keep IDs stable for saved bookmarks. `navigation.ts` derives destinations. Never copy catalog counts into assertions.
- `src/lib/tool-drafts.ts`: capture typed tool inputs at unmount within the root layout only. Never put user content in storage, URLs, or history snapshots. Explicit reload clears drafts. `UpdateNotice.svelte` requests activation only after confirmation. Never reload another editing tab on controller change. Preserve access to previously visited tools when old chunks are removed.
- `src/lib/components/`: site chrome (Header, Footer, ThemeToggle, GlobalSearch), SEO, and the project/resource/terrain UI.
- `src/hooks.server.ts`: build-time `transformPageChunk` that drops the `app.html` fallback `<title>` when a page already emits its title via `SEO.svelte`; no runtime server.
- `src/routes/+layout.ts`: `prerender` and `trailingSlash`; `src/routes/+layout.svelte`: fonts, global CSS, Header/Footer, and skip link.
- `src/routes/`: home, `about/`, `projects/`, `resources/`, `tools/<slug>/`, `lab/<slug>/`, and the static `404.html` route. The JSON tool analyzes large documents in `src/lib/json-analysis.worker.ts` with a main-thread fallback.
- `src/app.css`: design tokens, lab component styles, preview grid, and reduced motion.
- `static/`: icons, og.png, robots, CNAME and .nojekyll. `pnpm build` runs `toolkit/export.ts` to validate SEO and size limits and generate the sitemap from the rendered pages. Never edit the generated XML.

## SEO / accessibility

- Every page sets a unique `<title>`, description, canonical, OG/Twitter metadata, and JSON-LD through `SEO.svelte`.
- Each page may have only one `<h1>`.
- Icon links must have accessible names; purely decorative SVGs need `aria-hidden="true"`.
- Preserve keyboard access: visible focus ring, skip link, and keyboard-operable destination links on desktop and mobile.
- Maintain at least 4.5:1 contrast for body text; avoid excessively low opacity for small monospace text.
- Respect `prefers-reduced-motion`; tool pages must still show their titles and descriptions without JS.

## Design conventions

- Follow Apple's Human Interface Guidelines for navigation hierarchy, adaptive layout, legibility, and touch targets. Use persistent bottom destinations on compact screens.
- Default to the system appearance and support manual light and dark overrides. Use semantic theme tokens and an opaque fallback for navigation materials.
- Prefer system sans for interface text, with Geist as a fallback. Use monospace for code.
- Containers use `.site-frame` (72rem, shared shell); tool panels preserve the consistency of `lab-panel` / `lab-button` / `lab-input`.
- Do not introduce an animation library; prefer Svelte state and CSS for interaction.

## Formatting and checks

- Prettier owns `.svelte`; do not use Biome's Svelte formatter (it is experimental).
- Biome handles TS/JS/CSS/JSON/Markdown; `.svelte` is deliberately excluded from Biome checks.
- Shared style with the Vibe repo: 2 spaces, 100-column width, single quotes, semicolons, trailing commas, LF; Biome applies it to TS/JS/CSS/JSON/Markdown and Prettier to `.svelte`.
- Biome parses Markdown frontmatter; code fences follow the same baseline.
- Import organizing stays Biome-local; its output differs from the root oxfmt and cannot be aligned by configuration.
- Never commit `build/`, `.svelte-kit/`, or `node_modules/`.
- After upgrading dependencies, run `pnpm lint && pnpm check && pnpm build`.

## Deployment and domains

- Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages.
- `actions/configure-pages` supplies `base_path`, injected into the build through `BASE_PATH`; it is empty while the custom domain is active.
- Preview URL `https://luoshengming.github.io/luoshengming-lab/` redirects to the custom domain.
- Custom domain `luoshengming.com.cn` is configured through `static/CNAME` and the Pages custom domain; keep the `@` and `www` DNS records pointed at `luoshengming.github.io`.
- Never commit secrets, `.env`, local paths, or private project data.

## Relationship to the other two sites

- `.com` — Next.js 16: application / main site.
- `.cn` — Astro 7: content / digital garden.
- `.com.cn` — SvelteKit 3: Lab / tools.
- The three sites do not share a runtime; mutual content and link references are sufficient.
- Do not copy Astro components or Next.js patterns directly into this project; follow SvelteKit 3 idioms.
