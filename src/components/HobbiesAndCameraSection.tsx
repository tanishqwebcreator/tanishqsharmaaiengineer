import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ABOUT_DATA } from '../data/aboutData';
import { computeScreenCoverUV } from '../utils/aboutLogic';
import { afterSoftwareDraw, detectSoftwareGl } from '../utils/webgl';

interface HobbiesAndCameraSectionProps {
  chapterNum: string;
}

const MODEL_URL = '/assets/models/sony-camera-2048.glb';
const SCREEN = { x0: -3.23, x1: 9.96, y0: 1.95, y1: 10.93, z: -15.23 };
const SCREEN_W = SCREEN.x1 - SCREEN.x0;
const SCREEN_H = SCREEN.y1 - SCREEN.y0;

function renderHobbyArt(art: 'sport' | 'photo' | 'web') {
  if (art === 'sport') {
    return (
      <svg className="focus-illustration" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid meet">
        <g fill="none" stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.8} strokeLinecap="round">
          <path d="M92 22h16" />
          <path d="M100 22v8" />
          <circle cx={100} cy={72} r={34} />
        </g>
        <circle cx={100} cy={72} r={30} fill="currentColor" fillOpacity={0.06} />
        <g stroke="currentColor" strokeOpacity={0.4} strokeWidth={1.3} strokeLinecap="round">
          <path d="M100 44v5" />
          <path d="M128 72h-5" />
          <path d="M100 100v-5" />
          <path d="M72 72h5" />
        </g>
        <line
          className="sw-hand"
          x1={100}
          y1={72}
          x2={100}
          y2={48}
          stroke="var(--brand-accent)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle cx={100} cy={72} r={3} fill="var(--brand-accent)" />
      </svg>
    );
  }
  if (art === 'photo') {
    return (
      <svg className="focus-illustration" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid meet">
        <circle cx={100} cy={65} r={36} fill="none" stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.8} />
        <g
          className="iris"
          stroke="currentColor"
          strokeOpacity={0.4}
          strokeWidth={1.4}
          fill="currentColor"
          fillOpacity={0.06}
        >
          <path d="M100 33 L128 49 L114 57 L86 57 Z" />
          <path d="M128 49 L128 81 L114 73 L114 57 Z" />
          <path d="M128 81 L100 97 L100 81 L114 73 Z" />
          <path d="M100 97 L72 81 L86 73 L100 81 Z" />
          <path d="M72 81 L72 49 L86 57 L86 73 Z" />
          <path d="M72 49 L100 33 L100 49 L86 57 Z" />
        </g>
        <circle className="iris-core" cx={100} cy={65} r={9} fill="var(--brand-accent)" />
      </svg>
    );
  }
  return (
    <svg className="focus-illustration" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid meet">
      <rect
        x={44}
        y={26}
        width={112}
        height={78}
        rx={7}
        fill="currentColor"
        fillOpacity={0.05}
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.8}
      />
      <path d="M44 44 H156" stroke="currentColor" strokeOpacity={0.4} strokeWidth={1.4} />
      <g fill="currentColor" fillOpacity={0.4}>
        <circle cx={54} cy={35} r={2.6} />
        <circle cx={63} cy={35} r={2.6} />
        <circle cx={72} cy={35} r={2.6} />
      </g>
      <g stroke="currentColor" strokeOpacity={0.7} strokeWidth={3.4} strokeLinecap="round">
        <line className="wl wl1" x1={58} y1={58} x2={104} y2={58} />
        <line className="wl wl2" x1={58} y1={70} x2={128} y2={70} />
        <line className="wl wl3" x1={58} y1={82} x2={92} y2={82} />
      </g>
      <g
        fill="none"
        stroke="var(--brand-accent)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M124 86 l8 6 -8 6" />
        <path d="M138 98 h8" />
      </g>
    </svg>
  );
}

