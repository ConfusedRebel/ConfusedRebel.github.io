import type { SkillLeaf, SkillRole, SkillTreeBranch } from './data.ts';

export const GRAPH_WIDTH = 1040;
export const GRAPH_HEIGHT = 860;
export const GRAPH_CX = GRAPH_WIDTH / 2;
export const GRAPH_CY = GRAPH_HEIGHT / 2;
export const GRAPH_GROUP_RADIUS = 152;
export const GRAPH_TECH_RADIUS = 278;
export const GRAPH_CHILD_RADIUS = 378;

export type GraphBranchNode = {
  id: SkillTreeBranch['id'];
  title: string;
  icon: string;
  accent: SkillTreeBranch['accent'];
  x: number;
  y: number;
  angle: number;
  count: number;
};

export type GraphLeafNode = SkillLeaf & {
  branchId: SkillTreeBranch['id'];
  branchTitle: string;
  groupId: string;
  groupLabel: string;
  parentName: string | null;
  depth: 1 | 2;
  x: number;
  y: number;
  angle: number;
};

export type SkillGraphLayout = {
  width: number;
  height: number;
  cx: number;
  cy: number;
  branches: GraphBranchNode[];
  leaves: GraphLeafNode[];
};

export function normalizeSkillQuery(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function flattenSkillLeaves(items: readonly SkillLeaf[]): SkillLeaf[] {
  const out: SkillLeaf[] = [];
  for (const item of items) {
    out.push(item);
    if (item.children?.length) {
      out.push(...flattenSkillLeaves(item.children));
    }
  }
  return out;
}

export function countSkillLeaves(branches: readonly SkillTreeBranch[]): number {
  let total = 0;
  for (const branch of branches) {
    for (const group of branch.groups) {
      total += flattenSkillLeaves(group.items).length;
    }
  }
  return total;
}

function matchesContainerLabel(label: string, query: string): boolean {
  const normalized = normalizeSkillQuery(label);
  if (normalized.startsWith(query)) return true;
  return normalized.split(/[^a-z0-9]+/).some(word => word.startsWith(query));
}

function filterLeafList(
  items: readonly SkillLeaf[],
  role: SkillRole,
  query: string,
  containerMatched: boolean,
): SkillLeaf[] {
  const filtered: SkillLeaf[] = [];

  for (const item of items) {
    const roleMatches = role === 'all' || item.roles.includes(role);
    const selfQueryMatches = !query || containerMatched || normalizeSkillQuery(item.name).includes(query);
    const filteredChildren = item.children?.length
      ? filterLeafList(item.children, role, query, containerMatched || (Boolean(query) && normalizeSkillQuery(item.name).includes(query)))
      : [];

    if ((roleMatches && selfQueryMatches) || filteredChildren.length > 0) {
      filtered.push(
        filteredChildren.length > 0
          ? { ...item, children: filteredChildren }
          : { name: item.name, roles: item.roles, isConcept: item.isConcept },
      );
    }
  }

  return filtered;
}

export function filterSkillTree(
  branches: readonly SkillTreeBranch[],
  role: SkillRole,
  rawQuery: string,
): SkillTreeBranch[] {
  const query = normalizeSkillQuery(rawQuery);
  const result: SkillTreeBranch[] = [];

  for (const branch of branches) {
    const branchMatchesQuery = query.length > 0 && matchesContainerLabel(branch.title, query);
    const filteredGroups = [];

    for (const group of branch.groups) {
      const containerMatched = branchMatchesQuery || (query.length > 0 && matchesContainerLabel(group.label, query));
      const matchedItems = filterLeafList(group.items, role, query, containerMatched);
      if (matchedItems.length > 0) {
        filteredGroups.push({ ...group, items: matchedItems });
      }
    }

    if (filteredGroups.length > 0) {
      result.push({ ...branch, groups: filteredGroups });
    }
  }

  return result;
}

export function projectsForTechnology<T extends { id: string; title: string; technologies: readonly string[] }>(
  name: string,
  projects: readonly T[],
): T[] {
  const target = normalizeSkillQuery(name);
  if (!target) return [];
  return projects.filter(project =>
    project.technologies.some(tech => normalizeSkillQuery(tech) === target),
  );
}

export function buildSkillGraphLayout(branches: readonly SkillTreeBranch[]): SkillGraphLayout {
  const branchCount = branches.length;
  const graphBranches: GraphBranchNode[] = [];
  const graphLeaves: GraphLeafNode[] = [];

  const branchEntries = branches
    .map(branch => {
      const topItems: { item: SkillLeaf; groupId: string; groupLabel: string; slots: number }[] = [];
      let totalSlots = 0;
      let totalNodes = 0;

      for (const group of branch.groups) {
        for (const item of group.items) {
          const childCount = item.children?.length ?? 0;
          const slots = Math.max(1, childCount);
          topItems.push({ item, groupId: group.id, groupLabel: group.label, slots });
          totalSlots += slots;
          totalNodes += 1 + childCount;
        }
      }

      return { branch, topItems, totalSlots, totalNodes };
    })
    .filter(entry => entry.totalSlots > 0);

  const totalSlotsAll = branchEntries.reduce((sum, entry) => sum + entry.totalSlots, 0);

  if (totalSlotsAll === 0 || branchCount === 0) {
    return {
      width: GRAPH_WIDTH,
      height: GRAPH_HEIGHT,
      cx: GRAPH_CX,
      cy: GRAPH_CY,
      branches: graphBranches,
      leaves: graphLeaves,
    };
  }

  const gapRad = (9 * Math.PI) / 180;
  const usableRad = Math.PI * 2 - branchEntries.length * gapRad;
  const slotRad = usableRad / totalSlotsAll;

  let cursor = -Math.PI * 0.85;

  for (const { branch, topItems, totalSlots, totalNodes } of branchEntries) {
    const sectorSpan = totalSlots * slotRad;
    const midAngle = cursor + sectorSpan / 2;

    graphBranches.push({
      id: branch.id,
      title: branch.title,
      icon: branch.icon,
      accent: branch.accent,
      x: Number((GRAPH_CX + Math.cos(midAngle) * GRAPH_GROUP_RADIUS).toFixed(2)),
      y: Number((GRAPH_CY + Math.sin(midAngle) * GRAPH_GROUP_RADIUS).toFixed(2)),
      angle: midAngle,
      count: totalNodes,
    });

    let itemCursor = cursor;
    for (const { item, groupId, groupLabel, slots } of topItems) {
      const itemSpan = slots * slotRad;
      const parentAngle = itemCursor + itemSpan / 2;
      const children = item.children ?? [];
      const radius = children.length > 0 ? GRAPH_TECH_RADIUS : GRAPH_CHILD_RADIUS;

      graphLeaves.push({
        ...item,
        branchId: branch.id,
        branchTitle: branch.title,
        groupId,
        groupLabel,
        parentName: null,
        depth: 1,
        x: Number((GRAPH_CX + Math.cos(parentAngle) * radius).toFixed(2)),
        y: Number((GRAPH_CY + Math.sin(parentAngle) * radius).toFixed(2)),
        angle: parentAngle,
      });

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const childAngle = itemCursor + (i + 0.5) * slotRad;
        graphLeaves.push({
          ...child,
          branchId: branch.id,
          branchTitle: branch.title,
          groupId,
          groupLabel,
          parentName: item.name,
          depth: 2,
          x: Number((GRAPH_CX + Math.cos(childAngle) * GRAPH_CHILD_RADIUS).toFixed(2)),
          y: Number((GRAPH_CY + Math.sin(childAngle) * GRAPH_CHILD_RADIUS).toFixed(2)),
          angle: childAngle,
        });
      }

      itemCursor += itemSpan;
    }

    cursor += sectorSpan + gapRad;
  }

  return {
    width: GRAPH_WIDTH,
    height: GRAPH_HEIGHT,
    cx: GRAPH_CX,
    cy: GRAPH_CY,
    branches: graphBranches,
    leaves: graphLeaves,
  };
}

