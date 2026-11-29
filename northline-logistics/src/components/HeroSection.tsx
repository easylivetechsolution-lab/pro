import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { HEADER_VIDEO_URL } from '../data/freightData';
import {
  FleetShieldPictureIcon,
  OnTimeClockPictureIcon,
  RegionsLocationPictureIcon,
  TruckSpeedPictureIcon,
} from './FreightMotionIcons';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
  onQuickTrack: (trackingId: string) => void;
}

const HERO_PICTURE_HIGHLIGHTS = [
  {
    id: 'deliveries',
    value: '142,000+',
    label: 'Deliveries Completed',
    sublabel: 'Annual FTL & LTL linehauls',
    Icon: TruckSpeedPictureIcon,
    targetPage: 'services',
  },
  {
    id: 'ontime',
    value: '99.4%',
    label: 'On-Time Delivery',
    sublabel: 'Verified GPS & ELD custody',
    Icon: OnTimeClockPictureIcon,
    targetPage: 'tracking',
  },
  {
    id: 'regions',
    value: '48 States · 7 Hubs',
    label: 'States & Regions',
    sublabel: 'US & cross-border corridors',
    Icon: RegionsLocationPictureIcon,
    targetPage: 'routes',
  },
  {
    id: 'fleet',
    value: '420 Units · 0.32 DOT',
    label: 'Active Fleet & Safety',
    sublabel: 'Asset-owned Class 8 fleet',
    Icon: FleetShieldPictureIcon,
    targetPage: 'fleet',
  },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onQuickTrack,
}) => {
  const [quickId, setQuickId] = useState('NL-84920-TX');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    void vid.play().catch(() => {
      // Autoplay fallback handled silently
    });
  }, []);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickId.trim().toUpperCase() || 'NL-84920-TX';
    onQuickTrack(cleaned);
  };

  return (
    <section
      id="home"
      className="relative w-screen h-screen shrink-0 flex flex-col justify-center pt-20 pb-6 px-4 sm:px-6 lg:px-10 overflow-y-auto no-scrollbar"
    >
      {/* Full-Bleed Landscape Header Video (Opaque luminous navy base prevents truck image flash before video starts) */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[#081328]">
        <video
          ref={videoRef}
          src={HEADER_VIDEO_URL}
          preload="auto"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover object-center opacity-100 brightness-135 contrast-105 saturate-112"
        />
        <div className="absolute inset-y-0 left-0 w-full lg:w-[56%] bg-gradient-to-r from-[#091730]/46 via-[#091730]/16 to-transparent" />
        <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-[#091730]/32 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#091730]/44 via-[#091730]/12 to-transparent" />
      </div>

      {/* Main Landscape Hero Copy */}
      <div className="relative z-10 max-w-7xl mx-auto w-full py-2 flex flex-col justify-center gap-6">
        <div className="max-w-3xl">
          <div className="hero-enter-1 flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-400 mb-3 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
            <span>Northline Logistics Headquarters</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>FMCSA Authorized Asset Carrier</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>48-State Freight Network</span>
          </div>

          <h1 className="hero-enter-1 font-display text-4xl sm:text-5xl lg:text-[4.15rem] font-bold tracking-tight text-white leading-[1.02] [text-wrap:balance] mb-4 drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]">
            Precision Freight &amp; Heavy Trucking Across North America
          </h1>

          <p className="hero-enter-2 text-sm sm:text-lg text-slate-100 leading-relaxed max-w-2xl mb-6 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            Dedicated full-truckload linehauls, cold-chain reefers, and specialized heavy haul
            dispatched across 7 regional hubs.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="hero-enter-2 flex flex-wrap items-center gap-3.5 mb-6">
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-all cursor-pointer whitespace-nowrap shadow-[0_6px_22px_rgba(0,71,255,0.45)] border border-cyan-400/35"
            >
              <span>Request a Quote</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0d1f42]/58 hover:bg-[#142c5c]/80 border border-sky-200/30 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
            >
              <span>Explore Our Services</span>
            </button>
          </div>

          {/* Open Quick Shipment Tracking Strip */}
          <form onSubmit={handleTrackSubmit} className="hero-enter-3 max-w-xl pt-4 border-t border-sky-200/25">
            <label
              htmlFor="hero-track-input"
              className="block text-xs font-medium text-sky-100/90 mb-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]"
            >
              Quick Shipment Tracking (Try NL-84920-TX, NL-31044-IL, or NL-90218-WA)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="hero-track-input"
                  type="text"
                  value={quickId}
                  onChange={(e) => setQuickId(e.target.value)}
                  placeholder="Enter BOL or Tracking ID (e.g. NL-84920-TX)"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#0b1b38]/68 border border-sky-200/28 text-sm font-mono-tabular text-white placeholder:text-slate-300 focus:outline-none focus:border-cyan-400 backdrop-blur-sm"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-lg bg-sky-200/20 hover:bg-[#0047FF]/85 border border-sky-200/30 hover:border-cyan-400/60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Track Load
              </button>
            </div>
          </form>
        </div>

        {/* Under Section 1: Containerless Animated Picture-Icon Performance Strip */}
        <div className="hero-enter-4 mt-6 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl">
          {HERO_PICTURE_HIGHLIGHTS.map(({ id, value, label, sublabel, Icon, targetPage }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(targetPage)}
              className="group text-left py-1 transition-transform duration-300 hover:-translate-y-1 flex items-center gap-3.5 cursor-pointer"
            >
              <div className="shrink-0 transition-transform duration-300 group-hover:scale-110 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
                <Icon className="w-12 h-12" />
              </div>
              <div className="min-w-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)]">
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-white leading-tight truncate">
                  {value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-cyan-400 group-hover:text-cyan-300 transition-colors truncate mt-0.5">
                  {label}
                </div>
                <div className="text-[11px] text-sky-100/80 truncate">{sublabel}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
