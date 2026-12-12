import { type Project, projectList } from './catalog.ts';

export const recentKey = 'lab:recent-projects:v1';

export function recentProjects(): Project[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(recentKey) ?? '[]');
    if (!Array.isArray(stored)) return [];
    const result: Project[] = [];
    for (const route of stored) {
      const project = projectList.find((item) => item.route === route);
      if (project && !result.includes(project)) result.push(project);
      if (result.length === 3) break;
    }
    return result;
  } catch {
    return [];
  }
}

// Never retain document inputs, search queries, or shared URL fragments.
export function recordProject(project: Project) {
  try {
    const others = recentProjects().filter((item) => item.route !== project.route);
    localStorage.setItem(
      recentKey,
      JSON.stringify([project, ...others].slice(0, 3).map((item) => item.route)),
    );
  } catch {
    // The tools do not require history.
  }
}

export function clearRecentProjects() {
  try {
    localStorage.removeItem(recentKey);
  } catch {
    // The workbench still hides this section for the current visit.
  }
}
