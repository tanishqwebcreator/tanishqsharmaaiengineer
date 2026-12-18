import React, { useEffect, useRef, useState } from 'react';
import { ABOUT_DATA } from '../data/aboutData';

interface HeaderAndMenuProps {
  onLenisControl?: (paused: boolean) => void;
}

const MENU_ITEMS = [
  { num: '01', label: 'Overview', targetId: 'ab-hero', current: true },
  { num: '02', label: 'About & Philosophy', targetId: 'ab-from', current: false },
  { num: '03', label: 'Journey', targetId: 'timeline', current: false },
  { num: '04', label: 'Skills & Focus', targetId: 'ab-switch', current: false },
  { num: '05', label: 'Projects', targetId: 'ab-projects', current: false },
  { num: '06', label: 'Contact', targetId: 'site-footer', current: false },
] as const;

export const HeaderAndMenu: React.FC<HeaderAndMenuProps> = ({ onLenisControl }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const linksRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const menu = dialogRef.current;
    if (!menu) return;
    const handleClose = () => {
      setExpanded(false);
      onLenisControl?.(false);
    };
    menu.addEventListener('close', handleClose);
    return () => menu.removeEventListener('close', handleClose);
  }, [onLenisControl]);

  const moveHighlight = (target: HTMLElement | null) => {
    const hl = highlightRef.current;
    const list = linksRef.current;
    if (!hl || !list) return;
    if (!target) {
      hl.style.opacity = '0';
      return;
    }
    const r = target.getBoundingClientRect();
    const lr = list.getBoundingClientRect();
    hl.style.opacity = '1';
    hl.style.height = `${r.height}px`;
    hl.style.transform = `translateY(${r.top - lr.top}px)`;
  };

  const openMenu = () => {
    const menu = dialogRef.current;
    if (!menu || !menu.showModal) return;
    onLenisControl?.(true);
    menu.showModal();
    setExpanded(true);
    moveHighlight(null);
  };

  const closeMenu = () => {
    const menu = dialogRef.current;
    if (menu && menu.open) menu.close();
  };

  const scrollToTarget = (targetId: string) => {
    closeMenu();
    if (targetId === 'ab-hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const target = e.target as HTMLElement;
    if (target === dialogRef.current || target.closest('[data-menu-close]') || target.closest('a')) {
      closeMenu();
    }
  };

  return (
    <>
      <header className="site-header">
        <a
          className="brand"
          href="#ab-hero"
          aria-label="Tanishq Sharma, home"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('ab-hero');
          }}
        >
          <img src="/assets/img/brand/ts-mark.svg" alt="" width={38} height={38} />
          <span className="brand__word">TANISHQ SHARMA</span>
        </a>

        <nav className="header-actions" aria-label="Quick links">
          <a
            className="header-control header-control--cta"
            aria-label="Contact"
            href="#site-footer"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('site-footer');
            }}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
              <path d="M3 5.5l7 5 7-5" />
            </svg>
            <span className="header-control__label--desktop">Contact</span>
          </a>

          <a
            className="header-control header-control--hide-sm"
            href="#ab-projects"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('ab-projects');
            }}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="10" cy="7" r="3" />
              <path d="M4 17c.7-3 3-4.7 6-4.7s5.3 1.7 6 4.7" />
            </svg>
            <span className="header-control__label--desktop">Projects</span>
          </a>

          <button
            className="header-control"
            type="button"
            data-menu-open
            aria-haspopup="dialog"
            aria-expanded={expanded}
            aria-controls="site-menu"
            onClick={openMenu}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
              <path d="M3.5 7.5h13M3.5 12.5h13" />
            </svg>
            <span>Menu</span>
          </button>
        </nav>
      </header>

      <dialog
        className="menu"
        id="site-menu"
        data-menu
        ref={dialogRef}
        aria-label="Main navigation"
        onClick={handleDialogClick}
      >
        <div className="menu__panel">
          <div className="menu__top">
            <span className="menu__title">Menu</span>
            <button
              className="menu__close"
              type="button"
              data-menu-close
              aria-label="Close navigation"
              onClick={closeMenu}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>
          </div>

          <nav
            className="menu__links"
            aria-label="Main navigation"
            ref={linksRef}
            onMouseLeave={() => moveHighlight(null)}
          >
            <span className="menu__highlight" ref={highlightRef} aria-hidden="true" />
            {MENU_ITEMS.map((item, idx) => (
              <a
                key={item.num}
                href={`#${item.targetId}`}
                style={{ '--i': idx } as React.CSSProperties}
                aria-current={item.current ? 'page' : undefined}
                onMouseEnter={(e) => moveHighlight(e.currentTarget)}
                onFocus={(e) => moveHighlight(e.currentTarget)}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(item.targetId);
                }}
              >
                <span className="menu__index">{item.num}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="menu__foot">
            <span className="status">Open to ambitious builds</span>
            <span className="menu__social">
              <a href={`mailto:${ABOUT_DATA.contact.email}`}>
                {ABOUT_DATA.contact.email}
              </a>
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
};
