export type Theme = 'light' | 'dark';
export type ProjectTab = 'main' | 'system-tools' | 'fullstack' | 'data' | 'all';
export const DEFAULT_VISIBLE_PROJECTS = 3;
export function resolveTheme(saved: string | null, prefersDark: boolean): Theme {
  return saved === 'light' || saved === 'dark' ? saved : prefersDark ? 'dark' : 'light';
}
export function externalLinks(links: { code?: string; demo?: string }) {
  return [{ label: 'View Code', href: links.code }, { label: 'Live Demo', href: links.demo }]
    .filter((link): link is { label: string; href: string } => Boolean(link.href && /^https:\/\/[^\s/]+/.test(link.href)));
}
export function isCompactProjectTab(tab: ProjectTab): boolean {
  return tab === 'all';
}
export function selectProjectsForTab<T extends { id: string }>(
  items: readonly T[],
  tab: ProjectTab,
  tabById: Readonly<Record<string, Exclude<ProjectTab, 'main' | 'all'> | undefined>>,
  mainLimit = DEFAULT_VISIBLE_PROJECTS,
): T[] {
  if (tab === 'main') return items.slice(0, mainLimit);
  if (tab === 'all') return [...items];
  return items.filter(item => tabById[item.id] === tab);
}
