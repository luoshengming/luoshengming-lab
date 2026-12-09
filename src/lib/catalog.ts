import gradientCover from "#lib/images/gradient.webp";
import jsonCover from "#lib/images/json.webp";
import terrainCover from "#lib/images/terrain.webp";
import type { RouteId } from "$app/types";

export const categories = { tool: "实用工具", experiment: "交互实验" } as const;
export type Category = keyof typeof categories;

export interface Project {
  title: string;
  english: string;
  description: string;
  category: Category;
  route: RouteId;
  keywords: string[];
  cover?: string;
}

export const projects = {
  json: {
    title: "JSON 格式化",
    english: "JSON Formatter",
    description: "格式化、压缩和校验 JSON，数据始终留在浏览器。",
    category: "tool",
    route: "/tools/json",
    keywords: ["JSONC", "Schema", "开发", "数据"],
    cover: jsonCover,
  },
  gradient: {
    title: "渐变实验室",
    english: "CSS Gradient Lab",
    description: "调整颜色与角度，实时预览并复制 CSS 渐变。",
    category: "experiment",
    route: "/lab/css",
    keywords: ["颜色", "设计", "CSS", "配色"],
    cover: gradientCover,
  },
  terrain: {
    title: "线框地形",
    english: "Wireframe Terrain",
    description: "用高度、密度与视角，塑造一片自己的数字地形。",
    category: "experiment",
    route: "/lab/terrain",
    keywords: ["生成艺术", "Canvas", "地形", "3D", "原型"],
    cover: terrainCover,
  },
} satisfies Record<string, Project>;

export const projectList: Project[] = Object.values(projects);

export function filterProjects(query: string, category: Category | "all") {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return projectList.filter((project) => {
    const searchable = [
      project.title,
      project.english,
      project.description,
      categories[project.category],
      ...project.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (category === "all" || project.category === category) &&
      words.every((word) => searchable.includes(word))
    );
  });
}
