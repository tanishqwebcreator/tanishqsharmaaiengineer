import React, { useEffect, useRef } from 'react';
import { computePolaroidTarget } from '../utils/aboutLogic';

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const zone = sectionRef.current;
    const card = cardRef.current;
    if (!zone || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const TILT = 13;
    const SHIFT = 8;
    const EASE = 0.1;
    const REST = 0.0005;

    const to = { x: 0, y: 0, on: 0 };
    const at = { x: 0, y: 0, on: 0 };
    let raf = 0;

    const frame = () => {
      at.x += (to.x - at.x) * EASE;
      at.y += (to.y - at.y) * EASE;
      at.on += (to.on - at.on) * EASE;

      const s = card.style;
      s.setProperty('--pol-ry', `${(at.x * TILT).toFixed(2)}deg`);
      s.setProperty('--pol-rx', `${(-at.y * TILT).toFixed(2)}deg`);
      s.setProperty('--pol-px', `${(-at.x * SHIFT).toFixed(2)}px`);
      s.setProperty('--pol-py', `${(-at.y * SHIFT).toFixed(2)}px`);
      s.setProperty('--pol-sx', `${(-at.x * 16).toFixed(2)}px`);
      s.setProperty('--pol-sy', `${(28 + at.on * 10).toFixed(2)}px`);
      s.setProperty('--pol-lift', `${(at.on * -5).toFixed(2)}px`);
      s.setProperty('--pol-sheen-x', `${(50 + at.x * 55).toFixed(1)}%`);
      s.setProperty('--pol-sheen-o', `${(at.on * 0.55).toFixed(3)}`);

      const still =
        Math.abs(to.x - at.x) < REST &&
        Math.abs(to.y - at.y) < REST &&
        Math.abs(to.on - at.on) < REST;
      if (still) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const r = zone.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const target = computePolaroidTarget(e.clientX, e.clientY, r);
      to.x = target.x;
      to.y = target.y;
      to.on = 1;
      run();
    };

    const release = () => {
      to.x = 0;
      to.y = 0;
      to.on = 0;
      run();
    };

    zone.addEventListener('pointermove', onPointerMove);
    zone.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      zone.removeEventListener('pointermove', onPointerMove);
      zone.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
    };
  }, []);

  return (
    <section
      className="ab ab--hero"
      id="ab-hero"
      ref={sectionRef}
      data-chapter
      data-label="Overview"
      data-surface="graphite"
    >
      <div className="grain" aria-hidden="true" />
      <div className="shell ab-hero">
        <div className="ab-hero__copy">
          <h1 className="t-mega ab-hero__title" data-enter style={{ '--d': 2 } as React.CSSProperties}>
            <span>Tanishq Sharma.</span>{' '}
            <span className="soft">AI Engineer &amp; Creator.</span>
          </h1>
          <p className="ab-hero__lead t-title" data-enter style={{ '--d': 3 } as React.CSSProperties}>
            Building intelligent systems, digital products, and interactive 3D experiences — turning
            ambitious ideas into working technology.
          </p>
          <p className="ab-hero__hint" data-enter style={{ '--d': 4 } as React.CSSProperties}>
            Scroll to explore
            <span aria-hidden="true" />
          </p>
        </div>

        <div className="polaroid-stage" data-polaroid-stage data-enter style={{ '--d': 2 } as React.CSSProperties}>
          <figure className="polaroid" data-polaroid ref={cardRef} data-testid="polaroid-card">
            <div className="polaroid__shot">
              <img
                className="polaroid__img"
                src="/assets/aistudio/bjsuzlfhfnzjldk_455fa162.png"
                alt="Tanishq Sharma"
                width={900}
                height={900}
              />
              <span className="polaroid__sheen" aria-hidden="true" />
            </div>
            <figcaption className="polaroid__caption">Always building</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};
