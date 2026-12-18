import { useCallback, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeaderAndMenu } from './components/HeaderAndMenu';
import { HeroSection } from './components/HeroSection';
import { GlobeSection } from './components/GlobeSection';
import { TimelineSection } from './components/TimelineSection';
import { SwitchSection } from './components/SwitchSection';
import { ProjectsSection } from './components/ProjectsSection';
import { GoalsSection } from './components/GoalsSection';
import { HobbiesAndCameraSection } from './components/HobbiesAndCameraSection';
import { AirpodsSection } from './components/AirpodsSection';
import { FooterSection } from './components/FooterSection';
import { CursorHalo } from './components/CursorHalo';
import { computeChapterNumbers, shouldShowIntro } from './utils/aboutLogic';
import { detectSoftwareGl } from './utils/webgl';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const showGoals = useMemo(() => shouldShowIntro(window.location.search), []);
  const chapters = useMemo(() => computeChapterNumbers(showGoals), [showGoals]);

  const handleLenisControl = useCallback((paused: boolean) => {
    if (!lenisRef.current) return;
    if (paused) lenisRef.current.stop();
    else lenisRef.current.start();
  }, []);

  const handleScrollToY = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 0.9 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (detectSoftwareGl()) {
      document.documentElement.classList.add('sw-gl');
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reveal on scroll ([data-reveal])
    const revealables = document.querySelectorAll('[data-reveal]');
    let revealIo: IntersectionObserver | null = null;
    if (revealables.length) {
      if (!('IntersectionObserver' in window) || reduced) {
        revealables.forEach((el) => el.classList.add('is-in'));
      } else {
        revealIo = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add('is-in');
              revealIo?.unobserve(entry.target);
            });
          },
          { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
        );
        revealables.forEach((el) => revealIo?.observe(el));
      }
    }

    // Lenis smooth scroll
    let rafId = 0;
    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const onLoad = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoad);

    return () => {
      cancelAnimationFrame(rafId);
      revealIo?.disconnect();
      window.removeEventListener('load', onLoad);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <HeaderAndMenu onLenisControl={handleLenisControl} />

      <main id="main" className="about-main" tabIndex={-1}>
        <HeroSection />
        <GlobeSection chapterNum={chapters.from} />
        <TimelineSection chapterNum={chapters.timeline} />
        <SwitchSection chapterNum={chapters.switchSec} />
        <ProjectsSection chapterNum={chapters.projects} onScrollToY={handleScrollToY} />
        {showGoals && chapters.goals ? <GoalsSection chapterNum={chapters.goals} /> : null}
        <HobbiesAndCameraSection chapterNum={chapters.hobby} />
        <AirpodsSection />
      </main>

      <FooterSection />
      <CursorHalo />
    </>
  );
}
