# luoshengming lab

`luoshengming.com.cn` 上的 Lab / 工作台：收录能在浏览器里直接使用的开发工具和交互作品。纯静态 SvelteKit 站点，托管在 GitHub Pages，没有服务器。

这是三个域名里的第三套实验：

- `luoshengming.com`：Next.js 16，数字花园的 Next.js 实现
- `luoshengming.cn`：Astro 7，数字花园的内容与阅读基准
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

> 版本以 `package.json` 为准。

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
pnpm test       # Vitest 单测
pnpm test:e2e   # Playwright（需先安装浏览器）
pnpm test:static  # 构建后验证静态 404 与离线导航
pnpm knip       # 未使用文件 / 依赖检查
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
  hooks.server.ts      # 构建期去重 app.html 默认 <title>（页面标题来自 SEO.svelte）
  lib/
    site.ts            # 站点元信息
    catalog.ts         # 作品元数据、体验动作与实现取舍
    tool-drafts.ts     # 标签页内存草稿
    bookmarks.svelte.ts # 资源收藏与存储失败提示
    resources.ts       # 资源导航、收藏与首页快捷入口
    navigation.ts      # 站点分区、分类链接和搜索排序
    workbench.ts       # 最近使用的项目
    trails.ts          # 光轨配色、参数和分享链接
    draw-trails.ts     # 预览与导出共用的绘制函数
    components/        # Header / Footer / SEO / ExperimentCard
  routes/
    +layout.ts         # prerender + trailingSlash
    +layout.svelte
    +page.svelte       # Lab 首页
    +error.svelte
    about/
    projects/          # 项目库与项目筛选
    resources/         # 资源导航
    lab/trails/        # 光轨壁纸生成器
    lab/particles/     # 粒子流场与帧导出
    lab/terrain/       # 线框地形与 OBJ 导出
    lab/css/           # CSS Gradient Lab
    tools/json/        # JSON 格式化、压缩与 Schema 校验
    tools/regex/       # 正则调试
    tools/time/        # 时间戳转换与时区对照
    tools/codec/       # 文本编解码与 UTF-8 字节
    tools/color/       # 配色、文字对比度与 CSS 色阶
