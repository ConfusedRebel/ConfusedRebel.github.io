import { useEffect, useRef, type CSSProperties } from 'react';
import type { Project, ProjectArchitecture as Architecture, ProjectId } from '../data';
import { externalLinks, type ProjectTab } from '../preferences';
import { useCopy } from './CopyContext';
import { MaterialSymbol } from './MaterialSymbol';
import { Technology } from './Technology';

export type ProjectDomain = 'infrastructure' | 'data' | 'apps';
export type ProjectCategoryTab = Exclude<ProjectTab, 'main' | 'all'>;

export const projectDomainById: Record<ProjectId, ProjectDomain> = {
  homelab: 'infrastructure',
  windowcmd: 'infrastructure',
  'arch-settings': 'infrastructure',
  'numerical-modeling-simulation-lab': 'data',
  'app-statistics': 'data',
  'app-claw': 'apps',
  cultureclub: 'apps',
};

export const projectTabById: Record<ProjectId, ProjectCategoryTab | undefined> = {
  homelab: undefined,
  windowcmd: 'system-tools',
  'arch-settings': 'system-tools',
  'numerical-modeling-simulation-lab': 'data',
  'app-statistics': 'data',
  'app-claw': 'fullstack',
  cultureclub: 'fullstack',
};

const projectToneByDomain: Record<ProjectDomain, 'primary' | 'tertiary' | 'secondary'> = {
  infrastructure: 'primary',
  data: 'tertiary',
  apps: 'secondary',
};

const projectIconById: Record<ProjectId, string> = {
  homelab: 'dns',
  windowcmd: 'bolt',
  'arch-settings': 'tune',
  'numerical-modeling-simulation-lab': 'auto_awesome',
  'app-statistics': 'terminal',
  'app-claw': 'smartphone',
  cultureclub: 'database',
};

