# AGENTS.md

本仓库是 `luoshengming.com.cn` 上的 Lab / 工作台，也是三个站点里的第三套技术实验。修改代码前请先读完本文件。

## 技术栈

- SvelteKit 3（静态输出、prerender、adapter-static）
- Svelte 5（runes：`$state`、`$derived`、`$props`）
- TypeScript 6（严格模式；SvelteKit 3 peer 仍是 ^6，不要升 7）
- Vite 8 + Tailwind CSS 4 + `@tailwindcss/vite`
- `@lucide/svelte` 图标；Fontsource 自托管 Geist / Geist Mono
- Biome 负责 JS/TS/CSS/JSON；Prettier + `prettier-plugin-svelte` 负责 `.svelte`
- pnpm 12；Node >= 22.23.4

依赖策略：优先 latest，但以 SvelteKit 3 的 peer range 为准。`pnpm-workspace.yaml` 的 `minimumReleaseAge: 0` 是刻意配置；升级后必须跑完整检查。

## 常用命令

```bash
pnpm dev        # vite dev
pnpm build      # 静态输出到 build/
pnpm preview    # 预览 build/
pnpm check      # svelte-check
pnpm lint       # biome check + prettier --check "**/*.svelte"
pnpm format     # biome check --write + prettier --write "**/*.svelte"
```

如果本机没有 pnpm，使用 `npx --yes pnpm@12.23.0 <command>`。Node 25 起不再随附 Corepack，不要推荐 `corepack pnpm`。

提交前至少跑：

```bash
pnpm lint
pnpm check
pnpm build
```

## 架构约束（重要）

- 纯静态站点：保持 `adapter-static` 和 `prerender = true`，禁止引入运行时 SSR、`+server.ts` API、form actions 或任何服务端依赖。
- 需要服务端能力时，换 Cloudflare/Vercel adapter，不要试图在 GitHub Pages 上跑。
- SvelteKit 3 的配置在 `vite.config.ts` 的 `sveltekit()` 里；**不要**新建 `svelte.config.js`。
- 内部模块用 `#lib`（package.json 的 imports）；`$lib` 在 SvelteKit 3 已移除。
- 内部链接用 `$app/paths` 的 `resolve()`，静态资源用 `asset()`；不要手拼 base path。
- 当前 URL 用 `$app/state` 的 `page.url`；不要用旧 stores。
- 页面必须能在构建时预渲染；新增动态路由要提供 `entries` 或改为静态页面。
- 工具页是纯前端：不要上传用户输入，不要调用外部 API。
- 主题初始化脚本必须放在 `app.html` 的 `<head>`，无 FOUC；主题切换按钮在无 JS 时隐藏。

## 代码组织

- `src/lib/site.ts`：站点元信息、姊妹站链接。
- `src/lib/components/`：Header、Footer、SEO、ExperimentCard、ThemeToggle、GitHubIcon。
- `src/routes/+layout.ts`：`prerender` 与 `trailingSlash`。
- `src/routes/+layout.svelte`：字体、全局 CSS、Header/Footer、skip link。
- `src/routes/tools/json/`：JSON 工具（Svelte 5 runes）。
- `src/routes/lab/css/`：CSS 渐变实验。
- `src/app.css`：设计 token、lab 组件样式、preview grid、reduced motion。
- `static/`：favicon、og.png、robots、sitemap、`.nojekyll`；`CNAME` 在 DNS 生效后加入。

## SEO / 可访问性

- 每个页面通过 `SEO.svelte` 设置唯一 `<title>`、description、canonical、OG/Twitter 和 JSON-LD。
- 每个页面只允许一个 `<h1>`。
- 图标链接必须有可访问名称；纯装饰 SVG 加 `aria-hidden="true"`。
- 保持键盘可达：focus ring、skip link、移动端 `<details>` 菜单。
- 颜色对比度至少 4.5:1；小号 mono 文本不要用低透明度。
- 动画尊重 `prefers-reduced-motion`；工具页在无 JS 时仍应显示标题和说明。

## 设计约定

- 深色优先的 Lab / 工作台风格：近黑背景、lime/cyan 信号色、网格、等宽标签。
- 浅色模式完整可用；颜色只使用 `src/app.css` 的 token。
- 标题用 sans（Geist），标签/代码/元信息用 mono（Geist Mono）。
- 容器 `max-w-6xl`；工具面板保持 `lab-panel` / `lab-button` / `lab-input` 的一致性。
- 不引入动画库；交互优先用 Svelte 状态和 CSS。

## 格式化与检查

- `.svelte` 由 Prettier 负责；不要用 Biome 的 Svelte formatter（实验性）。
- Biome 负责 TS/JS/CSS/JSON；`.svelte` 已从 Biome 的检查范围排除。
- 不要提交 `build/`、`.svelte-kit/`、`node_modules/`。
- 依赖升级后跑 `pnpm lint && pnpm check && pnpm build`。

## 部署与域名

- push 到 `main` 触发 `.github/workflows/deploy.yml`，构建并部署到 GitHub Pages。
- `actions/configure-pages` 提供 `base_path`，通过 `BASE_PATH` 注入构建；自定义域名生效后为空。
- 预览地址：`https://luoshengming.github.io/luoshengming-lab/`。
- 自定义域名 `luoshengming.com.cn`：DNS 的 `@`/`www` CNAME 指向 `luoshengming.github.io`；DNS 生效后再加 `static/CNAME` 并设置 Pages Custom domain。
- 不要提交密钥、`.env`、本地路径或私有项目数据。

## 与另外两个站点的关系

- `.com` Next.js 16：应用 / 主站。
- `.cn` Astro 7：内容 / 数字花园。
- `.com.cn` SvelteKit 3：Lab / 工具。
- 三个站点不共享运行时；保持内容/链接的相互引用即可。
- 不要把 Astro 的组件或 Next 的模式直接搬进来；按 SvelteKit 3 的惯用法写。