static/                # favicon、og.png、CNAME、robots、sitemap、.nojekyll
toolkit/export.ts      # 构建后导出校验与 sitemap 生成
toolkit/static.test.ts # 静态导出验收（pnpm test:static）
toolkit/og.html        # 社交分享图源文件
```

## SvelteKit 3 的几个关键点

- 页面默认 `prerender = true`、`trailingSlash = "always"`，全部在构建时生成 HTML。
- `@sveltejs/adapter-static` 输出 `build/`。预渲染的 `404.html` 提供错误页，深层失效链接与关闭脚本的访问者也能返回工作台。
- 内部页面链接用 `pageHref()`，静态资源用 `asset()`；`$app/paths` 不再导出 `base`。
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

1. 在 `src/routes/tools/<slug>/+page.svelte` 或 `src/routes/lab/<slug>/+page.svelte` 实现作品。页面引用 `ProjectHeading`，传入项目记录。工具编辑内容用 `useDraft` 读取 `saved` 并通过 `capture` 注册离开时要保留的输入。只保存必要的原始参数，不缓存计算结果、Worker 或 DOM。
2. 在 `src/lib/catalog.ts` 的 `projects` 登记作品。实用工具提供图标，交互实验提供封面。用 `guide` 写清一个实际能做的动作、实现机制和设计取舍。核对界面用词和实现，避免写入未经测量的性能结论。
3. 快捷导航、项目库、搜索、详情说明和站点地图自动接入。首页选集和 `ProjectTour` 是人工策展入口，按需调整。作品链接只复制当前站点的页面地址，光轨配方使用单独的分享入口。
4. 为新增行为补测试。运行本页开发命令中的 lint、check、test、build、test:static 和浏览器用例。验证默认路径和设置 `BASE_PATH=/luoshengming-lab` 的构建，确认页面可离线打开，窄屏、键盘、双倍字号、深浅外观及无脚本说明均可用。

外部资源在 `src/lib/resources.ts` 统一登记。每项包含稳定 ID、标题、网址、分类、用途、搜索关键词与图标。ID 也用于本机收藏。资源库支持分类直达链接、网格和列表视图，分类数量随搜索词更新。用 ⌘K 或 Ctrl+K 搜索页面、分类、项目和资源。

可用 `pnpm exec playwright install chromium webkit` 安装测试浏览器，再分别运行 `pnpm test:e2e` 和 `pnpm exec playwright test --browser=webkit`。

构建会由 `toolkit/export.ts` 检查标题、描述、正式地址和分享地址，生成 `build/sitemap.xml`，排除 404。单页 HTML、单个脚本、全部脚本的 gzip 上限分别是 16、180、512 KiB，整站静态文件上限是 4096 KiB。超过预算时先检查资源尺寸和懒加载边界。构建后运行 `pnpm test:static`，验证生成物、离线访问、真实版本切换和两个标签页之间的隔离。

## 工具约定

- 工具在浏览器内运行，不上传输入。站内切换时草稿保留在当前标签页的内存，主动刷新或关闭标签页后清除。新版就绪时可暂缓更新，确认操作只刷新发起更新的标签页。其他仍打开旧版本的标签页可以返回已访问过的工具取回草稿，进入未访问的页面前会提示刷新。收藏写入失败时页面会提示并在当前标签页保留改动。下次编辑时会把暂存的增删合并到最新的收藏列表。「我的工具」可以从项目库选择一至五项，自定义设置只保存路由。首页优先显示收藏的资源，最近使用仅在本机保存最多三个项目的路由，可以清除。
- 光轨壁纸支持在首页试色、播放和调节相位，进入编辑器时保留当前构图。动态预览需要主动开启。PNG 按选定尺寸重新绘制，配方链接只包含版本、配色、构图参数和输出格式。
- JSON 普通格式化不加载 Schema 编译器，开启校验或输入超过 128 Ki 个 UTF-16 代码单元时按需启动 Worker。Worker 不可用时回退到本地计算。
- 正则调试使用独立 Worker，支持命名分组和替换预览。执行超过两秒会终止，Worker 不可用时保留编辑能力。
- 时间转换接受秒、毫秒或带时区的日期。编解码支持 UTF-8 文本的 Base64、Base64URL、URL 组件、十六进制和 JSON 字符串转换。
- 配色工作室采用不透明 sRGB，支持颜色格式转换、文字对比度建议及 CSS 色阶导出。渐变预览和复制出的 CSS 共用同一份样式。
- 粒子流场可以用手指、鼠标或方向键控制，导出当前帧 PNG。线框地形可旋转查看，OBJ 以 Y 轴向上导出网格，视角不改变顶点。
- 新增工具时，页面在无 JS 的情况下也要能读到标题和说明；交互失败不能导致整页空白。
- 工具页不引入服务端依赖；如果未来需要 API，放到外部服务或 Cloudflare/Vercel。

## 设计约定

- 导航参考 Apple Human Interface Guidelines。桌面使用顶部导航，窄屏使用常驻底部标签栏。点击桌面品牌旁或手机底栏中央的快捷导航，可直接切换项目、打开资源分类和收藏。
- 外观默认跟随系统，可切换浅色或深色。控件使用站点语义色，导航材质支持降低透明度。
- 动画保持克制，尊重 `prefers-reduced-motion`。
- 所有可索引页面有唯一的 `<h1>`、`<title>`、canonical、OG/Twitter 和 JSON-LD。

## 社交分享图

`static/og.png` 是 1200×630 的静态图，源文件在 `toolkit/og.html`。修改后用 Chrome 以 1200×630 视口截图覆盖即可。构建不需要额外依赖。
