import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export type RevealVariant =
  | 'horizon-rise'
  | 'diagonal-wipe'
  | 'yard-perspective'
  | 'iris-aperture'
  | 'telemetry-lock'
  | 'dual-shear'
  | 'weighbridge-pitch'
  | 'canopy-flare'
  | 'curtain-part'
  | 'footer-anchor';

interface LiveSlideFrameProps {
  children: React.ReactNode;
  chapterIndex: number;
  activeChapterIndex: number;
  scrollProgress: number;
  progressCenter: number;
  variant: RevealVariant;
  className?: string;
}

/**
 * Animates each horizontal section's content with a distinct visual arrival
 * synced to scrollProgress as the horizontal track glides across the dark walkthrough canvas.
 */
export const LiveSlideFrame: React.FC<LiveSlideFrameProps> = ({
  children,
  chapterIndex,
  activeChapterIndex,
  scrollProgress,
  progressCenter,
  variant,
  className = '',
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const delta = scrollProgress - progressCenter; // < 0 entering, 0 focused, > 0 exiting
  const absDelta = Math.abs(delta);
  const proximity = Math.max(0, 1 - absDelta / 0.092);
  const eased = proximity * proximity * (3 - 2 * proximity);
  const inv = 1 - eased;
  const isEntering = delta < 0;
  const sign = isEntering ? 1 : -1;
  const isActive = chapterIndex === activeChapterIndex;

  let transform = 'translate3d(0, 0, 0)';
  let clipPath: string | undefined;
  let opacity = eased;

  switch (variant) {
    case 'horizon-rise': {
      // 02 About: rises cleanly from below the floor as panel slides in
      const ty = inv * 64;
      const sc = 0.96 + eased * 0.04;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      break;
    }
    case 'diagonal-wipe': {
      // 03 Services: angular diagonal shutter sweep expanding smoothly
      if (isEntering) {
        const edge = Math.round(eased * 145);
        clipPath = `polygon(0% 0%, ${Math.min(edge + 22, 100)}% 0%, ${Math.min(edge, 100)}% 100%, 0% 100%)`;
      } else {
        const cut = Math.round(inv * 35);
        clipPath = `polygon(${cut}% 0%, 100% 0%, 100% 100%, ${Math.max(cut - 15, 0)}% 100%)`;
      }
      const ty = inv * 24;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      break;
    }
    case 'yard-perspective': {
      // 04 Fleet: 3D loading-bay perspective hinge
      const rotY = sign * inv * 18;
      const rotX = (isEntering ? 6 : -4) * inv;
      const sc = 0.9 + eased * 0.1;
      transform = `perspective(1250px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      break;
    }
    case 'iris-aperture': {
      // 05 Routes: concentric circular camera iris bloom
      const radius = 18 + eased * 95;
      clipPath = `circle(${radius.toFixed(1)}% at 50% 50%)`;
      const sc = 0.88 + eased * 0.12;
      transform = `scale(${sc.toFixed(4)})`;
      break;
    }
    case 'telemetry-lock': {
      // 06 Tracking: vertical aperture horizon slit unfolding from center
      const yInset = inv * 42;
      clipPath = `inset(${yInset.toFixed(1)}% 0% ${yInset.toFixed(1)}% 0%)`;
      const ty = -inv * 24;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      break;
    }
    case 'dual-shear': {
      // 07 Live CRM: counter-angled architectural shear morphing upright
      const sk = sign * inv * 5.2;
      const ty = inv * 38;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0) skewX(${sk.toFixed(2)}deg)`;
      break;
    }
    case 'weighbridge-pitch': {
      // 08 Quote & Accounts: overhead 3D mezzanine pitch drop
      const rotX = inv * 16;
      const ty = -inv * 42;
      const sc = 0.94 + eased * 0.06;
      transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      break;
    }
    case 'canopy-flare': {
      // 09 Referrals: depth zoom arrival
      const sc = 0.86 + eased * 0.14;
      const ty = inv * 28;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      break;
    }
    case 'curtain-part': {
      // 10 Careers & Drivers Crew: soft symmetrical expansion and lift without sharp edge lines
      const ty = inv * 34;
      const sc = 0.92 + eased * 0.08;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      break;
    }
    case 'footer-anchor': {
      // 11 Footer: grounded rising anchor settle
      const ty = inv * 52;
      const sc = 0.94 + eased * 0.06;
      transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      opacity = 0.12 + eased * 0.88;
      break;
    }
  }

  return (
    <div
      ref={frameRef}
      style={{
        transform,
        clipPath,
        opacity: Number(opacity.toFixed(3)),
      }}
      className={`ff-section-rails relative will-change-[transform,opacity,clip-path] ${
        isActive ? 'is-live-active' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface DedicatedPageShellProps {
  pageKey: string;
  children: React.ReactNode;
}

/**
 * Wraps each Dedicated Full Page with a live sideways arrival choreography
 * and the page arrival animation.
 */
export const DedicatedPageShell: React.FC<DedicatedPageShellProps> = ({
  pageKey,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    const line = hairlineRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, x: 48 },
        { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
      );
      if (line) {
        gsap.fromTo(
          line,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.65, ease: 'power2.out' }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [pageKey]);

  return (
    <div
      className={`dedicated-page-shell relative z-10 min-h-screen w-full pt-20 pb-16 px-4 sm:px-6 lg:px-10 ${
        pageKey === 'contact' ? 'bg-[#020817]/68' : 'bg-[#020817]/48'
      }`}
    >
      <div ref={containerRef} className="max-w-7xl mx-auto w-full space-y-5">
        <div
          ref={hairlineRef}
          className="h-[1.5px] bg-gradient-to-r from-[#00D4FF] via-[#0047FF]/80 to-transparent pointer-events-none"
        />

        {children}
      </div>
    </div>
  );
};
