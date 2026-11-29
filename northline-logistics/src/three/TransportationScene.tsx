import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import c01HighwayImg from '../assets/images/walkthrough_c01_highway_1795882486929.jpg';
import c02EntranceImg from '../assets/images/facility_entrance_twilight_1795881847267.jpg';
import c03DockImg from '../assets/images/walkthrough_c03_loading_dock_1795882488269.jpg';
import c04WarehouseImg from '../assets/images/walkthrough_c04_warehouse_ops_1795882487015.jpg';
import c05ControlImg from '../assets/images/dispatch_control_office_1795632605577.jpg';
import c06AerialImg from '../assets/images/walkthrough_c06_aerial_campus_1795882489255.jpg';

interface WalkthroughWaypoint {
  id: string;
  src: string;
  start: number;
  end: number;
  scaleFrom: number;
  scaleTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
}

// Transition half-width placed strictly at half-step midpoints (0.15, 0.25, 0.35, 0.45, 0.75)
// so every section stop (0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0) lands 100% centered on its frame.
const BLEND_HALF_WINDOW = 0.028;

// Ordered 6-waypoint dark architectural walkthrough: C01 -> C06
const WALKTHROUGH_WAYPOINTS: WalkthroughWaypoint[] = [
  {
    id: 'C01', // 01 Hero exit & 02 About (0.1) — Highway: Follow the truck
    src: c01HighwayImg,
    start: 0.0,
    end: 0.15,
    scaleFrom: 1.03,
    scaleTo: 1.12,
    panXFrom: -0.012,
    panXTo: 0.014,
    panYFrom: 0.008,
    panYTo: -0.006,
  },
  {
    id: 'C02', // 03 Services (0.2) — Facility entrance: Approach building
    src: c02EntranceImg,
    start: 0.15,
    end: 0.25,
    scaleFrom: 1.03,
    scaleTo: 1.13,
    panXFrom: 0.014,
    panXTo: -0.016,
    panYFrom: 0.005,
    panYTo: -0.008,
  },
  {
    id: 'C03', // 04 Fleet (0.3) — Loading dock: Move into warehouse
    src: c03DockImg,
    start: 0.25,
    end: 0.35,
    scaleFrom: 1.03,
    scaleTo: 1.17,
    panXFrom: 0.0,
    panXTo: 0.0,
    panYFrom: 0.01,
    panYTo: -0.01,
  },
  {
    id: 'C04', // 05 Routes & Warehousing (0.4) — Warehouse interior: Reveal operations
    src: c04WarehouseImg,
    start: 0.35,
    end: 0.45,
    scaleFrom: 1.04,
    scaleTo: 1.15,
    panXFrom: -0.01,
    panXTo: 0.01,
    panYFrom: 0.01,
    panYTo: -0.01,
  },
  {
    id: 'C05', // 06 Tracking (0.5), 07 Live CRM (0.6), 08 Quote (0.7) — Office interior: Control centre
    src: c05ControlImg,
    start: 0.45,
    end: 0.75,
    scaleFrom: 1.03,
    scaleTo: 1.13,
    panXFrom: 0.022,
    panXTo: -0.02,
    panYFrom: 0.005,
    panYTo: -0.005,
  },
  {
    id: 'C06', // 09 Referrals (0.8), 10 Careers (0.9), 11 Contact & Footer (1.0) — Exterior aerial
    src: c06AerialImg,
    start: 0.75,
    end: 1.0,
    scaleFrom: 1.14,
    scaleTo: 1.02,
    panXFrom: -0.008,
    panXTo: 0.006,
    panYFrom: -0.014,
    panYTo: 0.008,
  },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-5));
  return t * t * (3 - 2 * t);
}

interface TransportationSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  targetPageProgress?: number | null;
}