export function parseProjectHash(hash: string, validIds: readonly ProjectId[]): ProjectId | null {
  const match = hash.match(/^#project=([a-z0-9-]+)$/);
  if (!match) return null;
  const candidate = match[1] as ProjectId;
  return validIds.includes(candidate) ? candidate : null;
}

function ProjectLinks({ project }: { project: Project }) {
  const { ui } = useCopy();
  const links = externalLinks(project);
  if (links.length === 0) return null;
  return (
    <div className="project-links">
      {links.map(link => (
        <a className="code-button" key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
          <span>{link.label === 'View Code' ? ui.code : ui.demo}</span>
          <MaterialSymbol name="arrow_outward" size={15} />
        </a>
      ))}
    </div>
  );
}

function ProjectArchitecture({ architecture }: { architecture: Architecture }) {
  const { ui } = useCopy();
  return (
    <figure className="project-architecture">
      <figcaption>{ui.architectureTitle}</figcaption>
      <div className="architecture-flow">
        {architecture.nodes.flatMap((node, index) => [
          <div className="architecture-node" key={`node-${index}`}>
            <span className="architecture-layer">{node.layer}</span>
            <strong>{node.title}</strong>
            <span>{node.detail}</span>
          </div>,
          ...(index < architecture.connections.length
            ? [
                <div className="architecture-connection" key={`connection-${index}`}>
                  <MaterialSymbol name="arrow_forward" size={18} />
                  <span>{architecture.connections[index]}</span>
                </div>,
              ]
            : []),
        ])}
      </div>
      <p className="architecture-note">{architecture.note}</p>
    </figure>
  );
}

function ProjectCardPreview({ project, featured }: { project: Project; featured: boolean }) {
  const { ui } = useCopy();
  if (project.media && project.media.kind === 'video') {
    return (
      <div className="project-preview project-preview-media">
        <img
          src={`${import.meta.env.BASE_URL}${project.media.poster}`}
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        <span className="preview-badge">
          <MaterialSymbol name="play_arrow" size={15} filled />
          <span>{ui.watchDemo}</span>
        </span>
      </div>
    );
  }
  if (project.architecture) {
    return (
      <div className={`project-preview project-preview-arch${featured ? ' is-featured' : ''}`} aria-hidden="true">
        <div className="arch-mini-header">
          <MaterialSymbol name="layers" size={16} />
          <span>{ui.architecturePreview}</span>
        </div>
        <div className="arch-mini-nodes">
          {project.architecture.nodes.map((node, idx) => (
            <div className="arch-mini-step" key={node.title}>
              <div className="arch-mini-node">
                <span className="arch-mini-layer">{node.layer}</span>
                <strong>{node.title}</strong>
                {featured && <span className="arch-mini-detail">{node.detail}</span>}
              </div>
              {idx < project.architecture!.nodes.length - 1 && (
                <MaterialSymbol name="arrow_forward" size={16} className="arch-mini-arrow" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export function ProjectCard({
  project,
  featured,
  compact = false,
  index = 0,
  open,
  onOpen,
  onClose,
}: {
  project: Project;
  featured: boolean;
  compact?: boolean;
  index?: number;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const { ui, summariesById } = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const iconName = projectIconById[project.id] ?? 'dns';
  const tone = projectToneByDomain[projectDomainById[project.id]];
  const cardStyle = { '--card-index': index } as CSSProperties;

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    if (!element.open) element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return (
    <article
      className={`project-card${featured && !compact ? ' is-featured' : ''}${compact ? ' is-compact' : ''}`}
      data-tone={tone}
      style={cardStyle}
    >
      {compact ? (
        <div className="project-card-body project-card-body-compact">
          <div className="project-compact-header">
            <h3>
              <button
                ref={triggerRef}
                type="button"
                className="project-card-trigger"
                onClick={onOpen}
                aria-haspopup="dialog"
              >
                {project.title}
              </button>
            </h3>
            <span className="project-compact-arrow" aria-hidden="true">
              <MaterialSymbol name="arrow_outward" size={18} />
            </span>
          </div>
          <p className="project-description">{summariesById[project.id]}</p>
        </div>
      ) : (
        <>
          <div className="project-card-visual">
            <ProjectCardPreview project={project} featured={featured} />
          </div>

          <div className="project-card-body">
            <div className="project-card-meta">
              <span className="project-icon">
                <MaterialSymbol name={iconName} size={18} filled />
              </span>
              <span className="project-category">{project.category}</span>
              {featured && <span className="project-featured-pill">{ui.featured}</span>}
              <span className="project-year">{project.year}</span>
            </div>

            <h3>
              <button
                ref={triggerRef}
                type="button"
                className="project-card-trigger"
                onClick={onOpen}
                aria-haspopup="dialog"
              >
                {project.title}
              </button>
            </h3>

            <p className="project-description">{summariesById[project.id]}</p>

            <ul className="technology-list">
              {project.technologies.map(technology => (
                <li key={technology}>
                  <Technology name={technology} />
                </li>
              ))}
            </ul>

            <div className="project-card-footer">
              <ProjectLinks project={project} />
              <span className="project-more" aria-hidden="true">
                <span>{ui.details}</span>
                <MaterialSymbol name="arrow_forward" size={16} />
              </span>
            </div>
          </div>
        </>
      )}

      <dialog
        ref={dialog}
        className="project-dialog"
        aria-labelledby={`project-title-${project.id}`}
        onClose={onClose}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="project-page">
          <header className="project-page-header">
            <span className="project-page-meta">
              {project.category} · {project.year}
            </span>
            <button
              type="button"
              className="project-close"
              onClick={() => dialog.current?.close()}
              aria-label={ui.closeProject}
            >
              <MaterialSymbol name="close" size={18} />
              <span>{ui.close}</span>
            </button>
          </header>

          <div className="project-page-content">
            <h2 id={`project-title-${project.id}`} tabIndex={-1} autoFocus>
              {project.title}
            </h2>

            {open && project.media && (
              <figure className="project-media">
                {project.media.kind === 'video' ? (
                  <video
                    controls
                    muted
                    playsInline
                    preload="none"
                    poster={`${import.meta.env.BASE_URL}${project.media.poster}`}
                    aria-label={project.media.alt}
                  >
                    <source src={`${import.meta.env.BASE_URL}${project.media.src}`} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={`${import.meta.env.BASE_URL}${project.media.src}`}
                    alt={project.media.alt}
                    decoding="async"
                  />
                )}
              </figure>
            )}

            <div className="project-detail-grid">
              <div className="project-full-description">
                <p>{project.description}</p>
                <p>{project.detail}</p>
              </div>
              <ul className="project-highlights">
                {project.highlights.map(item => (
                  <li key={item}>
                    <MaterialSymbol name="check" size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {project.architecture && <ProjectArchitecture architecture={project.architecture} />}

            <div className="project-page-footer">
              <ul className="technology-list">
                {project.technologies.map(technology => (
                  <li key={technology}>
                    <Technology name={technology} />
                  </li>
                ))}
              </ul>
              <ProjectLinks project={project} />
            </div>
          </div>
        </div>
      </dialog>
    </article>
  );
}
