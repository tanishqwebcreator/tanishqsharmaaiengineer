import React, { useEffect, useRef } from 'react';

export const CursorHalo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduced || !fine) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const G = 4;
    const R = 40;
    const LIFE = 750;
    const STEP = 6;
    const MAX = 90;
    const ALPHA = 0.22;

    const rand = (x: number, y: number) => {
      const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };

    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    const touched: number[] = [];
    const stamps: Array<{ x: number; y: number; born: number }> = [];
    let last: { x: number; y: number } | null = null;
    let running = false;
    let raf = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      cols = Math.ceil(window.innerWidth / G) + 1;
      rows = Math.ceil(window.innerHeight / G) + 1;
      field = new Float32Array(cols * rows);
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      while (stamps.length && now - stamps[0].born >= LIFE) stamps.shift();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!stamps.length) {
        running = false;
        raf = 0;
        return;
      }

      for (const st of stamps) {
        const k = 1 - (now - st.born) / LIFE;
        const r = R * (0.3 + 0.7 * k);
        const s = k * k;
        const c0 = Math.max(0, Math.floor((st.x - r) / G));
        const c1 = Math.min(cols - 1, Math.floor((st.x + r) / G));
        const r0 = Math.max(0, Math.floor((st.y - r) / G));
        const r1 = Math.min(rows - 1, Math.floor((st.y + r) / G));
        for (let cy = r0; cy <= r1; cy++) {
          for (let cx = c0; cx <= c1; cx++) {
            const d = Math.hypot(cx * G + G / 2 - st.x, cy * G + G / 2 - st.y) / r;
            if (d >= 1) continue;
            const v = s * (1 - d);
            const i = cy * cols + cx;
            if (field[i] === 0) touched.push(i);
            if (v > field[i]) field[i] = v;
          }
        }
      }

      ctx.globalAlpha = ALPHA;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      for (const i of touched) {
        const cx = (i % cols) * G;
        const cy = Math.floor(i / cols) * G;
        const v = field[i] * 1.35 - rand(cx, cy) * 0.6;
        field[i] = 0;
        if (v <= 0) continue;
        const s = v >= 0.7 ? 3 : 2;
        ctx.rect(cx, cy, s, s);
      }
      touched.length = 0;
      ctx.fill();
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();
      if (!last) {
        last = { x, y };
        stamps.push({ x, y, born: now });
      } else {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const n = Math.floor(dist / STEP);
        for (let s = 1; s <= n; s++) {
          const f = (s * STEP) / dist;
          stamps.push({ x: last.x + dx * f, y: last.y + dy * f, born: now });
        }
        if (n) last = stamps[stamps.length - 1];
      }
      const head = stamps[stamps.length - 1];
      if (head) head.born = now;
      if (stamps.length > MAX) stamps.splice(0, stamps.length - MAX);
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const onPointerLeave = () => {
      last = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
        mixBlendMode: 'difference',
      }}
    />
  );
};
