import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { airpodsSpan, computeEqBandAlpha, computeEqLevel } from '../utils/aboutLogic';
import { afterSoftwareDraw, detectSoftwareGl } from '../utils/webgl';

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = '/assets/models/airpods-4.glb';
const DRACO_PATH = '/assets/draco/';
const AUDIO_SRC = '/assets/audio/bensound-moonlightdrive.mp3';

const BUDS_ROOT = 'NwGGgfiOhfXuluV';
const LID = [
  'tIkViEHUUFQAmea',
  'bTVaRraRjrgTKif',
  'OWQgrklvaGQVzql',
  'pYsNPIqDUEiOujl',
  'yEMgjLzqNkCKSLZ',
  'PmVlNPzgFCzzJWV',
];

const TUNE = {
  scrollLength: 2.8,
  scrollMin: 2000,
  scrollMax: 3000,
  sayAt: 0.62,
  beats: {
    turn: [0.08, 0.34] as const,
    lid: [0.3, 0.5] as const,
    out: [0.46, 0.66] as const,
    drop: [0.62, 0.78] as const,
    hero: [0.7, 0.94] as const,
    light: [0.86, 1.0] as const,
  },
  lidClosedDeg: 120,
  lidHingeZ: 0.15,
  lidHingeY: 0.15,
  stowDepth: -0.15,
  turnTurns: 0,
  turnEndDeg: 0,
  modelSize: 3.4,
  cameraZ: 9,
  budPartX: 0.004,
  heroScale: 1.85,
  heroSpinTurns: 0.8,
  heroSepFactor: 0.35,
  caseFallY: 0.09,
  caseTumble: 0.5,
  stowTiltZ: 0,
  stowTiltX: 0,
  heroTiltX: 0.5,
  heroTiltZ: 0.3,
  orbitSpeed: 1.0,
  orbitStrength: 1.0,
};

const LID_CLOSED = (TUNE.lidClosedDeg * Math.PI) / 180;

interface AirpodsParts {
  root: THREE.Group;
  holder: THREE.Group;
  caseGrp: THREE.Group;
  lidPivot: THREE.Group;
  budL: THREE.Group;
  budR: THREE.Group;
  stow: THREE.Vector3;
  homeL: THREE.Vector3;
  homeR: THREE.Vector3;
  heroSep: number;
  heroY: number;
  caseMats: THREE.Material[];
}

