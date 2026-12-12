export const resourceCategories = {
  design: '设计参考',
  development: '开发文档',
  creation: '创作工具',
} as const;
export type ResourceCategory = keyof typeof resourceCategories;

export const resources = [
  {
    id: 'hig',
    title: 'Apple 设计指南',
    short: 'Apple HIG',
    url: 'https://developer.apple.com/design/human-interface-guidelines/',
    description: '了解 Apple 平台的导航、排版与交互原则。',
    category: 'design',
    icon: 'Layers3',
    color: 'violet',
    keywords: 'HIG Human Interface Guidelines 苹果 设计规范',
  },
  {
    id: 'figma',
    title: 'Figma Community',
    short: 'Figma',
    url: 'https://www.figma.com/community',
    description: '发现可复用的界面模板、组件与设计文件。',
    category: 'design',
    icon: 'PenTool',
    color: 'figma',
    keywords: '设计系统 素材 原型 社区',
  },
  {
    id: 'lucide',
    title: 'Lucide Icons',
    short: 'Lucide',
    url: 'https://lucide.dev/icons/',
    description: '查找线性图标，调整大小、颜色和笔画。',
    category: 'design',
    icon: 'Feather',
    color: 'coral',
    keywords: 'SVG 图标 设计素材',
  },
  {
    id: 'fonts',
    title: 'Google Fonts',
    short: 'Google Fonts',
    url: 'https://fonts.google.com/',
    description: '用自己的文字预览字体，比较字重与风格。',
    category: 'design',
    icon: 'Type',
    color: 'indigo',
    keywords: '字体 排印 typography',
  },
  {
    id: 'mdn',
    title: 'MDN Web Docs',
    short: 'MDN',
    url: 'https://developer.mozilla.org/zh-CN/',
    description: '查阅 HTML、CSS、JavaScript 和浏览器 API。',
    category: 'development',
    icon: 'CodeXml',
    color: 'blue',
    keywords: '前端 JavaScript 开发参考 文档',
  },
  {
    id: 'github',
    title: 'GitHub',
    short: 'GitHub',
    url: 'https://github.com/explore',
    description: '查找开源项目、示例代码与开发工具。',
    category: 'development',
    icon: 'GitHubIcon',
    color: 'graphite',
    keywords: 'Git 仓库 开源 代码',
  },
  {
    id: 'caniuse',
    title: 'Can I use',
    short: 'Can I use',
    url: 'https://caniuse.com/',
    description: '核对 Web 特性在不同浏览器中的支持情况。',
    category: 'development',
    icon: 'MonitorSmartphone',
    color: 'amber',
    keywords: '兼容性 浏览器 CSS 支持',
  },
  {
    id: 'webkit',
    title: 'WebKit',
    short: 'WebKit',
    url: 'https://webkit.org/',
    description: '浏览 Safari 引擎的新特性、文章与开发资料。',
    category: 'development',
    icon: 'Globe',
    color: 'sky',
    keywords: 'Apple 苹果 Safari 浏览器',
  },
  {
    id: 'svelte',
    title: 'Svelte Playground',
    short: 'Svelte',
    url: 'https://svelte.dev/playground',
    description: '在线编写、运行和分享 Svelte 组件。',
    category: 'creation',
    icon: 'Braces',
    color: 'orange',
    keywords: '代码 原型 在线编辑器 Svelte',
  },
  {
    id: 'oklch',
    title: 'OKLCH Color Picker',
    short: 'OKLCH',
    url: 'https://oklch.com/',
    description: '用明度、色度和色相调出需要的颜色。',
    category: 'creation',
    icon: 'Palette',
    color: 'rose',
    keywords: '颜色 配色 CSS',
  },
  {
    id: 'codepen',
    title: 'CodePen',
    short: 'CodePen',
    url: 'https://codepen.io/',
    description: '在浏览器里制作和探索前端交互原型。',
    category: 'creation',
    icon: 'FlaskConical',
    color: 'teal',
    keywords: '实验 Demo HTML CSS JavaScript',
  },
  {
    id: 'contrast',
    title: 'Contrast Checker',
    short: 'WebAIM',
    url: 'https://webaim.org/resources/contrastchecker/',
    description: '检查文字与背景的对比度，验证阅读体验。',
    category: 'creation',
    icon: 'Contrast',
    color: 'mint',
    keywords: 'WCAG 无障碍 对比度 可访问性',
  },
] as const;
export type Resource = (typeof resources)[number];
function byId(id: Resource['id']): Resource {
  const item = resources.find((resource) => resource.id === id);
  if (!item) throw new Error(`Unknown resource: ${id}`);
  return item;
}

const featured = (['hig', 'mdn', 'figma', 'github', 'lucide', 'fonts'] as const).map(byId);

export const savedKey = 'lab:resource-bookmarks:v1';

export function savedResourceIds(): string[] | null {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(savedKey) ?? '[]');
    if (Array.isArray(ids))
      return resources
        .filter((resource) => ids.includes(resource.id))
        .map((resource) => resource.id);
  } catch {
    // Don't mistake blocked reads for an empty list when merging writes.
    return null;
  }
  return [];
}

export function quickResources(saved: readonly string[]) {
  const favorites = resources.filter((resource) => saved.includes(resource.id));
  return [...favorites, ...featured.filter((resource) => !saved.includes(resource.id))].slice(
    0,
    featured.length,
  );
}

export function matchesTerms(text: string, query: string) {
  const searchable = text.toLowerCase();
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => searchable.includes(term));
}

export function matchesResource(resource: Resource, query: string) {
  return matchesTerms(
    [
      resource.title,
      resource.short,
      new URL(resource.url).hostname,
      resource.description,
      resource.keywords,
      resourceCategories[resource.category],
    ].join(' '),
    query,
  );
}
