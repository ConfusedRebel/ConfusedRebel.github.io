import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Github, Linkedin } from 'lucide-react';
import { resumes, type ProjectId } from './data';
import {
  DEFAULT_VISIBLE_PROJECTS,
  isCompactProjectTab,
  selectProjectsForTab,
  type ProjectTab,
} from './preferences';
import { translations, resolveLanguage, type Language } from './translations';
import { useTheme } from './hooks/useTheme';
import { useActiveSection } from './hooks/useActiveSection';
import { CopyContext, useCopy } from './components/CopyContext';
import { SiteHeader } from './components/SiteHeader';
import { JourneyIndicator } from './components/JourneyIndicator';
import { MaterialSymbol } from './components/MaterialSymbol';
import { ProjectCard, parseProjectHash, projectTabById } from './components/ProjectCard';
import { Technology } from './components/Technology';
import {
  ChaltenLandscape,
  ChubutLandscape,
  IberaLandscape,
  MendozaLandscape,
  MisionesLandscape,
  PampaLandscape,
} from './components/Landscapes';

function SectionHeading({
  title,
  description,
  centered = false,
}: {
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={`section-heading${centered ? ' is-centered' : ''}`}>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

function Section({
  id,
  className,
  landscape,
  children,
}: {
  id: string;
  className: string;
  landscape: ReactNode;
  children: ReactNode;
}) {
  const { sections: sectionList } = useCopy();
  const current = sectionList.find(section => section.id === id);
  return (
    <section id={id} className={`portfolio-section ${className}`} aria-label={current?.label}>
      <div className="section-body">{children}</div>
      <div className="section-horizon" aria-hidden="true">
        {landscape}
      </div>
    </section>
  );
}

function ResumeLinks() {
  const { ui } = useCopy();
  return (
    <div id="resume" className="resume-downloads">
      <div className="resume-options">
        {resumes.map((resume, idx) => (
          <a
            key={resume.lang}
            className={`resume-link${idx === 0 ? ' is-primary' : ' is-tonal'}`}
            href={`${import.meta.env.BASE_URL}${resume.path}`}
            download
            hrefLang={resume.lang}
            lang={resume.lang}
            aria-label={resume.lang === 'en' ? ui.downloadEn : ui.downloadEs}
          >
            <MaterialSymbol name="download" size={18} />
            <span>{resume.lang === 'en' ? ui.resumeEnLabel : ui.resumeEsLabel}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return resolveLanguage(localStorage.getItem('portfolio-language'), navigator.language);
    } catch {
      return resolveLanguage(null, typeof navigator !== 'undefined' ? navigator.language : null);
    }
  });
  const copy = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${copy.profile.name} — ${copy.profile.title}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.profile.introduction);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', copy.profile.introduction);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', copy.profile.introduction);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute('content', language === 'es' ? 'es_AR' : 'en_US');
    try {
      localStorage.setItem('portfolio-language', language);
    } catch {
      /* Switching still works without browser storage. */
    }
  }, [language, copy]);

  return (
    <CopyContext.Provider value={copy}>
      <Portfolio language={language} setLanguage={setLanguage} />
    </CopyContext.Provider>
  );
}