export const AirpodsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const eqCanvasRef = useRef<HTMLCanvasElement>(null);
  const airpodsCanvasRef = useRef<HTMLCanvasElement>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const [statusText, setStatusText] = useState<string | null>('Loading AirPods…');
  const [isScrubbed, setIsScrubbed] = useState(false);
  const [isSaid, setIsSaid] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sounding, setSounding] = useState(false);
  const playingRef = useRef(false);
  const soundingRef = useRef(false);

  // Soundtrack controller (sound-toggle.js)
  useEffect(() => {
    const onVisChange = () => {
      const a = audioRef.current;
      if (!playingRef.current || !a) return;
      if (document.hidden) a.pause();
      else a.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      if (fadeTimerRef.current !== null) window.clearInterval(fadeTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.remove();
        audioRef.current = null;
      }
    };
  }, []);

  const getAudio = () => {
    if (audioRef.current) return audioRef.current;
    const a = document.createElement('audio');
    a.src = AUDIO_SRC;
    a.loop = true;
    a.preload = 'none';
    a.volume = 0;

    a.addEventListener('playing', () => {
      soundingRef.current = true;
      setSounding(true);
      window.dispatchEvent(new CustomEvent('soundchange', { detail: { sounding: true } }));
    });
    a.addEventListener('pause', () => {
      soundingRef.current = false;
      setSounding(false);
      window.dispatchEvent(new CustomEvent('soundchange', { detail: { sounding: false } }));
    });
    document.body.appendChild(a);
    audioRef.current = a;
    return a;
  };

  const fadeTo = (target: number, done?: () => void) => {
    const a = getAudio();
    const from = a.volume;
    const start = performance.now();
    const FADE = 900;
    if (fadeTimerRef.current !== null) window.clearInterval(fadeTimerRef.current);
    fadeTimerRef.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / FADE);
      a.volume = from + (target - from) * t;
      if (t === 1) {
        if (fadeTimerRef.current !== null) window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        if (done) done();
      }
    }, 25);
  };

  const toggleSound = () => {
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      fadeTo(0, () => {
        if (audioRef.current && !playingRef.current) {
          audioRef.current.pause();
        }
      });
    } else {
      playingRef.current = true;
      setPlaying(true);
      const p = getAudio().play();
      if (p && p.catch) {
        p.catch(() => {
          playingRef.current = false;
          setPlaying(false);
        });
      }
      fadeTo(0.32);
    }
  };

  // Equalizer canvas ("secret" word)
  useEffect(() => {
    const word = wordRef.current;
    const canvas = eqCanvasRef.current;
    const host = bgRef.current;
    if (!word || !canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const UNLIT = 0.18;
    const BAR_W = 0.049;
    const BAR_GAP = 0.027;
    const SEG_H = 0.035;
    const SEG_GAP = 0.02;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const small = window.matchMedia('(max-width: 700px)');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = false;
    let clock = 1.3;
    let last = 0;
    let disposed = false;

    let ink = '#ffffff';
    let peak = '#0022ff';

    const readInk = () => {
      const cs = getComputedStyle(word);
      ink = cs.color || '#ffffff';
      peak = getComputedStyle(document.documentElement).getPropertyValue('--brand-accent').trim() || '#0022ff';
    };

    const measure = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const font = () => {
      const cs = getComputedStyle(word);
      return `${cs.fontWeight} ${parseFloat(cs.fontSize)}px ${cs.fontFamily}`;
    };

    const draw = (now: number) => {
      if (disposed || !w || !h) return;
      ctx.clearRect(0, 0, w, h);

      if (soundingRef.current && last) {
        clock += Math.min(0.05, (now - last) / 1000);
      }
      last = soundingRef.current ? now : 0;
      const t = clock;

      ctx.font = font();
      if ('letterSpacing' in ctx) {
        const ls = getComputedStyle(word).letterSpacing;
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          ls === 'normal' ? '0px' : ls;
      }
      ctx.textAlign = 'center';
      const m = ctx.measureText(word.textContent || 'secret');
      const asc = m.actualBoundingBoxAscent || 0;
      const desc = m.actualBoundingBoxDescent || 0;
      const boxH = asc + desc;
      if (boxH <= 0) return;

      const baseline = h / 2 + (asc - desc) / 2;
      const floorY = baseline + desc;
      const barW = boxH * BAR_W;
      const pitch = boxH * (BAR_W + BAR_GAP);
      const segPitch = boxH * (SEG_H + SEG_GAP);
      const segH = boxH * SEG_H;
      const rows = Math.max(1, Math.floor(boxH / segPitch));
      const n = Math.max(1, Math.round(w / pitch));
      const x0 = (w - (n * pitch - boxH * BAR_GAP)) / 2;

      const lit: number[] = [];
      for (let i = 0; i < n; i++) {
        lit.push(Math.round((still.matches ? 1 : computeEqLevel(i, t, n)) * rows));
      }

      for (let r = 0; r < rows; r++) {
        const f = rows === 1 ? 1 : r / (rows - 1);
        const alpha = computeEqBandAlpha(f);
        const y = floorY - (r + 1) * segPitch + (segPitch - segH);
        ctx.fillStyle = ink;
        ctx.globalAlpha = alpha * UNLIT;
        for (let i = 0; i < n; i++) {
          if (r >= lit[i]) ctx.fillRect(x0 + i * pitch, y, barW, segH);
        }
        ctx.globalAlpha = alpha;
        for (let i = 0; i < n; i++) {
          if (r < lit[i] - 1) ctx.fillRect(x0 + i * pitch, y, barW, segH);
        }
        ctx.fillStyle = peak;
        ctx.globalAlpha = 1;
        for (let i = 0; i < n; i++) {
          if (r === lit[i] - 1) ctx.fillRect(x0 + i * pitch, y, barW, segH);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = '#000';
      ctx.fillText(word.textContent || 'secret', w / 2, baseline);
      ctx.globalCompositeOperation = 'source-over';
    };

    const frame = (now: number) => {
      draw(now);
      if (!running || still.matches || !soundingRef.current) {
        raf = 0;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !w) return;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const applyEq = () => {
      const on = !small.matches;
      running = on && visible;
      host.classList.toggle('is-eq', on);
      canvas.hidden = !on;
      if (!on) {
        stop();
        return;
      }
      if (!measure()) return;
      if (running) start();
      else {
        stop();
        requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        running = visible && !small.matches;
        if (running) start();
        else stop();
      },
      { rootMargin: '20% 0px' },
    );
    io.observe(canvas);

    readInk();
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
      if (!disposed) applyEq();
    });

    const onResize = () => {
      if (measure()) requestAnimationFrame(draw);
    };
    const onSoundChange = (e: Event) => {
      const detail = (e as CustomEvent<{ sounding: boolean }>).detail;
      if (running && detail?.sounding) start();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('soundchange', onSoundChange);
    small.addEventListener('change', applyEq);
    still.addEventListener('change', applyEq);

    return () => {
      disposed = true;
      stop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('soundchange', onSoundChange);
      small.removeEventListener('change', applyEq);
      still.removeEventListener('change', applyEq);
    };
  }, []);

  // 3D AirPods scroll-driven scene
  useEffect(() => {
    const host = sectionRef.current;
    const canvas = airpodsCanvasRef.current;
    if (!host || !canvas) return;
    if (window.matchMedia('(max-width: 47.99rem)').matches) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: isSoftwareGl,
      canvas,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
    cam.position.set(0, 0, TUNE.cameraZ);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 1.15;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x202020, 0.8));

    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(3, 5, 6);
    scene.add(key);

    const orbitA = new THREE.PointLight(0xffffff, 0, 14, 2);
    const orbitB = new THREE.PointLight(0xbcd4ff, 0, 14, 2);
    scene.add(orbitA, orbitB);

    const rig = new THREE.Group();
    scene.add(rig);

    let parts: AirpodsParts | null = null;
    let progress = 0;
    let raf = 0;
    let swTimer = 0;
    let disposed = false;
    let visible = false;
    let scrollTrigger: ScrollTrigger | null = null;
    const startTime = performance.now();

    const _vL = new THREE.Vector3();
    const _vR = new THREE.Vector3();
    const _targetL = new THREE.Vector3();
    const _targetR = new THREE.Vector3();

    const resize = () => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / r.height;
      cam.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const split = (root: THREE.Object3D): AirpodsParts => {
      root.updateWorldMatrix(true, true);
      const budsRoot = root.getObjectByName(BUDS_ROOT);
      const isLid = (o: THREE.Object3D) =>
        LID.some((p) => o.name.startsWith(p) || (o.parent && o.parent.name.startsWith(p)));
      const meshes: THREE.Mesh[] = [];
      root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
      });

      const box = new THREE.Box3();
      const c = new THREE.Vector3();
      const buckets: { case: THREE.Mesh[]; lid: THREE.Mesh[]; L: THREE.Mesh[]; R: THREE.Mesh[] } = {
        case: [],
        lid: [],
        L: [],
        R: [],
      };
      meshes.forEach((o) => {
        if (budsRoot && budsRoot.getObjectById(o.id)) {
          box.setFromObject(o);
          box.getCenter(c);
          buckets[c.x < 0 ? 'L' : 'R'].push(o);
        } else {
          buckets[isLid(o) ? 'lid' : 'case'].push(o);
        }
      });

      buckets.case.concat(buckets.lid).forEach((o) => {
        o.material = Array.isArray(o.material)
          ? o.material.map((m) => m.clone())
          : o.material.clone();
      });

      const caseBox = new THREE.Box3();
      buckets.case.forEach((o) => caseBox.expandByObject(o));

      const holder = new THREE.Group();
      const caseGrp = new THREE.Group();
      const lidPivot = new THREE.Group();

      const lidBox = new THREE.Box3();
      buckets.lid.forEach((o) => lidBox.expandByObject(o));
      const edgeBand = (lidBox.max.y - lidBox.min.y) * 0.2;
      let hingeZ = -Infinity;
      const lidV = new THREE.Vector3();
      buckets.lid.forEach((o) => {
        const pos = o.geometry.getAttribute('position');
        o.updateWorldMatrix(true, false);
        for (let i = 0; i < pos.count; i++) {
          lidV.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (lidV.y <= lidBox.min.y + edgeBand && lidV.z > hingeZ) hingeZ = lidV.z;
        }
      });
      if (!isFinite(hingeZ)) hingeZ = caseBox.min.z;

      lidPivot.position.set(
        0,
        lidBox.min.y + (caseBox.max.y - caseBox.min.y) * TUNE.lidHingeY,
        hingeZ + (caseBox.max.z - caseBox.min.z) * TUNE.lidHingeZ,
      );

      const budL = new THREE.Group();
      const budR = new THREE.Group();
      const lBox = new THREE.Box3();
      buckets.L.forEach((o) => lBox.expandByObject(o));
      const rBox = new THREE.Box3();
      buckets.R.forEach((o) => rBox.expandByObject(o));
      const homeL = lBox.getCenter(new THREE.Vector3());
      const homeR = rBox.getCenter(new THREE.Vector3());

      const midZ = (caseBox.min.z + caseBox.max.z) / 2;
      let rimY = -Infinity;
      const v = new THREE.Vector3();
      buckets.case.forEach((o) => {
        const pos = o.geometry.getAttribute('position');
        o.updateWorldMatrix(true, false);
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (v.z > midZ && v.y > rimY) rimY = v.y;
        }
      });
      if (!isFinite(rimY)) rimY = caseBox.max.y;

      const budsAll = lBox.clone().union(rBox);
      const caseCtr = caseBox.getCenter(new THREE.Vector3());
      const caseH = caseBox.max.y - caseBox.min.y;
      const stow = new THREE.Vector3(
        0,
        rimY - budsAll.max.y - caseH * TUNE.stowDepth,
        caseCtr.z - budsAll.getCenter(new THREE.Vector3()).z,
      );

      budL.position.copy(homeL);
      budR.position.copy(homeR);
      holder.add(caseGrp, budL, budR);
      caseGrp.add(lidPivot);
      root.add(holder);

      buckets.case.forEach((o) => caseGrp.attach(o));
      buckets.lid.forEach((o) => lidPivot.attach(o));
      buckets.L.forEach((o) => budL.attach(o));
      buckets.R.forEach((o) => budR.attach(o));

      const all = new THREE.Box3().setFromObject(root);
      const size = all.getSize(new THREE.Vector3());
      const ctr = all.getCenter(new THREE.Vector3());
      holder.position.sub(ctr);

      const outer = new THREE.Group();
      outer.add(holder);
      outer.scale.setScalar(TUNE.modelSize / Math.max(size.x, size.y, size.z));

      return {
        root: outer,
        holder,
        caseGrp,
        lidPivot,
        budL,
        budR,
        stow,
        homeL,
        homeR,
        heroSep: size.x * TUNE.heroSepFactor,
        heroY: ctr.y,
        caseMats: buckets.case
          .concat(buckets.lid)
          .flatMap((o) => (Array.isArray(o.material) ? o.material : [o.material])),
      };
    };

    const apply = () => {
      if (!parts) return;
      const p = progress;

      const turn = airpodsSpan(p, TUNE.beats.turn[0], TUNE.beats.turn[1]);
      parts.holder.rotation.y =
        turn * (Math.PI * 2 * TUNE.turnTurns + (TUNE.turnEndDeg * Math.PI) / 180);

      parts.lidPivot.rotation.x =
        LID_CLOSED * (1 - airpodsSpan(p, TUNE.beats.lid[0], TUNE.beats.lid[1]));

      const out = airpodsSpan(p, TUNE.beats.out[0], TUNE.beats.out[1]);
      const stowed = 1 - out;
      _vL.copy(parts.homeL).addScaledVector(parts.stow, stowed);
      _vR.copy(parts.homeR).addScaledVector(parts.stow, stowed);
      _vL.x -= out * TUNE.budPartX;
      _vR.x += out * TUNE.budPartX;

      const gone = airpodsSpan(p, TUNE.beats.drop[0], TUNE.beats.drop[1]);
      parts.caseGrp.position.y = -gone * TUNE.caseFallY;
      parts.caseGrp.rotation.z = gone * TUNE.caseTumble;
      const fading = gone > 0.001;
      parts.caseMats.forEach((m) => {
        m.opacity = 1 - gone;
        if (m.transparent !== fading) {
          m.transparent = fading;
          m.needsUpdate = true;
        }
      });
      parts.caseGrp.visible = gone < 0.999;

      const hero = airpodsSpan(p, TUNE.beats.hero[0], TUNE.beats.hero[1]);
      const s = 1 + hero * (TUNE.heroScale - 1);
      parts.budL.scale.setScalar(s);
      parts.budR.scale.setScalar(s);

      const spin = hero * Math.PI * 2 * TUNE.heroSpinTurns;
      parts.budL.rotation.set(
        hero * TUNE.heroTiltX + stowed * TUNE.stowTiltX,
        spin,
        hero * TUNE.heroTiltZ + stowed * TUNE.stowTiltZ,
      );
      parts.budR.rotation.set(
        hero * TUNE.heroTiltX + stowed * TUNE.stowTiltX,
        spin,
        -hero * TUNE.heroTiltZ - stowed * TUNE.stowTiltZ,
      );

      _targetL.set(-parts.heroSep, parts.heroY, 0);
      _targetR.set(parts.heroSep, parts.heroY, 0);
      parts.budL.position.lerpVectors(_vL, _targetL, hero);
      parts.budR.position.lerpVectors(_vR, _targetR, hero);
    };

    const hook = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        progress = 1;
        apply();
        setIsSaid(true);
        return;
      }
      setIsScrubbed(true);
      const length = () =>
        Math.round(
          Math.min(TUNE.scrollMax, Math.max(TUNE.scrollMin, window.innerHeight * TUNE.scrollLength)),
        );
      scrollTrigger = ScrollTrigger.create({
        trigger: host,
        start: 'top top',
        end: () => '+=' + length(),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress = self.progress;
          apply();
          setIsSaid(progress >= TUNE.sayAt);
        },
      });
    };

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_PATH);
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        parts = split(gltf.scene);
        rig.add(parts.root);
        setStatusText(null);
        apply();
        hook();
        ScrollTrigger.refresh();
        if (visible) startLoop();
        else renderer.render(scene, cam);
      },
      undefined,
      (err) => {
        console.error('[airpods] model failed to load', err);
        if (!disposed) setStatusText('Unable to load 3D AirPods.');
      },
    );

    const tick = () => {
      if (disposed || !visible) return;
      const t = (performance.now() - startTime) / 1000;
      const [lo, hi] = TUNE.beats.light;
      const lit = Math.max(0, Math.min(1, (progress - lo) / (hi - lo)));
      const w = t * TUNE.orbitSpeed;
      orbitA.intensity = lit * 26 * TUNE.orbitStrength;
      orbitB.intensity = lit * 20 * TUNE.orbitStrength;
      orbitA.position.set(Math.cos(w * 1.1) * 4, Math.sin(w * 0.7) * 2.2, Math.sin(w * 1.1) * 4);
      orbitB.position.set(
        Math.cos(-w * 0.8 + 2) * 4.4,
        Math.sin(-w * 1.3) * 2,
        Math.sin(-w * 0.8 + 2) * 4.4,
      );
      if (parts) parts.root.position.y = Math.sin(t * 0.8) * 0.05;
      renderer.render(scene, cam);

      if (isSoftwareGl) {
        afterSoftwareDraw(renderer, tick, (id) => {
          swTimer = id;
        });
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (!swTimer) tick();
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      window.clearTimeout(swTimer);
      swTimer = 0;
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startLoop();
        else stopLoop();
      },
      { rootMargin: '200px 0px', threshold: 0 },
    );
    io.observe(host);

    return () => {
      disposed = true;
      stopLoop();
      io.disconnect();
      scrollTrigger?.kill();
      window.removeEventListener('resize', resize);
      dracoLoader.dispose();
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
    };
  }, []);

  return (
    <section
      className={`apods${isScrubbed ? ' is-scrubbed' : ''}${isSaid ? ' is-said' : ''}`}
      id="ab-airpods"
      ref={sectionRef}
      data-airpods
      data-chapter
      data-label="One more thing"
      data-surface="void"
    >
      <div className="grain" aria-hidden="true" />
      <div className="apods__bg" ref={bgRef}>
        <h2 className="apods__heading">
          <span className="apods__small">my</span>
          <span className="apods__word">
            <span className="apods__bgtext" data-eq ref={wordRef}>
              secret
            </span>
            <canvas className="apods__eq" data-eq-canvas ref={eqCanvasRef} aria-hidden="true" hidden />
          </span>
          <span className="apods__small apods__small--end">weapon</span>
        </h2>
      </div>

      <canvas
        className="apods__canvas"
        data-airpods-canvas
        data-testid="airpods-canvas"
        ref={airpodsCanvasRef}
        aria-hidden="true"
      />

      <div className="apods__say">
        <p className="apods__line">
          This site has a soundtrack. <span className="soft">Put it on and the word plays along.</span>
        </p>
        <button
          className={`btn btn--compact apods__play${sounding ? ' is-sounding' : ''}`}
          data-variant="secondary"
          type="button"
          data-sound-toggle
          aria-pressed={playing}
          aria-label={playing ? 'Pause ambient music' : 'Play ambient music'}
          onClick={toggleSound}
        >
          <span className="btn__copy">
            <span className="btn__label">
              <span className="apods__off">Play the music</span>
              <span className="apods__on">Pause the music</span>
            </span>
          </span>
          <span className="btn__reveal" aria-hidden="true">
            <span className="btn__copy">
              <span className="btn__label">
                <span className="apods__off">Play the music</span>
                <span className="apods__on">Pause the music</span>
              </span>
            </span>
          </span>
          <span className="btn__arrow" aria-hidden="true">
            <span className="sound-bars">
              <i />
              <i />
              <i />
              <i />
            </span>
          </span>
        </button>
      </div>

      {statusText !== null ? (
        <p className="apods__status" data-airpods-status>
          {statusText}
        </p>
      ) : null}
    </section>
  );
};
