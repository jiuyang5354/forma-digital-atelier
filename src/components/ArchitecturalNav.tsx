import { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../data/studioData';
import { TextRoll } from './twentyfirst/TextRoll';

interface ArchitecturalNavProps {
  activeChapter: number;
  onNavigate: (targetSelector: string) => void;
}

export function ArchitecturalNav({
  activeChapter,
  onNavigate,
}: ArchitecturalNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (target: string) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header
        className={`arch-nav${menuOpen ? ' is-menu-open' : ''}`}
        role="banner"
      >
        <nav className="arch-nav__inner" aria-label="Primary Studio Navigation">
          <a
            href="#hero"
            className="arch-nav__brand"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#hero');
            }}
            data-cursor="INDEX"
          >
            <span className="arch-nav__logo">FORMA</span>
            <span className="arch-nav__sub">Digital Atelier</span>
          </a>

          <ul className="arch-nav__links">
            {NAV_ITEMS.map((item, idx) => {
              const chapterNum = idx + 2;
              const isActive = activeChapter === chapterNum;
              return (
                <li
                  key={item.id}
                  className={`arch-nav__item${isActive ? ' is-active' : ''}`}
                >
                  <a
                    href={item.target}
                    className="arch-nav__link"
                    aria-label={`${item.index} ${item.label}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.target);
                    }}
                    data-cursor="JUMP"
                  >
                    <span className="arch-nav__link-num">{item.index}</span>
                    <TextRoll duration={0.24} stagger={0.014}>
                      {item.label}
                    </TextRoll>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="arch-nav__status">
            <span className="mono-label arch-nav__coords">
              CH {String(activeChapter).padStart(2, '0')} / 06
            </span>
            <button
              type="button"
              className="arch-nav__menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? 'Close' : 'Index'}
            </button>
          </div>

          <span className="arch-nav__crosshair" aria-hidden="true">
            +
          </span>
        </nav>
      </header>

      <div
        id="mobile-nav-drawer"
        className={`mobile-nav-sheet${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="mobile-nav-sheet__list">
          <li className="mobile-nav-sheet__item">
            <button
              type="button"
              className="mobile-nav-sheet__btn"
              onClick={() => handleLinkClick('#hero')}
            >
              <span>Opening Monolith</span>
              <span className="mono-label">01</span>
            </button>
          </li>
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className="mobile-nav-sheet__item">
              <button
                type="button"
                className="mobile-nav-sheet__btn"
                onClick={() => handleLinkClick(item.target)}
              >
                <span>{item.label}</span>
                <span className="mono-label">{item.index}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="footer-colophon" style={{ marginTop: 0 }}>
          <span className="mono-label">ZURICH · TOKYO</span>
          <span className="mono-label">ATELIER@FORMA-STUDIO.CH</span>
        </div>
      </div>
    </>
  );
}
