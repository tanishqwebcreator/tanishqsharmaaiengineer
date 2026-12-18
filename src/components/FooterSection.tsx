import React, { useEffect, useRef, useState } from 'react';
import { ABOUT_DATA } from '../data/aboutData';

export const FooterSection: React.FC = () => {
  const markRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = markRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const GAP = 4;
    const DOT = 2;
    const REACH = 175;
    const PUSH = 6500;
    const SPRING = 0.02;
    const FRICTION = 0.93;
    const FORM = 1500;
    const STAGGER = 650;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let n = 0;
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let sx = new Float32Array(0);
    let sy = new Float32Array(0);
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let dl = new Float32Array(0);
    let bx = new Float32Array(0);
    let by = new Float32Array(0);

    let width = 0;
    let height = 0;
    let fieldSize = 0;
    let visible = false;
    let running = false;
    let held = !reduced;
    let formAt = -1;
    let ready = false;
    let viewed = false;
    let raf = 0;
    let resizeTimer = 0;
    let disposed = false;
    const pointer = { x: -9999, y: -9999 };

    const getDotColor = () => {
      return (
        getComputedStyle(canvas).getPropertyValue('--dot-color').trim() ||
        getComputedStyle(document.documentElement).getPropertyValue('--brand-accent').trim() ||
        '#0022ff'
      );
    };

    const placeStarts = () => {
      for (let i = 0; i < n; i++) {
        sx[i] = hx[i] + bx[i] * fieldSize * 0.55;
        sy[i] = hy[i] + by[i] * fieldSize * 0.55;
      }
    };

    const build = () => {
      n = 0;
      if (!canvas.offsetParent && getComputedStyle(canvas).display === 'none') return;
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const size = Math.round(width);
      const sizeY = Math.round(height);
      if (size < 40 || sizeY < 10) return;

      fieldSize = Math.max(size, sizeY);
      const off = document.createElement('canvas');
      off.width = size;
      off.height = sizeY;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      const label = 'TANISHQ';
      let fontSize = Math.round(sizeY * 0.76);
      const family = getComputedStyle(document.body).fontFamily || '"Overused Grotesk", sans-serif';
      octx.font = `700 ${fontSize}px ${family}`;
      const metrics = octx.measureText(label);
      if (metrics.width > size * 0.92) {
        fontSize = Math.floor(fontSize * ((size * 0.92) / metrics.width));
      }
      octx.font = `700 ${fontSize}px ${family}`;
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(label, size / 2, sizeY / 2 - fontSize * 0.04);

      let data: Uint8ClampedArray;
      try {
        data = octx.getImageData(0, 0, size, sizeY).data;
      } catch {
        return;
      }

      const px: number[] = [];
      const py: number[] = [];

      for (let y = 0; y < sizeY; y += GAP) {
        for (let x = 0; x < size; x += GAP) {
          const idx = (y * size + x) * 4;
          if (data[idx + 3] < 128) continue;
          px.push(x);
          py.push(y);
        }
      }

      n = px.length;
      hx = Float32Array.from(px);
      hy = Float32Array.from(py);
      sx = new Float32Array(n);
      sy = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      dl = new Float32Array(n);
      bx = new Float32Array(n);
      by = new Float32Array(n);

      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.35 + Math.random() * 0.65;
        bx[i] = Math.cos(a) * r;
        by[i] = Math.sin(a) * r;
        dl[i] = Math.random() * STAGGER;
      }
      if (formAt >= 0) placeStarts();
    };

    const easeOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const draw = (now: number, physics: boolean) => {
      ctx.clearRect(0, 0, width, height);
      if (held || !n) return false;
      let busy = false;
      const forming = formAt >= 0;
      const at = forming ? now - formAt : 0;
      ctx.fillStyle = getDotColor();
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        let x = hx[i];
        let y = hy[i];
        if (forming) {
          const t = Math.min(1, Math.max(0, (at - dl[i]) / FORM));
          if (t < 1) {
            busy = true;
            const e = easeOut(t);
            x = sx[i] + (x - sx[i]) * e;
            y = sy[i] + (y - sy[i]) * e;
          }
        }
        if (physics) {
          const dx = x + ox[i] - pointer.x;
          const dy = y + oy[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < REACH * REACH) {
            const force = PUSH / Math.max(d2, 400);
            const d = Math.sqrt(d2) || 1;
            vx[i] += (dx / d) * force;
            vy[i] += (dy / d) * force;
          }
          vx[i] = (vx[i] - ox[i] * SPRING) * FRICTION;
          vy[i] = (vy[i] - oy[i] * SPRING) * FRICTION;
          ox[i] += vx[i];
          oy[i] += vy[i];
          if (!busy && (vx[i] > 0.02 || vx[i] < -0.02 || vy[i] > 0.02 || vy[i] < -0.02)) {
            busy = true;
          }
        }
        ctx.rect(x + ox[i], y + oy[i], DOT, DOT);
      }
      ctx.fill();
      if (forming && at > FORM + STAGGER) formAt = -1;
      return busy;
    };

    const step = (now: number) => {
      if (!running || disposed) return;
      const busy = draw(now, !reduced);
      if (!visible || !busy) {
        running = false;
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (running || reduced || !visible || !n || disposed) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const form = () => {
      if (!held) return;
      held = false;
      if (reduced) {
        draw(performance.now(), false);
        return;
      }
      formAt = performance.now();
      placeStarts();
      wake();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      wake();
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerleave', onPointerLeave);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible && entries[0].intersectionRatio > 0) viewed = true;
        if (visible && ready) form();
        if (visible) wake();
      },
      { threshold: [0, 0.35] },
    );
    io.observe(host);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        draw(performance.now(), false);
        wake();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    const initWordmark = () => {
      if (disposed) return;
      build();
      ready = true;
      draw(performance.now(), false);
      if (viewed) form();
      wake();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(initWordmark);
    } else {
      initWordmark();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (id === 'ab-hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ABOUT_DATA.contact.email).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2400);
        },
        () => {},
      );
    }
  };

  return (
    <footer className="site-footer" id="site-footer" data-surface="paper">
      <div className="shell">
        <div className="footer__close">
          <p className="t-display lines" data-reveal>
            <span>
              <span>Let&apos;s build something</span>
            </span>
            <span>
              <span className="soft">meaningful together.</span>
            </span>
          </p>
          <div className="btn-pair">
            <a
              className="btn"
              data-variant="primary"
              href={`mailto:${ABOUT_DATA.contact.email}`}
            >
              <span className="btn__copy">
                <span className="btn__label">Get in touch</span>
                <span className="btn__caption">{ABOUT_DATA.contact.email}</span>
              </span>
              <span className="btn__reveal" aria-hidden="true">
                <span className="btn__copy">
                  <span className="btn__label">Get in touch</span>
                  <span className="btn__caption">{ABOUT_DATA.contact.email}</span>
                </span>
              </span>
              <span className="btn__arrow" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </a>

            <button
              type="button"
              className="btn"
              data-variant="secondary"
              onClick={handleCopyEmail}
            >
              <span className="btn__copy">
                <span className="btn__label">{copied ? 'Email copied' : 'Copy email'}</span>
              </span>
              <span className="btn__reveal" aria-hidden="true">
                <span className="btn__copy">
                  <span className="btn__label">{copied ? 'Email copied' : 'Copy email'}</span>
                </span>
              </span>
              <span className="btn__arrow" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <a
              className="brand"
              href="#ab-hero"
              style={{ width: 'fit-content' }}
              onClick={(e) => scrollToSection(e, 'ab-hero')}
            >
              <img src="/assets/img/brand/ts-mark.svg" alt="" width={38} height={38} loading="lazy" />
              <span className="brand__word" style={{ display: 'inline' }}>
                TANISHQ SHARMA
              </span>
            </a>
            <p>
              AI Engineer, Developer, Technology Creator &amp; Entrepreneur building intelligent
              systems, web platforms, games, and interactive 3D experiences.
            </p>
            <span className="status">Open to ambitious builds &amp; collaborations</span>
          </div>

          <nav className="footer__col" aria-label="Explore">
            <h2 className="footer__heading">Explore</h2>
            <a href="#ab-hero" onClick={(e) => scrollToSection(e, 'ab-hero')}>
              <span className="menu__index">01</span>Overview
            </a>
            <a href="#ab-from" onClick={(e) => scrollToSection(e, 'ab-from')}>
              <span className="menu__index">02</span>Philosophy
            </a>
            <a href="#timeline" onClick={(e) => scrollToSection(e, 'timeline')}>
              <span className="menu__index">03</span>Journey
            </a>
            <a href="#ab-switch" onClick={(e) => scrollToSection(e, 'ab-switch')}>
              <span className="menu__index">04</span>Skills
            </a>
            <a href="#ab-projects" onClick={(e) => scrollToSection(e, 'ab-projects')}>
              <span className="menu__index">05</span>Projects
            </a>
          </nav>

          <nav className="footer__col" aria-label="Ventures & Work">
            <h2 className="footer__heading">Work</h2>
            <a href="https://velora-horizon-tanishq.tanishqoptif.chatgpt.site" target="_blank" rel="noopener noreferrer">
              VELORA
            </a>
            <a href="https://predicttrade.ai.studio" target="_blank" rel="noopener noreferrer">
              PredictTrade
            </a>
            <a href="https://coreteam.ai.studio/" target="_blank" rel="noopener noreferrer">
              Aerobots CoreTeam
            </a>
            <a href="https://nexorastudios.ai.studio" target="_blank" rel="noopener noreferrer">
              Nexora Studios
            </a>
          </nav>

          <nav className="footer__col" aria-label="Contact">
            <h2 className="footer__heading">Contact</h2>
            <a href={`mailto:${ABOUT_DATA.contact.email}`}>
              {ABOUT_DATA.contact.email}
            </a>
            <a href="#ab-hobby" onClick={(e) => scrollToSection(e, 'ab-hobby')}>
              3D Showcase
            </a>
          </nav>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Tanishq Sharma — All rights reserved.</span>
          <span>AI Engineer &amp; Technology Creator</span>
        </div>

        <p className="footer__bottom footer__credits">
          <span>
            <a href="https://skfb.ly/ptoZX" target="_blank" rel="noopener noreferrer">
              &ldquo;SONY CAMERA 4K&rdquo;
            </a>{' '}
            by Arham Abdullah is licensed under{' '}
            <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
              Creative Commons Attribution
            </a>
            .{' '}
            <a href="https://skfb.ly/pGzr8" target="_blank" rel="noopener noreferrer">
              &ldquo;AirPods 4&rdquo;
            </a>{' '}
            by Falah3D is licensed under{' '}
            <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
              Creative Commons Attribution
            </a>
            . Music:{' '}
            <a href="https://www.bensound.com" target="_blank" rel="noopener noreferrer">
              Bensound.com
            </a>{' '}
            · Artist: Yunior Arronte · License code: TTAJRAXT3KMQMEPT.
          </span>
        </p>
      </div>

      <div className="footer__mark" ref={markRef} aria-hidden="true">
        <canvas className="footer__particles" ref={canvasRef} data-testid="footer-particles" />
      </div>
    </footer>
  );
};
