# toolkit

站点自带的构建与导出校验工具。Node ≥ 26.14 直接运行 TypeScript，无构建步骤；目录随站点一起导出到公开仓库，自包含、不引用外部工作区。

| 文件             | 用途                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------- |
| `export.ts`      | 构建后校验页面 SEO 与体积预算，生成 `build/sitemap.xml`（`pnpm build` 末尾执行）       |
| `static.test.ts` | 静态导出验收（`pnpm test:static`，需先 `pnpm build`）：sitemap、离线访问与服务更新行为 |
| `og.html`        | `static/og.png` 的源文件                                                               |

## og.html

`static/og.png` 的源文件。修改后重新生成 1200×630 的分享图：

1. 用 Chrome 打开 `toolkit/og.html`
2. 把视口设为 1200×630
3. 截图并覆盖 `static/og.png`

生成图已经提交，构建流程不需要 Chrome 或截图依赖。
