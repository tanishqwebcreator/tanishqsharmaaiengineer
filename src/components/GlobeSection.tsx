import React, { useEffect, useRef } from 'react';
import { ABOUT_DATA } from '../data/aboutData';
import { GLOBE_DATA } from '../data/globeData';
import { decodeGlobeBytes, generateGlobeCoords, RAD } from '../utils/aboutLogic';
import { detectSoftwareGl } from '../utils/webgl';

interface GlobeSectionProps {
  chapterNum: string;
}

const FOCUS_POINT = { lon: 77.2, lat: 24.5 };
const BUCKETS = 6;

export const GlobeSection: React.FC<GlobeSectionProps> = ({ chapterNum }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bytes = decodeGlobeBytes(GLOBE_DATA.bytes);
    const { lon, lat } = generateGlobeCoords(GLOBE_DATA.count);
    const isSoftwareGl = detectSoftwareGl();

    const rot = { lon: FOCUS_POINT.lon, lat: FOCUS_POINT.lat };
    const fill = 0.4;
    let width = 0;
    let height = 0;
    let radius = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let dim = '#767676';
    let dotSprites: HTMLCanvasElement[] = [];
    let spriteSize = 0;

    const readColors = () => {
      const cs = getComputedStyle(canvas);
      dim = (cs.getPropertyValue('--ink-soft') || '#767676').trim() || '#767676';
    };

    const buildSprites = (base: number) => {
      const pad = 1;
      spriteSize = Math.ceil((base + pad) * 2);
      const pxSize = Math.max(2, Math.ceil(spriteSize * dpr));
      const c = spriteSize / 2;
      dotSprites = Array.from({ length: BUCKETS }, (_, b) => {
        const sp = document.createElement('canvas');
        sp.width = pxSize;
        sp.height = pxSize;
        const sctx = sp.getContext('2d');
        if (sctx) {
          sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const zMid = (b + 0.5) / BUCKETS;
          sctx.globalAlpha = 0.15 + 0.55 * zMid;
          sctx.fillStyle = dim;
          sctx.beginPath();
          sctx.arc(c, c, base, 0, 6.283185);
          sctx.fill();
        }
        return sp;
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      radius = Math.min(width, height) * fill;
      buildSprites(Math.max(0.9, radius / 150));
    };

    const draw = () => {
      if (!width || !dotSprites.length) return;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const sinP = Math.sin(rot.lat * RAD);
      const cosP = Math.cos(rot.lat * RAD);
      const half = spriteSize / 2;

      for (let i = 0; i < GLOBE_DATA.count; i++) {
        if (bytes[i] === GLOBE_DATA.ocean) continue;
        const phi = lat[i] * RAD;
        const dl = (lon[i] - rot.lon) * RAD;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);
        const z = sinP * sinPhi + cosP * cosPhi * Math.cos(dl);
        if (z <= 0) continue;
        const x = cx + radius * cosPhi * Math.sin(dl);
        const y = cy - radius * (cosP * sinPhi - sinP * cosPhi * Math.cos(dl));
        const b = Math.min(BUCKETS - 1, Math.floor(z * BUCKETS));
        ctx.drawImage(dotSprites[b], x - half, y - half, spriteSize, spriteSize);
      }
    };

    let last = 0;
    let lastDraw = 0;
    const stopSpinRaf = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (t: number) => {
      raf = 0;
      if (!visible || still) return;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      rot.lon = (rot.lon + dt * 0.008) % 360;
      if (!isSoftwareGl || t - lastDraw >= 45) {
        lastDraw = t;
        draw();
      }
      if (visible) {
        raf = requestAnimationFrame(frame);
      }
    };

    const startSpinRaf = () => {
      if (!raf && visible && !still) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    readColors();
    resize();
    draw();

    const onResize = () => {
      resize();
      draw();
    };
    window.addEventListener('resize', onResize);

    const visIo = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startSpinRaf();
        else stopSpinRaf();
      },
      { threshold: 0.05 },
    );
    visIo.observe(canvas);

    return () => {
      stopSpinRaf();
      visIo.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section
      className="ab ab--globe section"
      id="ab-from"
      data-chapter
      data-label="About & Philosophy"
      data-surface="void"
    >
      <div className="grain" aria-hidden="true" />
      <canvas
        className="ab__globe"
        data-globe="home"
        data-testid="globe-canvas"
        ref={canvasRef}
        aria-hidden="true"
      />
      <div className="shell ab-split">
        <div className="ab-split__copy">
          <span className="eyebrow">
            <span className="ab__num">{chapterNum}</span>About &amp; Philosophy
          </span>
          <h2 className="t-display lines" data-reveal>
            <span>
              <span>Think beyond limitations.</span>
            </span>
            <span>
              <span className="soft">Build something meaningful.</span>
            </span>
          </h2>
          <p className="ab__body" data-copy="home">
            {ABOUT_DATA.copy.home.body}
          </p>
          {ABOUT_DATA.copy.home.secondary ? (
            <p className="ab__body" style={{ color: 'var(--ink)' }}>
              &ldquo;{ABOUT_DATA.copy.home.secondary}&rdquo;
            </p>
          ) : null}
          <dl className="ab__facts" data-reveal>
            <div>
              <dt>Identity</dt>
              <dd>AI Engineer · Developer · Entrepreneur</dd>
            </div>
            <div>
              <dt>Venture</dt>
              <dd>NEXORA STUDIOS</dd>
            </div>
            <div>
              <dt>Approach</dt>
              <dd>Experimentation, product engineering &amp; 3D craft</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
