import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Language } from '../translations';
import type { Theme } from '../preferences';
import { useScrolled } from '../hooks/useScrolled';
import { useCopy } from './CopyContext';
import { MaterialSymbol } from './MaterialSymbol';

function CornerMark({ label }: { label: string }) {
  const [ibmPulse, setIbmPulse] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function handleClick() {
    setIbmPulse(n => n + 1);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setIbmPulse(0);
    }, 820);
  }

  return (
    <a
      className="corner-mark"
      href="#home"
      data-ibm-active={ibmPulse > 0 ? 'true' : undefined}
      aria-label={label}
      onClick={handleClick}
    >
      <svg key={ibmPulse} viewBox="0 0 104 56" aria-hidden="true" focusable="false">
        <defs>
          <mask id="cr-stripes">
            <rect width="104" height="56" fill="white" />
            {[7, 14, 21, 28, 35, 42, 49].map((y, idx) => (
              <rect
                key={y}
                className="ibm-stripe-bar"
                style={{ '--bar-i': idx } as CSSProperties}
                y={y}
                width="104"
                height="2.6"
                fill="black"
              />
            ))}
          </mask>
        </defs>
        <g mask="url(#cr-stripes)" fill="currentColor" className="ibm-glyph">
          <path d="M46 0H15L0 12V44L15 56H46V39H33V43H21L15 38V18L21 13H33V17H46Z" />
          <path
            fillRule="evenodd"
            d="M54 0H88L102 11V27L91 35L104 56H86L73 36H69V44H75V56H51V44H55V12H51V0ZM69 12V24H84L88 21V15L84 12Z"
          />
        </g>
      </svg>
    </a>
  );
}

export function SiteHeader({
  active,
  language,
  setLanguage,
  theme,
  toggleTheme,
}: {
  active: string;
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
}) {
  const { sections: sectionList, ui } = useCopy();
  const scrolled = useScrolled();
  const [menuOpen, setMenuOpen] = useState(false);
  const [flipCount, setFlipCount] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const navSections = sectionList.filter(section => section.id !== 'home');

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [menuOpen]);

  function handleThemeClick() {
    setFlipCount(count => count + 1);
    toggleTheme();
  }

  return (
    <header ref={headerRef} className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <CornerMark label={ui.back} />

        <nav className="header-nav" aria-label={ui.primaryNavigation}>
          {navSections.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={active === section.id ? 'is-active' : ''}
              aria-current={active === section.id ? 'location' : undefined}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="header-controls">
          <div className="language-switch" role="group" aria-label={ui.language}>
            <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>
              EN
            </button>
            <button type="button" lang="es" aria-pressed={language === 'es'} onClick={() => setLanguage('es')}>
              ES
            </button>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={handleThemeClick}
            aria-label={theme === 'light' ? ui.switchDark : ui.switchLight}
            title={theme === 'light' ? ui.dark : ui.light}
          >
            <span
              key={flipCount}
              className={`theme-coin${theme === 'dark' ? ' is-dark' : ''}${flipCount > 0 ? ' is-flipping' : ''}`}
              aria-hidden="true"
            >
              <span className="coin-face coin-front">
                <MaterialSymbol name="dark_mode" size={18} filled />
              </span>
              <span className="coin-face coin-back">
                <MaterialSymbol name="light_mode" size={18} filled />
              </span>
            </span>
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(open => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? ui.closeMenu : ui.openMenu}
          >
            <MaterialSymbol name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label={ui.mobileNavigation}>
          <div className="container mobile-nav-list">
            {sectionList.map(section => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={active === section.id ? 'is-active' : ''}
                aria-current={active === section.id ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-nav-label">{section.label}</span>
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
