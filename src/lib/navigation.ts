import {
  Bookmark,
  BookOpen,
  Compass,
  FlaskConical,
  Grid2x2,
  Info,
  Palette,
  SlidersHorizontal,
} from '@lucide/svelte';
import { filterProjects } from './catalog.ts';
import { pageHref } from './links.ts';
import {
  matchesResource,
  matchesTerms,
  type ResourceCategory,
  resourceCategories,
  resources,
} from './resources.ts';

export const sections = [
  { label: '工作台', route: '/', icon: Compass, keywords: '首页 home' },
  { label: '资源导航', route: '/resources', icon: Grid2x2, keywords: '资源库 resources' },
  { label: '项目库', route: '/projects', icon: FlaskConical, keywords: '全部项目 projects' },
  {
    label: '关于',
    route: '/about',
    icon: Info,
    keywords: '作者 作品导览 技术 取舍 about luoshengming',
  },
] as const;

const icons = { design: Palette, development: BookOpen, creation: SlidersHorizontal };
export const groups = Object.keys(resourceCategories) as ResourceCategory[];
export const collections = [
  { id: 'saved', label: '我的收藏', icon: Bookmark },
  ...groups.map((id) => ({ id, label: resourceCategories[id], icon: icons[id] })),
] as const;

export type ResourceScope = 'all' | (typeof collections)[number]['id'];
export function scopeUrl(group: ResourceScope) {
  return pageHref('/resources') + (group === 'all' ? '' : `?group=${group}`);
}

export function searchDestinations(query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const entries = [
    ...sections
      .filter((s) => matchesTerms(`${s.label} ${s.keywords}`, term))
      .map((s) => ({ title: s.label, icon: s.icon, href: pageHref(s.route), hint: '站内页面' })),
    ...collections
      .filter((c) => matchesTerms(c.label, term))
      .map((c) => ({ title: c.label, icon: c.icon, href: scopeUrl(c.id), hint: '资源分类' })),
    ...filterProjects(term, 'all').map((p) => ({
      title: p.title,
      project: p,
      href: pageHref(p.route),
      hint: p.english,
    })),
    ...resources
      .filter((r) => matchesResource(r, term))
      .map((r) => ({ title: r.title, resource: r, href: r.url, hint: new URL(r.url).hostname })),
  ];
  function rank(entry: (typeof entries)[number]) {
    const title = entry.title.toLowerCase();
    if (title === term) return 0;
    if (title.startsWith(term)) return 1;
    return matchesTerms(title, term) ? 2 : 3;
  }
  return entries.sort((a, b) => rank(a) - rank(b));
}
