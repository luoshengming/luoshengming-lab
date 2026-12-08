# luoshengming lab

> 本仓库是私有工作区的发布快照；改动在上游完成，随发布提交带出。

`luoshengming.com.cn` 上的 Lab / 工作台：放小工具、交互实验和还没想清楚的东西。纯静态 SvelteKit 站点，托管在 GitHub Pages，没有服务器。

这是三个域名里的第三套实验：

- `luoshengming.com`：Next.js 16，应用 / 主站
- `luoshengming.cn`：Astro 7，内容 / 数字花园
- `luoshengming.com.cn`：SvelteKit 3，Lab / 工具

## 技术栈

| 层      | 选型                                           | 版本            |
| ------- | ---------------------------------------------- | --------------- |
| 框架    | SvelteKit（静态输出）                          | 3.5.1           |
| UI      | Svelte（runes）                                | 5.60.2          |
| 语言    | TypeScript（严格模式）                         | 6.0.3           |
| 构建    | Vite                                           | 8.4.1           |
| 样式    | Tailwind CSS 4                                 | 4.3.5           |
| 适配器  | `@sveltejs/adapter-static`                     | 4.0.1           |
| 编辑器  | CodeMirror 6                                   | 6.0.2           |
| 校验    | Ajv + jsonc-parser                             | 8.20 / 3.3      |
| UI 原语 | `bits-ui`                                      | 2.24.0          |
| Toast   | `svelte-sonner`                                | 1.2.3           |
| PWA     | `@vite-pwa/sveltekit`                          | 2.0.6           |
| 图标    | `@lucide/svelte`                               | 1.88.0          |
| 字体    | Geist / Geist Mono（Fontsource，本地自托管）   | 5.3.1           |
| 规范    | Biome（JS/TS/CSS/JSON）+ Prettier（`.svelte`） | 2.6.10 / 3.10.2 |
| 包管理  | pnpm                                           | 12.26.0         |
| 部署    | GitHub Pages（GitHub Actions）                 | -               |

> SvelteKit 3 的配置在 `vite.config.ts` 的 `withPwa(...)` 里，不再使用 `svelte.config.js`。内部模块用 `#lib`，`$lib` 已被移除。

## 本地开发

要求 Node.js >= 26.14.0。

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # 静态输出到 build/
pnpm preview    # 预览 build/
pnpm check      # svelte-check
pnpm lint       # biome check + prettier --check "**/*.svelte"
pnpm format     # biome check --write + prettier --write "**/*.svelte"
```

如果本机没有可用的 pnpm（Node 25 起不再随附 Corepack）：

```bash
npx --yes pnpm@12.26.0 install
npx --yes pnpm@12.26.0 dev
```

## 目录结构

```text
src/
  app.css              # 设计 token、lab 组件样式
  app.html             # HTML 骨架 + 主题初始化
  lib/
    site.ts            # 站点元信息
    components/        # Header / Footer / SEO / ExperimentCard
  routes/
    +layout.ts         # prerender + trailingSlash
    +layout.svelte
    +page.svelte       # Lab 首页
    +error.svelte
    about/
    lab/css/           # CSS Gradient Lab
    tools/json/        # JSON Formatter
static/                # favicon、og.png、robots、sitemap、.nojekyll
scripts/og.html        # 社交分享图源文件
```

## SvelteKit 3 的几个关键点

- 页面默认 `prerender = true`、`trailingSlash = "always"`，全部在构建时生成 HTML。
- `@sveltejs/adapter-static` 输出 `build/`；`fallback: "404.html"` 处理未知路径。
- 内部链接用 `resolve()`，静态资源用 `asset()`；`$app/paths` 不再导出 `base`。
- 当前页面 URL 用 `$app/state` 的 `page.url`，不要用旧的 stores。
- 不在 GitHub Pages 上做运行时 SSR、`+server.ts` API 或 form actions；需要时换 Cloudflare/Vercel adapter。

## 部署

`.github/workflows/deploy.yml` 在 push 到 `main` 后：

1. 安装依赖、运行 lint 和 `svelte-check`
2. 用 `actions/configure-pages` 获取 `base_path`
3. 以 `BASE_PATH` 构建，输出 `build/`
4. 上传并部署到 GitHub Pages

在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。

### 自定义域名 `luoshengming.com.cn`

当前 `luoshengming.com.cn` 和 `www.luoshengming.com.cn` 还是 CNAME 到 `luoshengming.com`，需要改成指向 GitHub Pages：

| 类型  | 主机记录 | 值                       |
| ----- | -------- | ------------------------ |
| CNAME | `@`      | `luoshengming.github.io` |
| CNAME | `www`    | `luoshengming.github.io` |

DNS 生效后：

1. 在 `static/CNAME` 写入 `luoshengming.com.cn`
2. 在 Pages 设置里把 Custom domain 设为 `luoshengming.com.cn`
3. 勾选 Enforce HTTPS，等待 GitHub 签发证书

在自定义域名生效前，预览地址是：

```text
https://luoshengming.github.io/luoshengming-lab/
```

工作流会自动从 `configure-pages` 读取 `base_path`，切换自定义域名不需要改代码。

> `.com.cn` 域名需要在注册商完成实名认证。GitHub Pages 托管在境外，不需要 ICP 备案；但中国大陆访问 GitHub Pages 的稳定性取决于网络环境。

## 工具约定

- JSON Formatter 和 CSS Gradient Lab 都是纯前端：不请求后端、不上传输入。
- 新增工具时，页面在无 JS 的情况下也要能读到标题和说明；交互失败不能导致整页空白。
- 工具页不引入服务端依赖；如果未来需要 API，放到外部服务或 Cloudflare/Vercel。

## 设计约定

- 深色优先的 Lab / 工作台风格：近黑背景、lime/cyan 信号色、网格、等宽标签。
- 浅色模式完整可用；颜色 token 在 `src/app.css`。
- 动画保持克制，尊重 `prefers-reduced-motion`。
- 所有页面有唯一的 `<h1>`、`<title>`、canonical、OG/Twitter 和 JSON-LD。

## 社交分享图

`static/og.png` 是 1200×630 的静态图，源文件在 `scripts/og.html`。修改后用 Chrome 以 1200×630 视口截图覆盖即可。构建不需要额外依赖。
