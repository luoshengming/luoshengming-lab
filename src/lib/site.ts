export const site = {
  name: "Luo Lab",
  title: "探索工作台 · Luo Lab",
  description:
    "luoshengming 的个人实验工作台，收录可在浏览器里使用的小工具、交互原型和开发资源。",
  url: "https://luoshengming.com.cn",
  locale: "zh-CN",
  author: { name: "luoshengming", github: "https://github.com/luoshengming" },
  sibling: {
    next: "https://luoshengming.com",
    astro: "https://luoshengming.cn",
  },
} as const;

export function canonicalPageUrl(pathname: string, base: string) {
  const url = new URL(site.url);
  const isMountedPath = pathname === base || pathname.startsWith(`${base}/`);
  url.pathname = isMountedPath ? pathname.slice(base.length) : pathname;
  return url.toString();
}