export function projectNodesInGraph(
  technologies: readonly string[],
  leaves: readonly GraphLeafNode[],
): GraphLeafNode[] {
  const targets = new Set(technologies.map(normalizeSkillQuery));
  return leaves
    .filter(leaf => targets.has(normalizeSkillQuery(leaf.name)))
    .sort((a, b) => a.angle - b.angle);
}

export function otherProjectsForSelection<T extends { id: string; technologies: readonly string[] }>(
  activeProjectId: string,
  projects: readonly T[],
  selectedTech: string | null,
): { project: T; sharesSelectedTech: boolean }[] {
  const target = selectedTech ? normalizeSkillQuery(selectedTech) : '';
  const others = projects
    .filter(project => project.id !== activeProjectId)
    .map(project => ({
      project,
      sharesSelectedTech: Boolean(
        target && project.technologies.some(tech => normalizeSkillQuery(tech) === target),
      ),
    }));

  return others.sort((a, b) => Number(b.sharesSelectedTech) - Number(a.sharesSelectedTech));
}

export function filterTechnicalFoundations(
  foundations: readonly SkillLeaf[],
  role: SkillRole,
  rawQuery: string,
): SkillLeaf[] {
  const query = normalizeSkillQuery(rawQuery);
  return foundations.filter(item => {
    if (role !== 'all' && !item.roles.includes(role)) return false;
    if (!query) return true;
    return normalizeSkillQuery(item.name).includes(query);
  });
}
