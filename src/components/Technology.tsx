import { techIcons } from './tech-icons';
import { defaultTechFallbackIcon, techFallbackIcons } from './techFallbackIcons';

export function Technology({ name }: { name: string }) {
  const path = techIcons[name];
  const Symbol = techFallbackIcons[name] ?? defaultTechFallbackIcon;
  return (
    <span className="technology">
      <span className="technology-symbol">
        {path ? (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
            <path d={path} />
          </svg>
        ) : (
          <Symbol size={16} strokeWidth={1.7} aria-hidden={true} />
        )}
      </span>
      <span>{name}</span>
    </span>
  );
}