function Portfolio({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
}) {
  const { profile, projects, skills, experience, education, ui } = useCopy();
  const { theme, toggle } = useTheme();
  const active = useActiveSection();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const projectIds = projects.map(project => project.id);
  const [openProjectId, setOpenProjectId] = useState<ProjectId | null>(() =>
    parseProjectHash(window.location.hash, projectIds),
  );
  const [projectTab, setProjectTab] = useState<ProjectTab>(() => {
    const initialId = parseProjectHash(window.location.hash, projectIds);
    return initialId && projectIds.indexOf(initialId) >= DEFAULT_VISIBLE_PROJECTS ? 'all' : 'main';
  });

  const skillIcons = ['code', 'database', 'terminal', 'hub'];
  const activeResume = resumes.find(resume => resume.lang === language) ?? resumes[0];
  const educationProgress = `${education.completionPercent}%`;

  const tabOptions: { id: ProjectTab; label: string }[] = [
    { id: 'main', label: ui.filterMain },
    { id: 'system-tools', label: ui.filterSystemTools },
    { id: 'fullstack', label: ui.filterFullstack },
    { id: 'data', label: ui.filterData },
    { id: 'all', label: ui.filterAll },
  ];

  const compactProjects = isCompactProjectTab(projectTab);
  const visibleProjects = selectProjectsForTab(projects, projectTab, projectTabById);

  useEffect(() => {
    const onHashChange = () => {
      const nextId = parseProjectHash(window.location.hash, projectIds);
      if (nextId) {
        setProjectTab(projectIds.indexOf(nextId) >= DEFAULT_VISIBLE_PROJECTS ? 'all' : 'main');
      }
      setOpenProjectId(nextId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  function openProject(id: ProjectId) {
    setOpenProjectId(id);
    if (window.location.hash !== `#project=${id}`) {
      window.history.pushState(null, '', `#project=${id}`);
    }
  }

  function closeProject() {
    setOpenProjectId(null);
    if (window.location.hash.startsWith('#project=')) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#projects`);
    }
  }

  function markCopied() {
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2200);
  }

  function copyEmail() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(profile.email).then(markCopied, () => {
        fallbackCopyEmail(profile.email);
      });
      return;
    }
    fallbackCopyEmail(profile.email);
  }

  function fallbackCopyEmail(text: string) {
    try {
      const input = document.createElement('textarea');
      input.value = text;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      if (document.execCommand('copy')) markCopied();
      document.body.removeChild(input);
    } catch {
      /* Clipboard unavailable. */
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skip}
      </a>

      <SiteHeader
        active={active}
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        toggleTheme={toggle}
      />

      <JourneyIndicator active={active} />

      <main id="main" tabIndex={-1}>
        <Section id="home" className="hero" landscape={<MisionesLandscape />}>
          <div className="container hero-grid">
            <div className="hero-main">
              <div className="hero-eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                <span>{ui.eyebrow}</span>
              </div>
              <h1>
                {ui.greeting}
                <span>.</span>
              </h1>
              <p className="hero-title">{profile.title}</p>
              <p className="hero-introduction">{profile.introduction}</p>
              <p className="hero-location">
                <MaterialSymbol name="location_on" size={16} filled />
                <span>
                  {ui.based} {profile.location}.
                </span>
              </p>
              <div className="hero-buttons">
                <a className="button button-primary" href="#projects">
                  <span>{ui.explore}</span>
                  <MaterialSymbol name="arrow_outward" size={18} />
                </a>
                <a className="button button-secondary" href="#contact">
                  <span>{ui.contact}</span>
                  <MaterialSymbol name="arrow_forward" size={18} />
                </a>
                <a
                  className="button button-ghost"
                  href={`${import.meta.env.BASE_URL}${activeResume.path}`}
                  download
                  hrefLang={activeResume.lang}
                  lang={activeResume.lang}
                  aria-label={language === 'en' ? ui.downloadEn : ui.downloadEs}
                >
                  <MaterialSymbol name="download" size={18} />
                  <span>{ui.resume}</span>
                </a>
              </div>
            </div>

            <aside className="hero-snapshot" aria-label={ui.profileSnapshot}>
              <div className="snapshot-header">
                <span className="snapshot-status">{ui.current}</span>
              </div>

              <div className="snapshot-item">
                <span className="snapshot-label">{ui.currentRoleLabel}</span>
                <strong>{experience.role}</strong>
                <span className="snapshot-sub">{experience.company}</span>
              </div>

              <div className="snapshot-item">
                <div className="snapshot-row">
                  <span className="snapshot-label">{ui.educationLabel}</span>
                  <span className="snapshot-metric">{educationProgress}</span>
                </div>
                <strong>{education.degree} · UADE</strong>
                <span className="snapshot-sub">{education.status}</span>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: educationProgress }} />
                  <span className="progress-stop" />
                </div>
              </div>

              <div className="snapshot-footer">
                {profile.github && (
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    <Github size={15} />
                    <span>GitHub</span>
                    <MaterialSymbol name="arrow_outward" size={15} />
                  </a>
                )}
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    <Linkedin size={15} />
                    <span>LinkedIn</span>
                    <MaterialSymbol name="arrow_outward" size={15} />
                  </a>
                )}
              </div>
            </aside>
          </div>
          <div className="container hero-scroll-cue" aria-hidden="true">
            <a href="#about" tabIndex={-1}>
              <MaterialSymbol name="arrow_downward" size={18} />
            </a>
          </div>
        </Section>

        <Section id="about" className="about-section" landscape={<IberaLandscape />}>
          <div className="container">
            <SectionHeading title={ui.about} />
            <div className="about-grid">
              <div className="about-copy">
                {profile.about.map((paragraph, idx) => (
                  <p key={paragraph} className={idx === 0 ? 'about-lead' : undefined}>
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="about-side">
                <div className="info-card">
                  <h3>{ui.strengthsTitle}</h3>
                  <ul className="strengths">
                    {profile.strengths.map(item => (
                      <li key={item}>
                        <span className="strength-dot" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="info-card">
                  <h3>{ui.languagesTitle}</h3>
                  <div className="languages">
                    {profile.languages.map(lang => (
                      <div className="language-row" key={lang.name}>
                        <strong>{lang.name}</strong>
                        <span>{lang.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Section>

        <Section id="projects" className="projects-section" landscape={<ChubutLandscape />}>
          <div className="container">
            <div className="projects-header-row">
              <SectionHeading title={ui.work} description={ui.workDescription} />
              <div className="filter-chips" role="tablist" aria-label={ui.projectFilterLabel}>
                {tabOptions.map(option => {
                  const selected = projectTab === option.id;
                  return (
                    <button
                      key={option.id}
                      id={`projects-tab-${option.id}`}
                      type="button"
                      role="tab"
                      className={`filter-chip${selected ? ' is-selected' : ''}`}
                      aria-selected={selected}
                      aria-controls="projects-panel"
                      onClick={() => setProjectTab(option.id)}
                    >
                      {selected && <MaterialSymbol name="check" size={16} />}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id="projects-panel"
              key={projectTab}
              role="tabpanel"
              aria-labelledby={`projects-tab-${projectTab}`}
              className={`projects-grid projects-tab-panel${compactProjects ? ' is-compact' : ''}`}
            >
              {visibleProjects.map((project, idx) => {
                const featured = projectTab === 'main' && project.id === 'homelab';
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    featured={featured}
                    compact={compactProjects}
                    index={idx}
                    open={openProjectId === project.id}
                    onOpen={() => openProject(project.id)}
                    onClose={closeProject}
                  />
                );
              })}
            </div>
          </div>
        </Section>

        <Section id="skills" className="skills-section" landscape={<MendozaLandscape />}>
          <div className="container">
            <SectionHeading title={ui.skills} description={ui.skillsDescription} />
            <div className="skills-grid">
              {skills.map((category, index) => {
                const iconName = skillIcons[index] ?? 'code';
                const isWide = index === 2;
                return (
                  <div className={`skill-group${isWide ? ' skill-group--wide' : ''}`} key={category.title}>
                    <div className="skill-group-header">
                      <span className="skill-group-icon">
                        <MaterialSymbol name={iconName} size={20} filled />
                      </span>
                      <h3>{category.title}</h3>
                    </div>
                    <ul>
                      {category.items.map(item => (
                        <li key={item}>{index === 3 ? item : <Technology name={item} />}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        <Section id="experience" className="experience-section" landscape={<PampaLandscape />}>
          <div className="container">
            <SectionHeading title={ui.journey} description={ui.journeyDescription} />
            <div className="experience-bento">
              <article className="timeline-card is-primary-entry">
                <div className="timeline-card-top">
                  <span className="timeline-badge-icon" aria-hidden="true">
                    <MaterialSymbol name="work" size={20} filled />
                  </span>
                  <p className="timeline-date">
                    <span>{experience.dates}</span>
                    <span className="current-badge">{ui.current}</span>
                  </p>
                </div>
                <h3>{experience.role}</h3>
                <p className="timeline-organization">{experience.company}</p>
                <ul>
                  {experience.details.map(detail => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </article>

              <article className="timeline-card is-education-entry">
                <div className="timeline-card-top">
                  <span className="timeline-badge-icon is-tertiary" aria-hidden="true">
                    <MaterialSymbol name="school" size={20} filled />
                  </span>
                  <p className="timeline-date">
                    <span>{education.dates}</span>
                  </p>
                </div>
                <h3>{education.degree}</h3>
                <p className="timeline-organization">{education.school}</p>
                <div className="education-progress">
                  <div className="education-progress-meta">
                    <span>{education.status}</span>
                    <strong>{educationProgress}</strong>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: educationProgress }} />
                    <span className="progress-stop" />
                  </div>
                </div>
                <p className="timeline-description">{education.description}</p>
              </article>
            </div>
          </div>
        </Section>

        <Section id="contact" className="contact-section" landscape={<ChaltenLandscape />}>
          <div className="container">
            <SectionHeading title={ui.contactHeading} />
            <div className="contact-card">
              <div className="contact-primary">
                <p className="contact-headline">
                  {ui.contactTitle} <span>{ui.contactTogether}</span>
                </p>
                <p className="contact-description">{ui.contactDescription}</p>
                <p className="contact-invite">{ui.invite}</p>

                <div className="contact-email-row">
                  <a className="email-link" href={`mailto:${profile.email}`}>
                    <MaterialSymbol name="mail" size={19} filled />
                    <span>{profile.email}</span>
                    <MaterialSymbol name="arrow_outward" size={18} />
                  </a>
                  <button
                    type="button"
                    className="copy-email-button"
                    onClick={copyEmail}
                    aria-label={copied ? ui.copied : ui.copyEmail}
                  >
                    <MaterialSymbol name={copied ? 'check' : 'content_copy'} size={17} />
                    <span>{copied ? ui.copied : ui.copyEmail}</span>
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copied ? ui.emailCopiedAnnouncement : ''}
                  </span>
                </div>

                <span className="contact-location">
                  <MaterialSymbol name="location_on" size={16} filled />
                  <span>{profile.location}</span>
                </span>
              </div>

              <div className="contact-panel">
                <div className="contact-panel-header">
                  <h3>{ui.resumePanelTitle}</h3>
                  <p>{ui.resumePanelSubtitle}</p>
                </div>

                <ResumeLinks />

                <div className="contact-socials">
                  {profile.github && (
                    <a href={profile.github} target="_blank" rel="noopener noreferrer">
                      <Github size={16} />
                      <span>GitHub</span>
                      <MaterialSymbol name="arrow_outward" size={15} />
                    </a>
                  )}
                  {profile.linkedin && (
                    <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                      <Linkedin size={16} />
                      <span>LinkedIn</span>
                      <MaterialSymbol name="arrow_outward" size={15} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <a href="#home" className="footer-name">
              {profile.name}
              <span>.</span>
            </a>
            <p>{profile.title}</p>
          </div>
          <div className="footer-right">
            <p>{ui.built}</p>
            <p>
              © {new Date().getFullYear()} {profile.name}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