export const TransportationScene: React.FC<TransportationSceneProps> = ({
  scrollProgressRef,
  targetPageProgress = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const targetPageProgressRef = useRef<number | null>(targetPageProgress);
  const effectiveProgressRef = useRef(
    clamp01(targetPageProgress !== null ? targetPageProgress : scrollProgressRef.current)
  );
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: WALKTHROUGH_WAYPOINTS.length }, () => null)
  );
  const dirtyRef = useRef(true);

  useEffect(() => {
    targetPageProgressRef.current = targetPageProgress;
    dirtyRef.current = true;
  }, [targetPageProgress]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      pointerTargetRef.current.x = nx;
      pointerTargetRef.current.y = ny;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  // Preload all 6 dark company walkthrough photographs immediately
  useEffect(() => {
    let cancelled = false;

    WALKTHROUGH_WAYPOINTS.forEach((wp, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!cancelled) {
          imagesRef.current[idx] = img;
          dirtyRef.current = true;
        }
      };
      img.src = wp.src;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // High-DPI canvas sizing & GSAP ticker walkthrough camera renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        dirtyRef.current = true;
      }
    };

    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    const drawWalkthroughShot = (
      img: HTMLImageElement,
      wp: WalkthroughWaypoint,
      localT: number,
      cw: number,
      ch: number,
      ptrX: number,
      ptrY: number,
      alpha: number
    ) => {
      const iw = img.naturalWidth || 1920;
      const ih = img.naturalHeight || 1080;
      const zoom = lerp(wp.scaleFrom, wp.scaleTo, localT);
      const baseScale = Math.max(cw / iw, ch / ih);
      const scale = baseScale * zoom;
      const drawW = iw * scale;
      const drawH = ih * scale;

      const camPanX = lerp(wp.panXFrom, wp.panXTo, localT) * cw;
      const camPanY = lerp(wp.panYFrom, wp.panYTo, localT) * ch;
      const maxSlackX = Math.max(0, (drawW - cw) * 0.45);
      const maxSlackY = Math.max(0, (drawH - ch) * 0.45);
      const clampedPanX = Math.max(-maxSlackX, Math.min(maxSlackX, camPanX + ptrX));
      const clampedPanY = Math.max(-maxSlackY, Math.min(maxSlackY, camPanY + ptrY));

      const x = (cw - drawW) * 0.5 + clampedPanX;
      const y = (ch - drawH) * 0.5 + clampedPanY;

      ctx.globalAlpha = alpha;
      ctx.filter = 'brightness(1.22) contrast(1.04) saturate(1.08)';
      ctx.drawImage(img, x, y, drawW, drawH);
      ctx.filter = 'none';
    };

    const renderTick = (_time: number, deltaMs: number) => {
      const dt = Math.min(Math.max(deltaMs, 1) / 1000, 0.05);
      const desired = clamp01(
        targetPageProgressRef.current !== null
          ? targetPageProgressRef.current
          : scrollProgressRef.current
      );

      // Lock tightly to ScrollTrigger scrub during homepage scroll; ease smoothly on page switches
      const progLambda = targetPageProgressRef.current !== null ? 6.0 : 18.0;
      const prevProg = effectiveProgressRef.current;
      const nextProg =
        prevProg + (desired - prevProg) * (1 - Math.exp(-progLambda * dt));
      effectiveProgressRef.current =
        Math.abs(desired - nextProg) < 0.0001 ? desired : nextProg;

      const ptrLambda = 5.5;
      const ptrEase = 1 - Math.exp(-ptrLambda * dt);
      const prevPx = pointerDampedRef.current.x;
      const prevPy = pointerDampedRef.current.y;
      pointerDampedRef.current.x += (pointerTargetRef.current.x - prevPx) * ptrEase;
      pointerDampedRef.current.y += (pointerTargetRef.current.y - prevPy) * ptrEase;

      const motionActive =
        Math.abs(desired - prevProg) > 0.0001 ||
        Math.abs(pointerTargetRef.current.x - prevPx) > 0.001 ||
        Math.abs(pointerTargetRef.current.y - prevPy) > 0.001;

      if (!dirtyRef.current && !motionActive) return;
      dirtyRef.current = false;

      const cw = canvas.width;
      const ch = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ptrX = -pointerDampedRef.current.x * 14 * dpr;
      const ptrY = pointerDampedRef.current.y * 9 * dpr;
      const p = effectiveProgressRef.current;

      // Determine active waypoint by midpoint range
      let activeIdx = WALKTHROUGH_WAYPOINTS.length - 1;
      for (let i = 0; i < WALKTHROUGH_WAYPOINTS.length; i++) {
        if (p <= WALKTHROUGH_WAYPOINTS[i].end || i === WALKTHROUGH_WAYPOINTS.length - 1) {
          activeIdx = i;
          break;
        }
      }

      const wpA = WALKTHROUGH_WAYPOINTS[activeIdx];
      const localA = clamp01((p - wpA.start) / Math.max(wpA.end - wpA.start, 1e-5));

      const imgs = imagesRef.current;
      const imgA =
        imgs[activeIdx] ??
        imgs.find((loadedImg): loadedImg is HTMLImageElement => loadedImg !== null) ??
        null;

      if (!imgA) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#0a1730';
        ctx.fillRect(0, 0, cw, ch);
        return;
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0a1730';
      ctx.fillRect(0, 0, cw, ch);

      drawWalkthroughShot(imgA, wpA, localA, cw, ch, ptrX, ptrY, 1);

      // Symmetric cross-dissolve centered around waypoint boundaries (0.15, 0.25, 0.35, 0.45, 0.75)
      if (activeIdx < WALKTHROUGH_WAYPOINTS.length - 1 && wpA.end - p < BLEND_HALF_WINDOW) {
        const nextIdx = activeIdx + 1;
        const imgB = imgs[nextIdx];
        if (imgB) {
          const wpB = WALKTHROUGH_WAYPOINTS[nextIdx];
          const dissolve = smoothstep(
            wpA.end - BLEND_HALF_WINDOW,
            wpA.end + BLEND_HALF_WINDOW,
            p
          );
          const localB = clamp01((p - wpB.start) / Math.max(wpB.end - wpB.start, 1e-5));
          drawWalkthroughShot(imgB, wpB, localB, cw, ch, ptrX, ptrY, dissolve);
        }
      } else if (activeIdx > 0 && p - wpA.start < BLEND_HALF_WINDOW) {
        const prevIdx = activeIdx - 1;
        const imgPrev = imgs[prevIdx];
        if (imgPrev) {
          const wpPrev = WALKTHROUGH_WAYPOINTS[prevIdx];
          const prevAlpha =
            1 -
            smoothstep(
              wpA.start - BLEND_HALF_WINDOW,
              wpA.start + BLEND_HALF_WINDOW,
              p
            );
          if (prevAlpha > 0.005) {
            const localPrev = clamp01(
              (p - wpPrev.start) / Math.max(wpPrev.end - wpPrev.start, 1e-5)
            );
            drawWalkthroughShot(imgPrev, wpPrev, localPrev, cw, ch, ptrX, ptrY, prevAlpha);
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    gsap.ticker.add(renderTick);

    return () => {
      gsap.ticker.remove(renderTick);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [scrollProgressRef]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none bg-[#0a1730]" aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,180,255,0.14),transparent_65%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#091730]/24 via-transparent to-[#091730]/32" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#091730]/14 via-transparent to-[#091730]/14" />
    </div>
  );
};
