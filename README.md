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
    catalog.ts         # 项目名称、类型、简介、封面与路由
    resources.ts       # 资源导航分组与链接
    components/        # Header / Footer / SEO / ExperimentCard
  routes/
    +layout.ts         # prerender + trailingSlash
    +layout.svelte
    +page.svelte       # Lab 首页
    +error.svelte
    about/
    projects/          # 项目库与项目筛选
    resources/         # 资源导航
    lab/terrain/       # Canvas 线框地形原型
    lab/css/           # CSS Gradient Lab
    tools/json/        # JSON Formatter
static/                # favicon、og.png、robots、sitemap、.nojekyll
scripts/og.html        # 社交分享图源文件
```

## SvelteKit 3 的几个关键点

- 页面默认 `prerender = true`、`trailingSlash = "always"`，全部在构建时生成 HTML。
- `@sveltejs/adapter-static` 输出 `build/`。预渲染的 `404.html` 提供错误页，深层失效链接与关闭脚本的访问者也能返回工作台。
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

自定义域名当前已启用：`https://luoshengming.com.cn/` 是正式地址，`static/CNAME` 保存该域名并由 Pages 的 Custom domain 生效。GitHub Pages 会把项目预览地址 `https://luoshengming.github.io/luoshengming-lab/` 301 到自定义域名，因此分享和搜索引擎只需要使用正式地址。

DNS 保持指向 GitHub Pages：

| 类型  | 主机记录 | 值                       |
| ----- | -------- | ------------------------ |
| CNAME | `@`      | `luoshengming.github.io` |
| CNAME | `www`    | `luoshengming.github.io` |

自定义域名下 `actions/configure-pages` 给出的 `base_path` 为空，工作流自动读取，不需要改代码；`/luoshengming-lab` 只用于 CI 的 base-path 构建验证。

> `.com.cn` 域名需要在注册商完成实名认证。GitHub Pages 托管在境外，不需要 ICP 备案；但中国大陆访问 GitHub Pages 的稳定性取决于网络环境。

## 接入新作品

1. 在 `src/routes/tools/<slug>/+page.svelte` 新建实用工具，或在 `src/routes/lab/<slug>/+page.svelte` 新建交互实验。
2. 在 `src/lib/catalog.ts` 的 `projects` 加一条记录，填写名称、英文名、简介、类型、路由和搜索关键词。可选封面放在 `src/lib/images/`，以模块导入。
3. 页面引用 `ProjectHeading` 并传入该记录，即可复用标题、返回入口和 SEO。首页展示选集，项目库自动生成卡片、分类数量和搜索结果，项目自己的依赖留在项目路由内。
4. 将新页面的正式地址加到 `static/sitemap.xml`，运行 `pnpm check`、`pnpm test` 和 `pnpm build`。

外部资源在 `src/lib/resources.ts` 统一登记。每项包含稳定 ID、标题、网址、分类、用途、搜索关键词与图标。ID 也用于本机收藏。资源库支持分类直达链接，全站搜索可用 ⌘K 或 Ctrl+K 打开。

可用 `pnpm exec playwright install chromium webkit` 安装测试浏览器，再分别运行 `pnpm test:e2e` 和 `pnpm test:e2e --browser=webkit`。

构建后运行 `pnpm test:static`，验证实际发布目录下的静态 404、离线页面和工具交互。

## 工具约定

- JSON Formatter 和 CSS Gradient Lab 都是纯前端：不请求后端、不上传输入。
- JSON 编辑内容在当前标签页内切换工具时保留，刷新后清除。Schema 校验按需开启。超过 128 KB 的文档在 Web Worker 中分析，输入不被阻塞；Worker 不可用时回退到主线程。渐变预览和复制出的 CSS 共用同一份样式。
- 新增工具时，页面在无 JS 的情况下也要能读到标题和说明；交互失败不能导致整页空白。
- 工具页不引入服务端依赖；如果未来需要 API，放到外部服务或 Cloudflare/Vercel。

## 设计约定

- 导航参考 Apple Human Interface Guidelines。桌面使用顶部导航，窄屏使用常驻底部标签栏。
- 外观默认跟随系统，可切换浅色或深色。控件使用站点语义色，导航材质支持降低透明度。
- 动画保持克制，尊重 `prefers-reduced-motion`。
- 所有页面有唯一的 `<h1>`、`<title>`、canonical、OG/Twitter 和 JSON-LD。

## 社交分享图

`static/og.png` 是 1200×630 的静态图，源文件在 `scripts/og.html`。修改后用 Chrome 以 1200×630 视口截图覆盖即可。构建不需要额外依赖。