export const HobbiesAndCameraSection: React.FC<HobbiesAndCameraSectionProps> = ({ chapterNum }) => {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [statusText, setStatusText] = useState('');
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const closeCamera = useCallback(() => {
    setCameraOpen(false);
  }, []);

  const toggleCamera = useCallback(() => {
    setCameraOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cameraOpen) {
        setCameraOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [cameraOpen]);

  useEffect(() => {
    if (!cameraOpen) {
      setStatusText('');
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    cam.position.set(0, 0, 42);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 1.5;

    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(4, 8, 10);
    scene.add(key);

    const rimL = new THREE.DirectionalLight(0xffffff, 2.2);
    rimL.position.set(-9, 3, -6);
    scene.add(rimL);

    const rimR = new THREE.DirectionalLight(0xffffff, 1.6);
    rimR.position.set(9, -2, -7);
    scene.add(rimR);

    const rig = new THREE.Group();
    scene.add(rig);

    let raf = 0;
    let swTimer = 0;
    let photoTimer = 0;
    let disposed = false;
    let screenMat: THREE.MeshBasicMaterial | null = null;
    let cycle = 0;
    let tl: gsap.core.Timeline | null = null;
    const startTime = performance.now();

    const resize = () => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / r.height;
      cam.updateProjectionMatrix();
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);
    window.addEventListener('resize', resize);

    const fireFlash = () => {
      const flash = flashRef.current;
      if (!flash) return;
      flash.classList.remove('is-firing');
      void flash.offsetWidth;
      flash.classList.add('is-firing');
    };

    const showShots = () => {
      const list = ABOUT_DATA.photos;
      if (!list.length || !screenMat) {
        if (screenMat) screenMat.color.set(0x11161c);
        return;
      }
      const texLoader = new THREE.TextureLoader();
      const next = () => {
        if (disposed || !screenMat) return;
        const src = list[cycle % list.length];
        cycle++;
        texLoader.load(src, (tex) => {
          if (disposed || !screenMat) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          const uv = computeScreenCoverUV(tex.image.width, tex.image.height, SCREEN_W, SCREEN_H);
          tex.repeat.set(uv.repeatX, uv.repeatY);
          tex.offset.set(uv.offsetX, uv.offsetY);
          const old = screenMat.map;
          screenMat.map = tex;
          screenMat.color.set(0xffffff);
          screenMat.needsUpdate = true;
          if (old) old.dispose();
        });
        photoTimer = window.setTimeout(next, 2600);
      };
      next();
    };

    const play = (holder: THREE.Group) => {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      holder.rotation.set(0, Math.PI * 0.08, 0);
      rig.scale.setScalar(0.2);
      rig.position.z = -18;

      if (still) {
        rig.scale.setScalar(1);
        rig.position.z = 0;
        holder.rotation.y = Math.PI;
        showShots();
        return;
      }

      tl = gsap.timeline();
      tl.to(rig.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'back.out(1.4)' }, 0)
        .to(rig.position, { z: 0, duration: 0.9, ease: 'power3.out' }, 0)
        .to(holder.rotation, { y: 0, duration: 0.7, ease: 'power2.out' }, 0.35)
        .add(fireFlash, 1.25)
        .to(holder.rotation, { y: Math.PI, duration: 1.15, ease: 'power2.inOut' }, 1.5)
        .add(showShots, 2.35);
    };

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const centre = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        model.position.sub(centre);

        const holder = new THREE.Group();
        holder.add(model);
        holder.scale.setScalar(26 / Math.max(size.x, size.y, size.z));
        rig.add(holder);

        const mesh = model.getObjectByProperty('isMesh', true);
        const geo = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H);
        screenMat = new THREE.MeshBasicMaterial({
          color: 0x0a0a0a,
          transparent: true,
          opacity: 1,
          toneMapped: false,
        });
        const panel = new THREE.Mesh(geo, screenMat);
        panel.position.set(
          (SCREEN.x0 + SCREEN.x1) / 2,
          (SCREEN.y0 + SCREEN.y1) / 2,
          SCREEN.z - 0.05,
        );
        panel.rotation.y = Math.PI;
        (mesh?.parent ?? model).add(panel);

        setStatusText('');
        play(holder);
      },
      undefined,
      (err) => {
        console.error('[about-camera] model failed to load', err);
        if (!disposed) setStatusText('Unable to load 3D camera.');
      },
    );

    const tick = () => {
      if (disposed) return;
      const t = (performance.now() - startTime) / 1000;
      rig.position.y = Math.sin(t * 0.9) * 0.22;
      renderer.render(scene, cam);
      if (isSoftwareGl) {
        afterSoftwareDraw(renderer, tick, (id) => {
          swTimer = id;
        });
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      raf = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(swTimer);
      window.clearTimeout(photoTimer);
      tl?.kill();
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if ('map' in m && m.map) (m.map as THREE.Texture).dispose();
            m.dispose();
          });
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [cameraOpen]);

  return (
    <section
      className={`section ab--hobby${cameraOpen ? ' is-camera-open' : ''}`}
      id="ab-hobby"
      data-chapter
      data-label="Creative Lab"
      data-surface="paper"
    >
      <div className="shell">
        <div className="section__head ab__head">
          <div className="section__intro">
            <span className="eyebrow">
              <span className="ab__num">{chapterNum}</span>Creative Lab
            </span>
            <h2 className="t-display lines" data-reveal>
              <span>
                <span>Always experimenting.</span>
              </span>
              <span>
                <span className="soft">Across code &amp; 3D.</span>
              </span>
            </h2>
          </div>
        </div>

        <div className="hobbies focusPoint_container" data-hobby>
          {ABOUT_DATA.hobbies.map((h, i) => {
            const isPhoto = h.art === 'photo';
            return (
              <article
                key={h.art}
                className={`card hobby focusPoint_tile focus-${h.art}${isPhoto ? ' is-clickable' : ''}`}
                data-reveal
                style={{ '--d': i } as React.CSSProperties}
                role={isPhoto ? 'button' : undefined}
                tabIndex={isPhoto ? 0 : undefined}
                aria-expanded={isPhoto ? cameraOpen : undefined}
                onClick={isPhoto ? toggleCamera : undefined}
                onKeyDown={
                  isPhoto
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleCamera();
                        }
                      }
                    : undefined
                }
              >
                <span className="card__num">{String(i + 1).padStart(2, '0')}</span>
                <div className="hobby__art focus-art" aria-hidden="true">
                  {renderHobbyArt(h.art)}
                </div>
                <h3 className="t-title">{h.title}</h3>
                <p>{h.body}</p>
              </article>
            );
          })}
        </div>
      </div>

      <div className="camstage" data-camera-stage aria-hidden={!cameraOpen}>
        <div
          className="camstage__canvas"
          data-camera-canvas
          data-testid="camera-canvas-host"
          ref={canvasHostRef}
        />
        <div className="camstage__flash" data-camera-flash ref={flashRef} aria-hidden="true" />
        <p className="camstage__status" data-camera-status>
          {statusText}
        </p>
        <button
          className="camstage__close"
          type="button"
          data-camera-close
          aria-label="Close"
          onClick={closeCamera}
        >
          Close
        </button>
      </div>
    </section>
  );
};
