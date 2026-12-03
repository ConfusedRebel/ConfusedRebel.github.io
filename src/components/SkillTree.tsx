import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { portfolioTechnologies, type ProjectId, type SkillRole, type SkillTreeBranch } from '../data';
import {
  buildSkillGraphLayout,
  countSkillLeaves,
  filterSkillTree,
  filterTechnicalFoundations,
  flattenSkillLeaves,
  GRAPH_CHILD_RADIUS,
  GRAPH_GROUP_RADIUS,
  GRAPH_TECH_RADIUS,
  normalizeSkillQuery,
  projectNodesInGraph,
  projectsForTechnology,
  type GraphBranchNode,
  type GraphLeafNode,
  type SkillGraphLayout,
} from '../skillTree';
import { useCopy } from './CopyContext';
import { MaterialSymbol } from './MaterialSymbol';
import { techIcons } from './tech-icons';
import { defaultTechFallbackIcon, techFallbackIcons } from './techFallbackIcons';

function TechSymbol({ name }: { name: string }) {
  const path = techIcons[name];
  if (path) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className="skill-node-svg-icon">
        <path d={path} />
      </svg>
    );
  }
  const Icon = techFallbackIcons[name] ?? defaultTechFallbackIcon;
  return <Icon size={17} strokeWidth={1.85} aria-hidden={true} />;
}

type SpringParticle = {
  key: string;
  kind: 'center' | 'branch' | 'leaf';
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  pad: number;
};

type ObstacleRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

const WINDOW_DEFAULT_WIDTH = 280;
const WINDOW_DEFAULT_HEIGHT = 210;
const WINDOW_MARGIN = 18;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function pushOutOfRect(
  x: number,
  y: number,
  rect: ObstacleRect,
  pad: number,
  buffer: number,
  graphCx: number,
  graphCy: number,
): { fx: number; fy: number } {
  const left = rect.left - pad;
  const right = rect.right + pad;
  const top = rect.top - pad;
  const bottom = rect.bottom + pad;

  const insideX = x >= left && x <= right;
  const insideY = y >= top && y <= bottom;

  if (insideX && insideY) {
    const rectCx = (left + right) / 2;
    const rectCy = (top + bottom) / 2;
    const halfW = (right - left) / 2;
    const halfH = (bottom - top) / 2;
    const dLeft = x - left;
    const dRight = right - x;
    const dTop = y - top;
    const dBottom = bottom - y;
    const min = Math.min(dLeft, dRight, dTop, dBottom);

    // Smooth radial escape vector blended with nearest edge normal so nodes glide cleanly out
    let nx = 0;
    let ny = 0;
    let penetration = min + 10;
    if (min === dLeft) nx = -1;
    else if (min === dRight) nx = 1;
    else if (min === dTop) ny = -1;
    else ny = 1;

    const rdx = x - rectCx;
    const rdy = y - rectCy;
    const rDist = Math.hypot(rdx, rdy);
    if (rDist > 0.001) {
      nx = nx * 0.72 + (rdx / rDist) * 0.28;
      ny = ny * 0.72 + (rdy / rDist) * 0.28;
    }

    // Bias gently toward graph center so nodes don't get pinned against the outer circular wall
    const toCenterX = graphCx - x;
    const toCenterY = graphCy - y;
    const toCenterDist = Math.hypot(toCenterX, toCenterY);
    if (toCenterDist > 0.001 && Math.abs(x - rectCx) > halfW * 0.35 && Math.abs(y - rectCy) > halfH * 0.35) {
      nx += (toCenterX / toCenterDist) * 0.16;
      ny += (toCenterY / toCenterDist) * 0.16;
    }

    const norm = Math.hypot(nx, ny) || 1;
    const push = Math.min(penetration * 0.24, 11);
    return { fx: (nx / norm) * push, fy: (ny / norm) * push };
  }

  const clampedX = Math.max(left, Math.min(right, x));
  const clampedY = Math.max(top, Math.min(bottom, y));
  const dx = x - clampedX;
  const dy = y - clampedY;
  const dist = Math.hypot(dx, dy);

  if (dist > 0.001 && dist < buffer) {
    // Quadratic falloff for a buttery-smooth magnetic cushion around the card
    const t = 1 - dist / buffer;
    const strength = t * t * 4.4;
    return { fx: (dx / dist) * strength, fy: (dy / dist) * strength };
  }

  return { fx: 0, fy: 0 };
}

