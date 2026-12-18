import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ABOUT_DATA } from '../data/aboutData';
import {
  computeScrollCarouselState,
  computeTargetScrollYForSlide,
} from '../utils/aboutLogic';
import {
  ConcaveCarousel,
  ConcaveCarouselHandle,
  ConcaveCarouselItem,
} from './ConcaveCarousel';

interface ProjectsSectionProps {
  chapterNum: string;
  onScrollToY?: (y: number) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  chapterNum,
  onScrollToY,
}) => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<ConcaveCarouselHandle>(null);
  const count = ABOUT_DATA.projects.length;

  const [scrollPos, setScrollPos] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const items: ConcaveCarouselItem[] = useMemo(
    () =>
      ABOUT_DATA.projects.map((p) => ({
        id: p.id,
        image: p.image,
        alt: p.imageAlt,
        title: p.title,
        subtitle: p.subtitle,
        href: p.url,
      })),
    [],
  );

  // Drive carousel continuously as user scrolls through the sticky full-viewport runway;
  // once progress reaches 8/8, the carousel locks at the final slide so user continues exploring.
  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    let raf = 0;
    const syncScroll = () => {
      raf = 0;
      const rect = runway.getBoundingClientRect();
      const state = computeScrollCarouselState(
        rect.top,
        rect.height,
        window.innerHeight || 900,
        count,
      );
      setScrollPos(state.position);
      setAtEnd(state.atEnd);
    };

    const onScrollOrResize = () => {
      if (!raf) raf = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [count]);

  const scrollToSlide = useCallback(
    (slideIndex: number) => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const docTop = rect.top + window.scrollY;
      const targetY = computeTargetScrollYForSlide(
        docTop,
        rect.height,
        window.innerHeight || 900,
        slideIndex,
        count,
      );
      if (onScrollToY) {
        onScrollToY(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [count, onScrollToY],
  );

  const activeProject = ABOUT_DATA.projects[activeIndex] ?? ABOUT_DATA.projects[0];

  return (
    <section
      className="ab--projects"
      id="ab-projects"
      data-chapter
      data-label="Working Products"
      data-surface="void"
    >
      <div
        className="projects-runway"
        ref={runwayRef}
        data-testid="projects-runway"
      >
        <div className="projects-sticky" data-testid="projects-sticky">
          <h2 className="sr-only">
            {chapterNum} · Working Products
          </h2>
          <div className="projects-fullscreen-top shell">
            <span className="projects-scroll-hint" data-testid="carousel-scroll-status">
              {atEnd
                ? '08 / 08 complete · keep scrolling'
                : 'Scroll to explore 01 → 08'}
            </span>
          </div>

          <div className="projects-fullscreen-stage" data-testid="projects-list">
            <ConcaveCarousel
              ref={carouselRef}
              items={items}
              controlledPosition={scrollPos}
              aspect={1.58}
              size={0.34}
              curvature={0.84}
              distance={3.9}
              gap={18}
              radius={14}
              reflection={0.18}
              dim={0.35}
              autoplay="off"
              snap
              inertia={0.5}
              draggable
              wheel={false}
              captions
              controls
              backgroundColor="transparent"
              onIndexChange={setActiveIndex}
              onRequestIndex={scrollToSlide}
            />
          </div>

          <div className="projects-fullscreen-bottom shell" data-testid="project-inspector">
            <div className="projects-fullscreen-bottom__info">
              <div className="projects-fullscreen-bottom__meta">
                <span className="card__num">{activeProject.num}</span>
                <span className="pill">{activeProject.category}</span>
              </div>
              <p className="projects-fullscreen-bottom__summary">
                {activeProject.summary}
              </p>
            </div>

            <div className="projects-fullscreen-bottom__actions">
              <div className="projects-fullscreen-dots" role="tablist" aria-label="Jump to product">
                {ABOUT_DATA.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`${p.num} ${p.title}`}
                    title={`${p.num} · ${p.title}`}
                    className={`projects-fullscreen-dot${idx === activeIndex ? ' is-active' : ''}`}
                    onClick={() => scrollToSlide(idx)}
                  >
                    <span>{p.num}</span>
                  </button>
                ))}
              </div>

              <a
                href={activeProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--compact"
                data-variant="primary"
                data-testid="visit-live-product"
              >
                <span className="btn__copy">
                  <span className="btn__label">Visit live</span>
                </span>
                <span className="btn__reveal" aria-hidden="true">
                  <span className="btn__copy">
                    <span className="btn__label">Visit live</span>
                  </span>
                </span>
                <span className="btn__arrow" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
