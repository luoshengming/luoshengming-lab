# AGENTS.md

This repository hosts the Lab / workbench at `luoshengming.com.cn` and is the third technical experiment among the three sites. Read this file before changing code.

## Tech stack

- SvelteKit 3 (static output, prerender, adapter-static)
- Svelte 5 (runes: `$state`, `$derived`, `$props`)
- TypeScript 6 (strict mode; SvelteKit 3's peer range is still ^6, so do not upgrade to 7)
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

## Architectural constraints (important)

- Fully static site: keep `adapter-static` and `prerender = true`; never introduce runtime SSR, `+server.ts` APIs, form actions, or any server-side dependency.
- If server-side capability is required, switch to a Cloudflare/Vercel adapter instead of trying to run it on GitHub Pages.
- SvelteKit 3 configuration belongs in `sveltekit()` inside `vite.config.ts`; **never** create `svelte.config.js`.
- Use `#lib` for internal modules (the package.json imports field); `$lib` was removed in SvelteKit 3.
- Use `resolve()` from `$app/paths` for internal links and `asset()` for static assets; never construct base paths manually.
- Use `page.url` from `$app/state` for the current URL; do not use legacy stores.
- Every page must be prerenderable at build time; new dynamic routes must provide `entries` or be changed to static pages.
- Tool pages are frontend-only: never upload user input or call external APIs.
- The theme initialization script must run in `<head>` of `app.html` without FOUC; hide the theme toggle when JS is unavailable.

## Code organization

- `src/lib/site.ts`: site metadata and sister-site links.
- `src/lib/components/`: Header, Footer, SEO, ExperimentCard, ThemeToggle, and GitHubIcon.
- `src/routes/+layout.ts`: `prerender` and `trailingSlash`.
- `src/routes/+layout.svelte`: fonts, global CSS, Header/Footer, and skip link.
- `src/routes/tools/json/`: JSON tools using Svelte 5 runes.
- `src/routes/lab/css/`: CSS gradient experiments.
- `src/app.css`: design tokens, lab component styles, preview grid, and reduced motion.
- `static/`: favicon, og.png, robots, sitemap, `.nojekyll`; add `CNAME` only after DNS takes effect.

## SEO / accessibility

- Every page sets a unique `<title>`, description, canonical, OG/Twitter metadata, and JSON-LD through `SEO.svelte`.
- Each page may have only one `<h1>`.
- Icon links must have accessible names; purely decorative SVGs need `aria-hidden="true"`.
- Preserve keyboard access: visible focus ring, skip link, and keyboard-operable mobile `<details>` menus.
- Maintain at least 4.5:1 contrast for body text; avoid excessively low opacity for small monospace text.
- Respect `prefers-reduced-motion`; tool pages must still show their titles and descriptions without JS.

## Design conventions

- Dark-first Lab / workbench style: near-black background, lime/cyan signal colors, grids, and monospace labels.
- The light mode must remain fully functional; use only tokens from `src/app.css`.
- Headings use sans (Geist); labels, code, and metadata use mono (Geist Mono).
- Containers use `max-w-6xl`; tool panels preserve the consistency of `lab-panel` / `lab-button` / `lab-input`.
- Do not introduce an animation library; prefer Svelte state and CSS for interaction.

## Formatting and checks

- Prettier owns `.svelte`; do not use Biome's Svelte formatter (it is experimental).
- Biome handles TS/JS/CSS/JSON; `.svelte` is deliberately excluded from Biome checks.
- Never commit `build/`, `.svelte-kit/`, or `node_modules/`.
- After upgrading dependencies, run `pnpm lint && pnpm check && pnpm build`.

## Deployment and domains

- Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages.
- `actions/configure-pages` supplies `base_path`, injected into the build through `BASE_PATH`; it becomes empty after the custom domain takes effect.
- Preview URL: `https://luoshengming.github.io/luoshengming-lab/`.
- Custom domain `luoshengming.com.cn`: point both `@` and `www` DNS CNAME records to `luoshengming.github.io`; add `static/CNAME` and configure the Pages custom domain only after DNS takes effect.
- Never commit secrets, `.env`, local paths, or private project data.

## Relationship to the other two sites

- `.com` — Next.js 16: application / main site.
- `.cn` — Astro 7: content / digital garden.
- `.com.cn` — SvelteKit 3: Lab / tools.
- The three sites do not share a runtime; mutual content and link references are sufficient.
- Do not copy Astro components or Next.js patterns directly into this project; follow SvelteKit 3 idioms.