function useReactiveGraphLayout(
  baseLayout: SkillGraphLayout,
  obstacle: ObstacleRect | null,
  activeProjectNodeNames: ReadonlySet<string>,
  hoveredLeafName: string | null,
  isDraggingWindow: boolean,
): SkillGraphLayout {
  const [live, setLive] = useState<SkillGraphLayout>(baseLayout);
  const particlesRef = useRef<Map<string, SpringParticle>>(new Map());
  const prevHadObstacleRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const particles = particlesRef.current;
    const hasActiveProject = activeProjectNodeNames.size > 0;

    const syncParticle = (
      key: string,
      kind: SpringParticle['kind'],
      homeX: number,
      homeY: number,
      pad: number,
    ) => {
      const existing = particles.get(key);
      if (existing) {
        existing.homeX = homeX;
        existing.homeY = homeY;
        existing.pad = pad;
      } else {
        particles.set(key, { key, kind, homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0, pad });
      }
    };

    syncParticle('__center__', 'center', baseLayout.cx, baseLayout.cy, 62);
    for (const branch of baseLayout.branches) {
      syncParticle(`b:${branch.id}`, 'branch', branch.x, branch.y, 44);
    }
    for (const leaf of baseLayout.leaves) {
      // When a project is active, gently pull its constellation nodes slightly inward
      // and let background nodes breathe slightly outward for clear visual hierarchy.
      let targetX = leaf.x;
      let targetY = leaf.y;
      if (hasActiveProject) {
        const dx = leaf.x - baseLayout.cx;
        const dy = leaf.y - baseLayout.cy;
        const scale = activeProjectNodeNames.has(leaf.name) ? 0.91 : 1.045;
        targetX = baseLayout.cx + dx * scale;
        targetY = baseLayout.cy + dy * scale;
      }
      syncParticle(`l:${leaf.name}`, 'leaf', targetX, targetY, 28);
    }

    const activeKeys = new Set<string>([
      '__center__',
      ...baseLayout.branches.map(b => `b:${b.id}`),
      ...baseLayout.leaves.map(l => `l:${l.name}`),
    ]);
    for (const key of particles.keys()) {
      if (!activeKeys.has(key)) particles.delete(key);
    }

    // Soft radial wave impulse away from the floating card when it first enters
    const hasObstacle = Boolean(obstacle);
    if (hasObstacle && obstacle && !prevHadObstacleRef.current && !prefersReducedMotion()) {
      const obsCx = (obstacle.left + obstacle.right) / 2;
      const obsCy = (obstacle.top + obstacle.bottom) / 2;
      for (const p of particles.values()) {
        if (p.kind === 'center') continue;
        const dx = p.x - obsCx;
        const dy = p.y - obsCy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.01 && dist < 340) {
          const wave = Math.pow(1 - dist / 340, 1.6) * 6.5;
          p.vx += (dx / dist) * wave;
          p.vy += (dy / dist) * wave;
        }
      }
    }
    prevHadObstacleRef.current = hasObstacle;

    const buildSnapshot = (): SkillGraphLayout => {
      const c = particles.get('__center__');
      return {
        width: baseLayout.width,
        height: baseLayout.height,
        cx: c ? c.x : baseLayout.cx,
        cy: c ? c.y : baseLayout.cy,
        branches: baseLayout.branches.map(branch => {
          const p = particles.get(`b:${branch.id}`);
          return p ? { ...branch, x: p.x, y: p.y } : branch;
        }),
        leaves: baseLayout.leaves.map(leaf => {
          const p = particles.get(`l:${leaf.name}`);
          return p ? { ...leaf, x: p.x, y: p.y } : leaf;
        }),
      };
    };

    if (prefersReducedMotion()) {
      for (const p of particles.values()) {
        p.x = p.homeX;
        p.y = p.homeY;
        p.vx = 0;
        p.vy = 0;
      }
      setLive(buildSnapshot());
      return;
    }

    const list = Array.from(particles.values());
    const stiffness = 0.072;
    const damping = 0.82;
    const margin = 30;
    const maxSpeed = 14;

    const step = () => {
      let maxMotion = 0;
      const hoverParticle = hoveredLeafName ? particles.get(`l:${hoveredLeafName}`) ?? null : null;

      // 1. Home spring + floating window obstacle repulsion + hover ripple
      for (const p of list) {
        const homeK = p.kind === 'center' ? 0.11 : stiffness;
        let fx = (p.homeX - p.x) * homeK;
        let fy = (p.homeY - p.y) * homeK;

        if (obstacle) {
          const rep = pushOutOfRect(
            p.x,
            p.y,
            obstacle,
            p.pad,
            p.kind === 'leaf' ? 54 : 42,
            baseLayout.cx,
            baseLayout.cy,
          );
          fx += rep.fx;
          fy += rep.fy;
        }

        if (hoverParticle && p.kind === 'leaf' && p.key !== hoverParticle.key) {
          const dx = p.x - hoverParticle.x;
          const dy = p.y - hoverParticle.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.01 && dist < 125) {
            const t = 1 - dist / 125;
            const strength = t * t * 1.45;
            fx += (dx / dist) * strength;
            fy += (dy / dist) * strength;
          }
        }

        p.vx = (p.vx + fx) * damping;
        p.vy = (p.vy + fy) * damping;
      }

      // 2. Pairwise node-to-node repulsion so displaced nodes never overlap
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          const minDist =
            a.kind === 'center' || b.kind === 'center'
              ? 112
              : a.kind === 'branch' && b.kind === 'branch'
                ? 94
                : a.kind === 'branch' || b.kind === 'branch'
                  ? 66
                  : 50;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.01 && dist < minDist) {
            const overlap = (minDist - dist) * 0.19;
            const nx = dx / dist;
            const ny = dy / dist;
            const aWeight = a.kind === 'center' ? 0.18 : 0.5;
            const bWeight = b.kind === 'center' ? 0.18 : 0.5;
            a.vx -= nx * overlap * aWeight;
            a.vy -= ny * overlap * aWeight;
            b.vx += nx * overlap * bWeight;
            b.vy += ny * overlap * bWeight;
          }
        }
      }

      // 3. Clamp speed, integrate & keep cleanly inside the circular canvas
      const maxR = Math.min(baseLayout.width, baseLayout.height) / 2 - margin;
      for (const p of list) {
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > maxSpeed) {
          p.vx = (p.vx / speed) * maxSpeed;
          p.vy = (p.vy / speed) * maxSpeed;
        }
        const nextX = p.x + p.vx;
        const nextY = p.y + p.vy;
        const dxC = nextX - baseLayout.cx;
        const dyC = nextY - baseLayout.cy;
        const distC = Math.hypot(dxC, dyC);
        if (distC > maxR && distC > 0.001) {
          p.x = baseLayout.cx + (dxC / distC) * maxR;
          p.y = baseLayout.cy + (dyC / distC) * maxR;
          p.vx *= 0.5;
          p.vy *= 0.5;
        } else {
          p.x = nextX;
          p.y = nextY;
        }
        maxMotion = Math.max(maxMotion, Math.abs(p.vx), Math.abs(p.vy));
      }

      setLive(buildSnapshot());

      if (maxMotion > 0.05 || isDraggingWindow) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [baseLayout, obstacle, activeProjectNodeNames, hoveredLeafName, isDraggingWindow]);

  return live;
}

