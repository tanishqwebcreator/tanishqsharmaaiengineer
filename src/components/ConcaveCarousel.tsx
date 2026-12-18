import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  computeConcavePanelTransform,
  wrapCarouselIndex,
  wrapCarouselOffset,
} from '../utils/aboutLogic';

export interface ConcaveCarouselItem {
  id?: string;
  image: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

export interface ConcaveCarouselHandle {
  next: () => void;
  previous: () => void;
  goTo: (index: number) => void;
}

export interface ConcaveCarouselProps {
  items: ConcaveCarouselItem[];
  startIndex?: number;
  controlledPosition?: number | null;
  aspect?: number;
  size?: number;
  curvature?: number;
  distance?: number;
  tilt?: number;
  gap?: number;
  radius?: number;
  reflection?: number;
  dim?: number;
  autoplay?: 'drift' | 'step' | 'off';
  speed?: number;
  interval?: number;
  snap?: boolean;
  inertia?: number;
  pauseOnHover?: boolean;
  draggable?: boolean;
  wheel?: boolean;
  captions?: boolean;
  controls?: boolean;
  backgroundColor?: string;
  paused?: boolean;
  className?: string;
  onIndexChange?: (index: number) => void;
  onRequestIndex?: (index: number) => void;
  onSelect?: (item: ConcaveCarouselItem, index: number) => void;
}

export const ConcaveCarousel = forwardRef<ConcaveCarouselHandle, ConcaveCarouselProps>(
  (
    {
      items,
      startIndex = 0,
      controlledPosition = null,
      aspect = 1.58,
      size = 0.34,
      curvature = 0.84,
      distance = 3.9,
      tilt = 0,
      gap = 18,
      radius = 14,
      reflection = 0.18,
      dim = 0.35,
      autoplay = 'off',
      speed = 0.16,
      interval = 5,
      snap = true,
      inertia = 0.5,
      pauseOnHover = true,
      draggable = true,
      wheel = false,
      captions = true,
      controls = true,
      backgroundColor = 'transparent',
      paused = false,
      className = '',
      onIndexChange,
      onRequestIndex,
      onSelect,
    },
    ref,
  ) => {
    const count = items.length;
    const isControlled = controlledPosition !== null && controlledPosition !== undefined;
    const stageRef = useRef<HTMLDivElement>(null);
    const [stageSize, setStageSize] = useState({ width: 1440, height: 480 });
    const [activeIndex, setActiveIndex] = useState(() =>
      wrapCarouselIndex(controlledPosition ?? startIndex, count),
    );
    const [renderPos, setRenderPos] = useState(() =>
      controlledPosition ?? wrapCarouselIndex(startIndex, count),
    );

    const posRef = useRef(controlledPosition ?? wrapCarouselIndex(startIndex, count));
    const targetRef = useRef(controlledPosition ?? wrapCarouselIndex(startIndex, count));
    const velocityRef = useRef(0);
    const hoveredRef = useRef(false);
    const draggingRef = useRef(false);
    const dragStartXRef = useRef(0);
    const dragStartPosRef = useRef(0);
    const dragMovedRef = useRef(false);
    const lastPointerXRef = useRef(0);
    const lastPointerTimeRef = useRef(0);
    const lastEmittedIndexRef = useRef(wrapCarouselIndex(controlledPosition ?? startIndex, count));
    const lastWheelTimeRef = useRef(0);
    const controlledRef = useRef<number | null>(controlledPosition);
    controlledRef.current = controlledPosition;

    useEffect(() => {
      if (controlledPosition === null || controlledPosition === undefined) return;
      if (!draggingRef.current) {
        targetRef.current = controlledPosition;
      }
    }, [controlledPosition]);

    // Height- and width-aware responsive card sizing for full-viewport 100svh embedding
    const widthCap =
      stageSize.width < 600
        ? Math.round(stageSize.width * 0.72)
        : Math.round(stageSize.width * size);
    const maxCardHeight = Math.max(150, Math.round(stageSize.height * 0.69));
    const heightCap = Math.round(maxCardHeight * aspect);
    const cardWidth = Math.max(210, Math.min(540, widthCap, heightCap));
    const cardHeight = Math.round(cardWidth / aspect);
    const reflectionHeight = Math.round(cardHeight * 0.28);
    const perspectivePx = Math.round(Math.max(700, Math.min(1200, distance * 235)));

    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;
      const updateSize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (w > 0 && h > 0) setStageSize({ width: w, height: h });
      };
      updateSize();
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
      ro?.observe(el);
      window.addEventListener('resize', updateSize);
      return () => {
        ro?.disconnect();
        window.removeEventListener('resize', updateSize);
      };
    }, []);

    const goTo = useCallback(
      (nextIdx: number) => {
        if (!count) return;
        const clamped = Math.max(0, Math.min(count - 1, Math.round(nextIdx)));
        if (onRequestIndex) {
          onRequestIndex(clamped);
          return;
        }
        const delta = wrapCarouselOffset(nextIdx - posRef.current, count);
        targetRef.current = posRef.current + delta;
        velocityRef.current = 0;
      },
      [count, onRequestIndex],
    );

    const next = useCallback(() => {
      if (!count) return;
      if (onRequestIndex) {
        const cur = Math.max(0, Math.min(count - 1, Math.round(targetRef.current)));
        onRequestIndex(Math.min(count - 1, cur + 1));
        return;
      }
      targetRef.current = Math.round(targetRef.current) + 1;
      velocityRef.current = 0;
    }, [count, onRequestIndex]);

    const previous = useCallback(() => {
      if (!count) return;
      if (onRequestIndex) {
        const cur = Math.max(0, Math.min(count - 1, Math.round(targetRef.current)));
        onRequestIndex(Math.max(0, cur - 1));
        return;
      }
      targetRef.current = Math.round(targetRef.current) - 1;
      velocityRef.current = 0;
    }, [count, onRequestIndex]);

    useImperativeHandle(ref, () => ({ next, previous, goTo }), [next, previous, goTo]);

    useEffect(() => {
      if (!count) return;
      let raf = 0;
      let lastTime = performance.now();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const hasExternal = controlledRef.current !== null && controlledRef.current !== undefined;
        const isHoverPaused = pauseOnHover && hoveredRef.current;
        const isPaused = paused || isHoverPaused || draggingRef.current;

        if (!draggingRef.current) {
          if (!hasExternal && autoplay === 'drift' && !isPaused && !reducedMotion) {
            targetRef.current += speed * dt;
          }

          if (!hasExternal && Math.abs(velocityRef.current) > 0.002) {
            posRef.current += velocityRef.current * dt;
            targetRef.current = snap ? Math.round(posRef.current) : posRef.current;
            const damping = Math.pow(Math.max(0.05, inertia * 0.16), dt);
            velocityRef.current *= damping;
            if (Math.abs(velocityRef.current) <= 0.08 && snap) {
              targetRef.current = Math.round(posRef.current);
              velocityRef.current = 0;
            }
          } else {
            const diff = targetRef.current - posRef.current;
            if (reducedMotion) {
              posRef.current = targetRef.current;
            } else if (Math.abs(diff) > 0.0004) {
              posRef.current += diff * Math.min(1, dt * (hasExternal ? 14 : 10.5));
            } else {
              posRef.current = targetRef.current;
            }
          }
        }

        const nextIndex = wrapCarouselIndex(posRef.current, count);
        if (nextIndex !== lastEmittedIndexRef.current) {
          lastEmittedIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
          onIndexChange?.(nextIndex);
        }

        setRenderPos(posRef.current);
        raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [autoplay, count, inertia, onIndexChange, pauseOnHover, paused, snap, speed]);

    useEffect(() => {
      if (isControlled || autoplay !== 'step' || paused || count <= 1) return;
      const ms = Math.max(1500, interval * 1000);
      const id = window.setInterval(() => {
        if ((pauseOnHover && hoveredRef.current) || draggingRef.current) return;
        next();
      }, ms);
      return () => window.clearInterval(id);
    }, [autoplay, count, interval, isControlled, next, pauseOnHover, paused]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggable || e.button !== 0) return;
      draggingRef.current = true;
      dragMovedRef.current = false;
      dragStartXRef.current = e.clientX;
      dragStartPosRef.current = posRef.current;
      lastPointerXRef.current = e.clientX;
      lastPointerTimeRef.current = performance.now();
      velocityRef.current = 0;
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      const dxTotal = e.clientX - dragStartXRef.current;
      if (Math.abs(dxTotal) > 6) {
        dragMovedRef.current = true;
      }
      const stepPx = cardWidth + gap;
      let nextPos = dragStartPosRef.current - dxTotal / stepPx;
      if (isControlled) {
        nextPos = Math.max(0, Math.min(count - 1, nextPos));
      }
      posRef.current = nextPos;
      targetRef.current = nextPos;

      const now = performance.now();
      const dt = Math.max(0.008, (now - lastPointerTimeRef.current) / 1000);
      const instantVel = -((e.clientX - lastPointerXRef.current) / stepPx) / dt;
      velocityRef.current = velocityRef.current * 0.4 + instantVel * 0.6;
      lastPointerXRef.current = e.clientX;
      lastPointerTimeRef.current = now;
    };

    const handlePointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (!dragMovedRef.current) {
        velocityRef.current = 0;
        return;
      }
      if (isControlled && onRequestIndex) {
        const projected = posRef.current + velocityRef.current * inertia * 0.22;
        const clamped = Math.max(0, Math.min(count - 1, Math.round(projected)));
        velocityRef.current = 0;
        onRequestIndex(clamped);
        return;
      }
      if (snap) {
        const projected = posRef.current + velocityRef.current * inertia * 0.28;
        targetRef.current = Math.round(projected);
        velocityRef.current = 0;
      }
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if (!wheel) return;
      const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(dominant) < 6) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheelTimeRef.current < 160) return;
      lastWheelTimeRef.current = now;
      if (dominant > 0) next();
      else previous();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        previous();
      }
    };

    const activeItem = items[activeIndex] ?? items[0];

    return (
      <div
        className={`concave-carousel ${className}`.trim()}
        style={{ backgroundColor }}
        data-testid="concave-carousel"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Working products gallery"
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
        onKeyDown={handleKeyDown}
      >
        <div
          ref={stageRef}
          className="concave-carousel__stage"
          style={{
            perspective: `${perspectivePx}px`,
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          <div className="concave-carousel__track">
            {items.map((item, idx) => {
              const offset = wrapCarouselOffset(idx - renderPos, count);
              const {
                x,
                z,
                rotateYDeg,
                rotateXDeg,
                scale,
                dimOpacity,
                zIndex,
                visible,
              } = computeConcavePanelTransform(offset, {
                cardWidth,
                gap,
                curvature,
                dim,
                tilt,
              });

              const isCenter = idx === activeIndex && Math.abs(offset) < 0.38;

              return (
                <div
                  key={item.id ?? `${item.image}-${idx}`}
                  className={`concave-carousel__panel${isCenter ? ' is-center' : ''}`}
                  data-panel-index={idx}
                  aria-hidden={!visible}
                  style={{
                    width: `${cardWidth}px`,
                    height: `${cardHeight}px`,
                    left: '50%',
                    top: '50%',
                    marginLeft: `${-cardWidth / 2}px`,
                    marginTop: `${-(cardHeight + reflectionHeight * 0.45) / 2}px`,
                    zIndex,
                    opacity: visible ? 1 : 0,
                    pointerEvents: visible ? 'auto' : 'none',
                    transform: `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${rotateYDeg.toFixed(2)}deg) rotateX(${rotateXDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
                  }}
                >
                  {isCenter && item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="concave-carousel__card"
                      style={{ borderRadius: `${radius}px` }}
                      aria-label={`Open ${item.title ?? `Product ${idx + 1}`} live site`}
                      onClick={(e) => {
                        if (dragMovedRef.current) {
                          e.preventDefault();
                          return;
                        }
                        onSelect?.(item, idx);
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.alt ?? item.title ?? `Product ${idx + 1}`}
                        draggable={false}
                        loading="eager"
                      />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="concave-carousel__card"
                      style={{ borderRadius: `${radius}px` }}
                      aria-label={
                        item.title
                          ? `${item.title}${isCenter ? ' (active)' : ' (focus)'}`
                          : `Slide ${idx + 1}`
                      }
                      onClick={() => {
                        if (dragMovedRef.current) return;
                        if (idx === activeIndex && Math.abs(offset) < 0.25) {
                          onSelect?.(item, idx);
                        } else {
                          goTo(idx);
                        }
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.alt ?? item.title ?? `Product ${idx + 1}`}
                        draggable={false}
                        loading="eager"
                      />
                      {dimOpacity > 0.005 && (
                        <span
                          className="concave-carousel__dim"
                          aria-hidden="true"
                          style={{ opacity: dimOpacity }}
                        />
                      )}
                    </button>
                  )}

                  {reflection > 0 && (
                    <div
                      className="concave-carousel__reflection"
                      aria-hidden="true"
                      style={{
                        top: `${cardHeight + 8}px`,
                        height: `${reflectionHeight}px`,
                        borderRadius: `${radius}px`,
                        opacity: Math.max(0.04, reflection * (1 - dimOpacity * 0.65)),
                      }}
                    >
                      <img src={item.image} alt="" draggable={false} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {(captions || controls) && (
          <div className="concave-carousel__footer">
            {captions && activeItem && (
              <div className="concave-carousel__caption" aria-live="polite">
                {activeItem.title && (
                  <h3 className="concave-carousel__title" data-testid="carousel-active-title">
                    {activeItem.title}
                  </h3>
                )}
                {activeItem.subtitle && (
                  <p className="concave-carousel__subtitle">{activeItem.subtitle}</p>
                )}
              </div>
            )}

            {controls && count > 1 && (
              <div className="concave-carousel__controls">
                <button
                  type="button"
                  className="concave-carousel__nav"
                  onClick={previous}
                  disabled={isControlled && activeIndex <= 0}
                  aria-label="Previous product"
                  data-testid="carousel-prev"
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 3.5 5.5 8 10 12.5" />
                  </svg>
                </button>

                <span className="concave-carousel__counter" data-testid="carousel-counter">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  <span className="concave-carousel__counter-total">
                    {String(count).padStart(2, '0')}
                  </span>
                </span>

                <button
                  type="button"
                  className="concave-carousel__nav"
                  onClick={next}
                  disabled={isControlled && activeIndex >= count - 1}
                  aria-label="Next product"
                  data-testid="carousel-next"
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 3.5 10.5 8 6 12.5" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);

ConcaveCarousel.displayName = 'ConcaveCarousel';
