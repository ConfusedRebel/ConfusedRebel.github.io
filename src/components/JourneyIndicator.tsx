import { useCopy } from './CopyContext';

export function JourneyIndicator({ active }: { active: string }) {
  const { sections: sectionList, ui } = useCopy();
  return (
    <nav className="journey-indicator" aria-label={ui.sectionNavigation}>
      <div className="journey-track">
        {sectionList.map(section => (
          <a
            key={section.id}
            className={active === section.id ? 'active' : ''}
            href={`#${section.id}`}
            aria-label={`${section.label} — ${section.region}`}
            aria-current={active === section.id ? 'location' : undefined}
          >
            <span className="journey-tooltip">
              <strong>{section.label}</strong>
              <span>{section.region}</span>
            </span>
            <span className="journey-dot" />
          </a>
        ))}
      </div>
    </nav>
  );
}