export function SkillTree({
  onOpenProject,
}: {
  onOpenProject: (id: ProjectId) => void;
}) {
  const { skillTree, technicalFoundations, skillDescriptions, projects, ui } = useCopy();
  const [role, setRole] = useState<SkillRole>('all');
  const [query, setQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<ProjectId | null>(null);
  const [focusedBranchId, setFocusedBranchId] = useState<SkillTreeBranch['id'] | null>(null);
  const [showPortfolioHighlight, setShowPortfolioHighlight] = useState(true);
  const [hoveredLeaf, setHoveredLeaf] = useState<GraphLeafNode | null>(null);
  const [inspectedLeaf, setInspectedLeaf] = useState<GraphLeafNode | null>(null);
  const [hoveredBranch, setHoveredBranch] = useState<GraphBranchNode | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);

  const roleOptions: { id: SkillRole; label: string; icon: string }[] = [
    { id: 'all', label: ui.skillsRoleAll, icon: 'hub' },
    { id: 'systems', label: ui.skillsRoleSystems, icon: 'terminal' },
    { id: 'backend', label: ui.skillsRoleBackend, icon: 'dns' },
    { id: 'fullstack', label: ui.skillsRoleFullstack, icon: 'layers' },
    { id: 'data', label: ui.skillsRoleData, icon: 'bar_chart' },
  ];
  const activeRoleOption = roleOptions.find(option => option.id === role) ?? roleOptions[0];

  const baseLayout = useMemo(() => buildSkillGraphLayout(skillTree), [skillTree]);

  const activeProject = useMemo(
    () => (activeProjectId ? projects.find(p => p.id === activeProjectId) ?? null : null),
    [activeProjectId, projects],
  );

  const baseActiveProjectNodes = useMemo(
    () => (activeProject ? projectNodesInGraph(activeProject.technologies, baseLayout.leaves) : []),
    [activeProject, baseLayout.leaves],
  );

  const baseActiveProjectNodeNames = useMemo(
    () => new Set(baseActiveProjectNodes.map(node => node.name)),
    [baseActiveProjectNodes],
  );

  const [windowPos, setWindowPos] = useState<{ x: number; y: number }>(() => ({
    x: baseLayout.width - WINDOW_DEFAULT_WIDTH - 24,
    y: Math.round((baseLayout.height - WINDOW_DEFAULT_HEIGHT) / 2),
  }));
  const [windowSize, setWindowSize] = useState<{ w: number; h: number }>({
    w: WINDOW_DEFAULT_WIDTH,
    h: WINDOW_DEFAULT_HEIGHT,
  });

  // Place the floating project card on the side opposite the active project's nodes so it doesn't cover them
  const prevActiveProjectRef = useRef<ProjectId | null>(null);
  useEffect(() => {
    if (activeProjectId && prevActiveProjectRef.current !== activeProjectId) {
      const avgX =
        baseActiveProjectNodes.length > 0
          ? baseActiveProjectNodes.reduce((sum, node) => sum + node.x, 0) / baseActiveProjectNodes.length
          : baseLayout.cx;
      const openOnLeft = avgX > baseLayout.cx + 24;
      setWindowPos({
        x: openOnLeft ? 28 : baseLayout.width - windowSize.w - 28,
        y: Math.round((baseLayout.height - windowSize.h) / 2),
      });
    }
    prevActiveProjectRef.current = activeProjectId;
  }, [activeProjectId, baseActiveProjectNodes, baseLayout.cx, baseLayout.width, baseLayout.height, windowSize.w, windowSize.h]);

  // Measure actual rendered window size in SVG coordinates so obstacle matches the visible card
  useEffect(() => {
    if (!activeProject) return;
    const measure = () => {
      const stageEl = stageRef.current;
      const winEl = windowRef.current;
      if (!stageEl || !winEl) return;
      const sRect = stageEl.getBoundingClientRect();
      const wRect = winEl.getBoundingClientRect();
      if (sRect.width <= 0 || sRect.height <= 0) return;
      const nextW = (wRect.width / sRect.width) * baseLayout.width;
      const nextH = (wRect.height / sRect.height) * baseLayout.height;
      setWindowSize(prev =>
        Math.abs(prev.w - nextW) > 1 || Math.abs(prev.h - nextH) > 1
          ? { w: nextW, h: nextH }
          : prev,
      );
      setWindowPos(prev => ({
        x: Math.max(WINDOW_MARGIN, Math.min(baseLayout.width - nextW - WINDOW_MARGIN, prev.x)),
        y: Math.max(WINDOW_MARGIN, Math.min(baseLayout.height - nextH - WINDOW_MARGIN, prev.y)),
      }));
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer && windowRef.current) observer.observe(windowRef.current);
    if (observer && stageRef.current) observer.observe(stageRef.current);
    return () => observer?.disconnect();
  }, [activeProject, baseLayout.width, baseLayout.height]);

  const obstacle = useMemo<ObstacleRect | null>(() => {
    if (!activeProject) return null;
    return {
      left: windowPos.x,
      top: windowPos.y,
      right: windowPos.x + windowSize.w,
      bottom: windowPos.y + windowSize.h,
    };
  }, [activeProject, windowPos.x, windowPos.y, windowSize.w, windowSize.h]);

  const layout = useReactiveGraphLayout(
    baseLayout,
    obstacle,
    baseActiveProjectNodeNames,
    hoveredLeaf?.name ?? null,
    isDraggingWindow,
  );

  const branchMap = useMemo(
    () => new Map(layout.branches.map(branch => [branch.id, branch])),
    [layout.branches],
  );
  const leafMap = useMemo(
    () => new Map(layout.leaves.map(leaf => [leaf.name, leaf])),
    [layout.leaves],
  );

  const totalCount = useMemo(
    () => countSkillLeaves(skillTree) + technicalFoundations.length,
    [skillTree, technicalFoundations],
  );
  const filteredTree = useMemo(
    () => filterSkillTree(skillTree, role, query),
    [skillTree, role, query],
  );
  const filteredFoundations = useMemo(
    () => filterTechnicalFoundations(technicalFoundations, role, query),
    [technicalFoundations, role, query],
  );
  const graphVisibleCount = useMemo(() => countSkillLeaves(filteredTree), [filteredTree]);
  const visibleCount = graphVisibleCount + filteredFoundations.length;
  const normalizedQuery = normalizeSkillQuery(query);
  const isFiltering = role !== 'all' || normalizedQuery.length > 0;

  const matchingLeafNames = useMemo(() => {
    const set = new Set<string>();
    for (const branch of filteredTree) {
      for (const group of branch.groups) {
        for (const item of flattenSkillLeaves(group.items)) {
          set.add(item.name);
        }
      }
    }
    return set;
  }, [filteredTree]);

  const matchingBranchIds = useMemo(
    () => new Set(filteredTree.map(branch => branch.id)),
    [filteredTree],
  );

  const leafProjectsMap = useMemo(() => {
    const map = new Map<string, typeof projects>();
    for (const leaf of layout.leaves) {
      map.set(leaf.name, projectsForTechnology(leaf.name, projects));
    }
    return map;
  }, [layout.leaves, projects]);

  const activeProjectNodes = useMemo(
    () => (activeProject ? projectNodesInGraph(activeProject.technologies, layout.leaves) : []),
    [activeProject, layout.leaves],
  );

  const activeProjectNodeNames = useMemo(
    () => new Set(activeProjectNodes.map(node => node.name)),
    [activeProjectNodes],
  );

  const portfolioNodes = useMemo(
    () => projectNodesInGraph(portfolioTechnologies, layout.leaves),
    [layout.leaves],
  );

  const portfolioNodeNames = useMemo(
    () => new Set(portfolioNodes.map(node => node.name)),
    [portfolioNodes],
  );

  const isPortfolioDefault = showPortfolioHighlight && !activeProject && !isFiltering && !focusedBranchId;

  const portfolioPerimeterEdges = useMemo(() => {
    if (portfolioNodes.length < 2) return [];
    const edges: { from: GraphLeafNode; to: GraphLeafNode }[] = [];
    const count = portfolioNodes.length;
    const limit = count === 2 ? 1 : count;
    for (let i = 0; i < limit; i++) {
      edges.push({
        from: portfolioNodes[i],
        to: portfolioNodes[(i + 1) % count],
      });
    }
    return edges;
  }, [portfolioNodes]);

  const perimeterEdges = useMemo(() => {
    if (activeProjectNodes.length < 2) return [];
    const edges: { from: GraphLeafNode; to: GraphLeafNode }[] = [];
    const count = activeProjectNodes.length;
    const limit = count === 2 ? 1 : count;
    for (let i = 0; i < limit; i++) {
      edges.push({
        from: activeProjectNodes[i],
        to: activeProjectNodes[(i + 1) % count],
      });
    }
    return edges;
  }, [activeProjectNodes]);

  function handleLeafClick(leaf: GraphLeafNode) {
    const related = leafProjectsMap.get(leaf.name) ?? [];
    if (related.length === 0) {
      setInspectedLeaf(prev => (prev?.name === leaf.name ? null : leaf));
      return;
    }

    setInspectedLeaf(null);
    if (selectedTech === leaf.name && activeProjectId === related[0].id) {
      setSelectedTech(null);
      setActiveProjectId(null);
      return;
    }

    setFocusedBranchId(null);
    setSelectedTech(leaf.name);
    setActiveProjectId(related[0].id);
  }

  function handleRoleSelect(nextRole: SkillRole) {
    setRole(nextRole);
    setActiveProjectId(null);
    setSelectedTech(null);
    setFocusedBranchId(null);
  }

  function handleBranchClick(branchId: SkillTreeBranch['id']) {
    if (activeProject) {
      setActiveProjectId(null);
      setSelectedTech(null);
    }
    setFocusedBranchId(prev => (prev === branchId ? null : branchId));
  }

  function clearProjectSelection() {
    setSelectedTech(null);
    setActiveProjectId(null);
  }

  function resetFilters() {
    setRole('all');
    setQuery('');
    setSelectedTech(null);
    setActiveProjectId(null);
    setFocusedBranchId(null);
    setInspectedLeaf(null);
    setShowPortfolioHighlight(false);
  }

  function handleWindowPointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button')) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = ((event.clientX - rect.left) / rect.width) * baseLayout.width;
    const py = ((event.clientY - rect.top) / rect.height) * baseLayout.height;
    dragOffsetRef.current = { dx: px - windowPos.x, dy: py - windowPos.y };
    setIsDraggingWindow(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleWindowPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragOffsetRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = ((event.clientX - rect.left) / rect.width) * baseLayout.width;
    const py = ((event.clientY - rect.top) / rect.height) * baseLayout.height;
    const maxX = Math.max(WINDOW_MARGIN, baseLayout.width - windowSize.w - WINDOW_MARGIN);
    const maxY = Math.max(WINDOW_MARGIN, baseLayout.height - windowSize.h - WINDOW_MARGIN);
    setWindowPos({
      x: Math.max(WINDOW_MARGIN, Math.min(maxX, px - dragOffsetRef.current.dx)),
      y: Math.max(WINDOW_MARGIN, Math.min(maxY, py - dragOffsetRef.current.dy)),
    });
  }

  function handleWindowPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragOffsetRef.current) return;
    dragOffsetRef.current = null;
    setIsDraggingWindow(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  const rawTooltipLeaf = hoveredLeaf ?? inspectedLeaf;
  const tooltipNode = rawTooltipLeaf ? leafMap.get(rawTooltipLeaf.name) ?? rawTooltipLeaf : null;
  const tooltipProjects = tooltipNode ? leafProjectsMap.get(tooltipNode.name) ?? [] : [];
  const tooltipSideClass = tooltipNode
    ? `${tooltipNode.y < layout.cy ? 'is-below' : 'is-above'} ${
        tooltipNode.x < layout.width * 0.28
          ? 'is-align-left'
          : tooltipNode.x > layout.width * 0.72
            ? 'is-align-right'
            : 'is-align-center'
      }`
    : '';

  const leftFoundationCount = Math.ceil(filteredFoundations.length / 2);
  const leftFoundations = filteredFoundations.slice(0, leftFoundationCount);
  const rightFoundations = filteredFoundations.slice(leftFoundationCount);

  const renderRolePills = (curved: boolean) => {
    const anglesDeg = [-132, -111, -90, -69, -48];
    const radiusPct = 55.5;
    return (
      <div
        className={`filter-chips skill-arc-pills${curved ? ' is-curved' : ''}`}
        role="group"
        aria-label={ui.skillsRoleFilterLabel}
      >
        {roleOptions.map((option, idx) => {
          const selected = role === option.id;
          const angleDeg = anglesDeg[idx] ?? -90;
          const angleRad = (angleDeg * Math.PI) / 180;
          const leftPct = Number((50 + Math.cos(angleRad) * radiusPct).toFixed(2));
          const topPct = Number((50 + Math.sin(angleRad) * radiusPct).toFixed(2));
          const tiltDeg = Number(((angleDeg + 90) * 0.82).toFixed(1));
          return (
            <button
              key={option.id}
              type="button"
              className={`filter-chip skill-arc-pill${selected ? ' is-selected' : ''}`}
              style={
                curved
                  ? ({
                      '--pill-left': `${leftPct}%`,
                      '--pill-top': `${topPct}%`,
                      '--arc-tilt': `${tiltDeg}deg`,
                    } as CSSProperties)
                  : undefined
              }
              aria-pressed={selected}
              onClick={() => handleRoleSelect(option.id)}
            >
              {selected && <MaterialSymbol name="check" size={16} />}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="skill-tree">
      <div className="skill-tree-controls">
        <div className="skill-search-row">
          <div className="skill-search">
            <MaterialSymbol name="search" size={18} className="skill-search-icon" />
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={ui.skillsSearchPlaceholder}
              aria-label={ui.skillsSearchLabel}
              className="skill-search-input"
            />
            {query && (
              <button
                type="button"
                className="skill-search-clear"
                onClick={() => setQuery('')}
                aria-label={ui.skillsClearSearch}
              >
                <MaterialSymbol name="close" size={16} />
              </button>
            )}
          </div>
          <span className="skill-count-pill" aria-live="polite">
            {visibleCount} / {totalCount}
          </span>
        </div>

        <p className="skill-tree-hint">
          <span className="skill-linked-dot" aria-hidden="true" />
          <span>{ui.skillsProjectHint}</span>
        </p>
      </div>

      {visibleCount === 0 ? (
        <div className="skill-circle-cluster">
          {renderRolePills(false)}
          <div className="skill-tree-empty" role="status">
            <MaterialSymbol name="search_off" size={28} />
            <h3>{ui.skillsEmptyTitle}</h3>
            <p>{ui.skillsEmptyBody}</p>
            <button type="button" className="button button-secondary" onClick={resetFilters}>
              <span>{ui.skillsResetFilters}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={`skill-circle-layout${graphVisibleCount === 0 ? ' is-foundations-only' : ''}`}>
          {graphVisibleCount > 0 && leftFoundations.length > 0 && (
            <aside className="skill-foundations-side is-left" aria-label={ui.skillsFoundationsTitle}>
              <span className="skill-foundations-side-label">{ui.skillsFoundationsTitle}</span>
              <ul className="skill-foundations-side-list">
                {leftFoundations.map(item => (
                  <li key={item.name} className="skill-foundation-pill" title={skillDescriptions[item.name]}>
                    <span className="skill-foundation-symbol" aria-hidden="true">
                      <TechSymbol name={item.name} />
                    </span>
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <div className="skill-circle-cluster">
            {graphVisibleCount === 0 && renderRolePills(false)}

            {graphVisibleCount > 0 && (
              <div className="skill-graph-viewport">
                <div className={`skill-graph-card${activeProject ? ' has-active-project' : ''}`}>
                  {renderRolePills(true)}
                  <div
                    ref={stageRef}
              className={`skill-graph-stage${activeProject ? ' has-active-project' : ''}${
                isDraggingWindow ? ' is-dragging-window' : ''
              }`}
              role="region"
              aria-label={ui.skillsGraphLabel}
              onClick={event => {
                if (event.target !== event.currentTarget) return;
                if (inspectedLeaf) setInspectedLeaf(null);
                if (isPortfolioDefault) {
                  setShowPortfolioHighlight(false);
                } else if (activeProject) {
                  clearProjectSelection();
                } else if (focusedBranchId) {
                  setFocusedBranchId(null);
                }
              }}
            >
              <svg
                className="skill-graph-svg"
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                aria-hidden="true"
              >
                {/* Subtle orbital guides */}
                <circle
                  cx={layout.cx}
                  cy={layout.cy}
                  r={GRAPH_GROUP_RADIUS}
                  className="skill-graph-guide"
                />
                <circle
                  cx={layout.cx}
                  cy={layout.cy}
                  r={GRAPH_TECH_RADIUS}
                  className="skill-graph-guide"
                />
                <circle
                  cx={layout.cx}
                  cy={layout.cy}
                  r={GRAPH_CHILD_RADIUS}
                  className="skill-graph-guide is-outer"
                />

                {/* Center to main group edges */}
                {layout.branches.map(branch => {
                  const isBranchMatched = !isFiltering || matchingBranchIds.has(branch.id);
                  const isBranchFocused = !focusedBranchId || focusedBranchId === branch.id;
                  const dimmed = Boolean(activeProject) || !isBranchMatched || !isBranchFocused;
                  return (
                    <line
                      key={`center-${branch.id}`}
                      x1={layout.cx}
                      y1={layout.cy}
                      x2={branch.x}
                      y2={branch.y}
                      className={`skill-edge-primary${dimmed ? ' is-dimmed' : ''}${
                        hoveredBranch?.id === branch.id || focusedBranchId === branch.id ? ' is-emphasized' : ''
                      }`}
                    />
                  );
                })}

                {/* Group → Ring 2 & Parent → Ring 3 technology edges */}
                {layout.leaves.map(leaf => {
                  const source = leaf.parentName
                    ? leafMap.get(leaf.parentName)
                    : branchMap.get(leaf.branchId);
                  if (!source) return null;
                  const isLeafMatched = !isFiltering || matchingLeafNames.has(leaf.name);
                  const isBranchFocused = !focusedBranchId || focusedBranchId === leaf.branchId;
                  const dimmed = Boolean(activeProject) || !isLeafMatched || !isBranchFocused;
                  const emphasized =
                    hoveredLeaf?.name === leaf.name ||
                    (leaf.parentName !== null && hoveredLeaf?.name === leaf.parentName) ||
                    hoveredBranch?.id === leaf.branchId ||
                    focusedBranchId === leaf.branchId;
                  return (
                    <line
                      key={`edge-${leaf.parentName ?? leaf.branchId}-${leaf.name}`}
                      x1={source.x}
                      y1={source.y}
                      x2={leaf.x}
                      y2={leaf.y}
                      className={`skill-edge-secondary${leaf.depth === 2 ? ' is-child' : ''}${
                        dimmed ? ' is-dimmed' : ''
                      }${emphasized ? ' is-emphasized' : ''}`}
                    />
                  );
                })}

                {/* Default "This Portfolio" highlighted vertices */}
                {isPortfolioDefault && (
                  <g className="skill-portfolio-constellation">
                    {portfolioNodes.map(node => (
                      <line
                        key={`portfolio-spoke-${node.name}`}
                        x1={layout.cx}
                        y1={layout.cy}
                        x2={node.x}
                        y2={node.y}
                        className="skill-edge-portfolio"
                      />
                    ))}
                    {portfolioPerimeterEdges.map(edge => (
                      <line
                        key={`portfolio-poly-${edge.from.name}-${edge.to.name}`}
                        x1={edge.from.x}
                        y1={edge.from.y}
                        x2={edge.to.x}
                        y2={edge.to.y}
                        className="skill-edge-portfolio is-perimeter"
                      />
                    ))}
                  </g>
                )}

                {/* Active project yellow/gold vertices: spokes + outer polygon */}
                {activeProject && (
                  <g className="skill-project-constellation">
                    {activeProjectNodes.map(node => (
                      <g key={`spoke-${node.name}`}>
                        <line
                          x1={layout.cx}
                          y1={layout.cy}
                          x2={node.x}
                          y2={node.y}
                          className="skill-edge-project-glow"
                        />
                        <line
                          x1={layout.cx}
                          y1={layout.cy}
                          x2={node.x}
                          y2={node.y}
                          className="skill-edge-project"
                        />
                      </g>
                    ))}
                    {perimeterEdges.map(edge => (
                      <g key={`poly-${edge.from.name}-${edge.to.name}`}>
                        <line
                          x1={edge.from.x}
                          y1={edge.from.y}
                          x2={edge.to.x}
                          y2={edge.to.y}
                          className="skill-edge-project-glow"
                        />
                        <line
                          x1={edge.from.x}
                          y1={edge.from.y}
                          x2={edge.to.x}
                          y2={edge.to.y}
                          className="skill-edge-project is-perimeter"
                        />
                      </g>
                    ))}
                  </g>
                )}
              </svg>

              {/* Center Hub Node */}
              <button
                type="button"
                className={`skill-center-node${activeProject ? ' is-project' : isPortfolioDefault ? ' is-portfolio' : role !== 'all' ? ' is-role' : ''}`}
                style={{
                  left: `${(layout.cx / layout.width) * 100}%`,
                  top: `${(layout.cy / layout.height) * 100}%`,
                }}
                onClick={() => {
                  if (activeProject) {
                    onOpenProject(activeProject.id);
                  } else if (focusedBranchId) {
                    setFocusedBranchId(null);
                  } else if (role !== 'all') {
                    setRole('all');
                  } else {
                    setShowPortfolioHighlight(prev => !prev);
                  }
                }}
                aria-label={
                  activeProject
                    ? `${ui.skillsViewProject}: ${activeProject.title}`
                    : role !== 'all'
                      ? activeRoleOption.label
                      : isPortfolioDefault
                        ? ui.skillsGraphCenterLabel
                        : ui.skills
                }
              >
                {activeProject ? (
                  <>
                    <span className="skill-center-kicker">{activeProject.year}</span>
                    <span className="skill-center-title">{activeProject.title}</span>
                    <span className="skill-center-action">
                      <MaterialSymbol name="arrow_outward" size={14} />
                    </span>
                  </>
                ) : role !== 'all' ? (
                  <>
                    <MaterialSymbol name={activeRoleOption.icon} size={22} filled />
                    <span className="skill-center-title">{activeRoleOption.label}</span>
                  </>
                ) : (
                  <>
                    <MaterialSymbol name="hub" size={22} filled />
                    <span className="skill-center-title">
                      {isPortfolioDefault ? ui.skillsGraphCenterLabel : ui.skills}
                    </span>
                  </>
                )}
              </button>

              {/* 6 Main Group Nodes */}
              {layout.branches.map(branch => {
                const isBranchMatched = !isFiltering || matchingBranchIds.has(branch.id);
                const isBranchFocused = !focusedBranchId || focusedBranchId === branch.id;
                const dimmed = Boolean(activeProject) || !isBranchMatched || !isBranchFocused;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    className={`skill-group-node${branch.accent === 'tertiary' ? ' is-tertiary' : ''}${
                      dimmed ? ' is-dimmed' : ''
                    }${focusedBranchId === branch.id ? ' is-focused' : ''}`}
                    style={{
                      left: `${(branch.x / layout.width) * 100}%`,
                      top: `${(branch.y / layout.height) * 100}%`,
                    }}
                    onClick={() => handleBranchClick(branch.id)}
                    onMouseEnter={() => setHoveredBranch(branch)}
                    onMouseLeave={() => setHoveredBranch(prev => (prev?.id === branch.id ? null : prev))}
                    onFocus={() => setHoveredBranch(branch)}
                    onBlur={() => setHoveredBranch(prev => (prev?.id === branch.id ? null : prev))}
                    aria-pressed={focusedBranchId === branch.id}
                    aria-label={`${branch.title} (${branch.count})`}
                  >
                    <span className="skill-group-node-circle">
                      <MaterialSymbol name={branch.icon} size={19} filled />
                    </span>
                    <span className="skill-group-node-label">{branch.title}</span>
                  </button>
                );
              })}

              {/* 39 Technology Symbol Nodes */}
              {layout.leaves.map(leaf => {
                const related = leafProjectsMap.get(leaf.name) ?? [];
                const hasProjects = related.length > 0;
                const isInActiveProject = activeProjectNodeNames.has(leaf.name);
                const isInPortfolio = isPortfolioDefault && portfolioNodeNames.has(leaf.name);
                const isSelected = selectedTech === leaf.name;
                const isMatched = !isFiltering || matchingLeafNames.has(leaf.name);
                const isBranchFocused = !focusedBranchId || focusedBranchId === leaf.branchId;
                const isDirectQueryMatch =
                  normalizedQuery.length > 0 &&
                  normalizeSkillQuery(leaf.name).includes(normalizedQuery);
                const dimmed = activeProject
                  ? !isInActiveProject
                  : !isMatched || !isBranchFocused;

                return (
                  <button
                    key={leaf.name}
                    type="button"
                    className={`skill-tech-node${leaf.isConcept ? ' is-concept' : ''}${
                      hasProjects ? ' is-linked' : ''
                    }${isInActiveProject ? ' is-project-member' : ''}${
                      isInPortfolio ? ' is-portfolio-member' : ''
                    }${isSelected ? ' is-selected' : ''}${
                      isDirectQueryMatch ? ' is-query-match' : ''
                    }${dimmed ? ' is-dimmed' : ''}`}
                    style={{
                      left: `${(leaf.x / layout.width) * 100}%`,
                      top: `${(leaf.y / layout.height) * 100}%`,
                    }}
                    onClick={() => handleLeafClick(leaf)}
                    onMouseEnter={() => setHoveredLeaf(leaf)}
                    onMouseLeave={() => setHoveredLeaf(prev => (prev?.name === leaf.name ? null : prev))}
                    onFocus={() => setHoveredLeaf(leaf)}
                    onBlur={() => setHoveredLeaf(prev => (prev?.name === leaf.name ? null : prev))}
                    aria-label={leaf.name}
                    aria-pressed={hasProjects ? isSelected : inspectedLeaf?.name === leaf.name}
                  >
                    <TechSymbol name={leaf.name} />
                    {hasProjects && <span className="skill-tech-node-dot" aria-hidden="true" />}
                  </button>
                );
              })}

              {/* Hover / Focus Tooltip */}
              {tooltipNode && (
                <div
                  className={`skill-node-tooltip ${tooltipSideClass}`}
                  style={{
                    left: `${(tooltipNode.x / layout.width) * 100}%`,
                    top: `${(tooltipNode.y / layout.height) * 100}%`,
                  }}
                  role="tooltip"
                >
                  <div className="skill-node-tooltip-head">
                    <strong>{tooltipNode.name}</strong>
                    <span className="skill-node-tooltip-group">
                      {tooltipNode.parentName
                        ? `${tooltipNode.parentName} · ${tooltipNode.branchTitle}`
                        : tooltipNode.branchTitle}
                    </span>
                  </div>
                  <p className="skill-node-tooltip-desc">
                    {skillDescriptions[tooltipNode.name] ?? tooltipNode.groupLabel}
                  </p>
                  {tooltipProjects.length > 0 && (
                    <span className="skill-node-tooltip-meta">
                      <span className="skill-node-tooltip-dot" aria-hidden="true" />
                      <span>
                        {ui.skillsClickToTrace} · {tooltipProjects.map(p => p.title).join(', ')}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {/* Draggable Floating Project Window (inside stage, acts as live node obstacle) */}
              {activeProject && (
                <div
                  ref={windowRef}
                  className={`skill-project-panel${isDraggingWindow ? ' is-dragging' : ''}`}
                  style={{
                    left: `${(windowPos.x / baseLayout.width) * 100}%`,
                    top: `${(windowPos.y / baseLayout.height) * 100}%`,
                  }}
                  role="region"
                  aria-live="polite"
                >
                  <div className="skill-project-active">
                    <div
                      className="skill-project-active-head is-draggable"
                      onPointerDown={handleWindowPointerDown}
                      onPointerMove={handleWindowPointerMove}
                      onPointerUp={handleWindowPointerUp}
                      onPointerCancel={handleWindowPointerUp}
                    >
                      <div className="skill-project-active-meta">
                        <MaterialSymbol name="drag_indicator" size={16} className="skill-project-drag-icon" />
                        <span className="skill-project-badge">
                          <span className="skill-project-badge-dot" aria-hidden="true" />
                          <span>{ui.skillsSelectedProject}</span>
                        </span>
                        <span className="skill-project-year">{activeProject.year}</span>
                      </div>
                      <button
                        type="button"
                        className="skill-project-bar-close"
                        onClick={clearProjectSelection}
                        aria-label={ui.skillsClearSelection}
                      >
                        <MaterialSymbol name="close" size={18} />
                      </button>
                    </div>

                    <div className="skill-project-active-body">
                      <div className="skill-project-active-copy">
                        <h3>{activeProject.title}</h3>
                        <p>{activeProject.description}</p>
                      </div>
                      <button
                        type="button"
                        className="button button-primary skill-project-open-btn"
                        onClick={() => onOpenProject(activeProject.id)}
                      >
                        <span>{ui.skillsViewProject}</span>
                        <MaterialSymbol name="arrow_outward" size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
              </div>
            </div>
          )}

            {graphVisibleCount === 0 && filteredFoundations.length > 0 && (
              <section className="skill-foundations" aria-label={ui.skillsFoundationsTitle}>
                <div className="skill-foundations-head">
                  <div className="skill-foundations-title-row">
                    <span className="skill-foundations-icon" aria-hidden="true">
                      <MaterialSymbol name="hub" size={18} filled />
                    </span>
                    <div>
                      <h3>{ui.skillsFoundationsTitle}</h3>
                      <p>{ui.skillsFoundationsSubtitle}</p>
                    </div>
                  </div>
                  <span className="skill-count-pill">{filteredFoundations.length}</span>
                </div>
                <ul className="skill-foundations-list">
                  {filteredFoundations.map(item => (
                    <li key={item.name} className="skill-foundation-pill" title={skillDescriptions[item.name]}>
                      <span className="skill-foundation-symbol" aria-hidden="true">
                        <TechSymbol name={item.name} />
                      </span>
                      <span>{item.name}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {graphVisibleCount > 0 && rightFoundations.length > 0 && (
            <aside className="skill-foundations-side is-right" aria-label={ui.skillsFoundationsTitle}>
              <ul className="skill-foundations-side-list">
                {rightFoundations.map(item => (
                  <li key={item.name} className="skill-foundation-pill" title={skillDescriptions[item.name]}>
                    <span className="skill-foundation-symbol" aria-hidden="true">
                      <TechSymbol name={item.name} />
                    </span>
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
