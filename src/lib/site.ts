export const site = {
  name: "luoshengming lab",
  title: "luoshengming lab — 小工具与交互实验",
  description:
    "一个放小工具、交互实验和未完成想法的工作台。没有服务器，只有静态文件和一点 JavaScript。",
  url: "https://luoshengming.com.cn",
  locale: "zh-CN",
  author: {
    name: "luoshengming",
    github: "https://github.com/luoshengming",
  },
  sibling: {
    next: "https://luoshengming.com",
    astro: "https://luoshengming.cn",
  },
  stack: [
    "SvelteKit 3",
    "Svelte 5",
    "Tailwind CSS 4",
    "adapter-static",
    "TypeScript 6",
  ],
} as const;
