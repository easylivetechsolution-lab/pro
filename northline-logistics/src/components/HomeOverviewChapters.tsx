import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Compass,
  Mail,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react';
import {
  COMPANY_STATS,
  CrmRecord,
  DRIVER_POSITIONS,
  FLEET_VEHICLES,
  FREIGHT_SERVICES,
  HOME_CHAPTERS,
  INDUSTRIES_SERVED,
  PageId,
  RECURRING_LANES,
  ReferralEntry,
  ROUTE_HUBS,
  SAMPLE_SHIPMENTS,
  TESTIMONIALS,
} from '../data/freightData';
import type { AiOpsStateSnapshot } from '../data/aiOpsTypes';
import { LiveSlideFrame } from './LiveSectionFrame';
import { NorthlineLogo } from './NorthlineLogo';
import {
  FluidTeamCarousel,
  GooeyLiquidRadios,
} from './FreeFrontendWidgets';

interface HomeOverviewChaptersProps {
  scrollProgress: number;
  activeChapterIndex: number;
  crmRecords: CrmRecord[];
  referrals: ReferralEntry[];
  opsState: AiOpsStateSnapshot;
  onOpenPage: (page: PageId) => void;
  onQuickTrack: (trackingId: string) => void;
  onOpenAiAssistant: (prompt?: string) => void;
}

type LegalModalKey = 'privacy' | 'terms' | 'dot' | null;

export const HomeOverviewChapters: React.FC<HomeOverviewChaptersProps> = ({
  scrollProgress,
  activeChapterIndex,
  crmRecords,
  referrals,
  opsState,
  onOpenPage,
  onQuickTrack,
  onOpenAiAssistant,
}) => {
  const [previewServiceIdx, setPreviewServiceIdx] = useState(0);
  const [isServicePaused, setIsServicePaused] = useState(false);
  const [previewFleetIdx, setPreviewFleetIdx] = useState(0);
  const [miniTrackId, setMiniTrackId] = useState('NL-84920-TX');
  const [legalDoc, setLegalDoc] = useState<LegalModalKey>(null);

  useEffect(() => {
    if (isServicePaused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setPreviewServiceIdx((prev) => (prev + 1) % FREIGHT_SERVICES.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [isServicePaused]);

  const activeService = FREIGHT_SERVICES[previewServiceIdx] ?? FREIGHT_SERVICES[0];
  const activeVehicle = FLEET_VEHICLES[previewFleetIdx] ?? FLEET_VEHICLES[0];
  const sampleLoad = SAMPLE_SHIPMENTS['NL-84920-TX'];
  const pipelineTotal = crmRecords.reduce((sum, r) => sum + r.estimatedValue, 0);

  return (
    <>
      {/* 02. ABOUT (Optical Viewfinder Corner-Bracket Frame over C01 Highway) */}
      <section
        id={HOME_CHAPTERS[1].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={1}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[1].progressCenter}
            variant="horizon-rise"
            className="ff-frame-reticle max-w-4xl p-6 sm:p-9 space-y-6"
          >
            <div className="space-y-2.5">
              <p className="text-xs sm:text-sm font-bold text-cyan-400">
                About Northline Logistics · Highway Fleet Operations
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold text-white tracking-tight leading-[1.02] [text-wrap:balance] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                28 Years of Asset-Based Trucking &amp; Disciplined Safety
              </h2>
              <p className="text-sm sm:text-lg font-medium text-slate-100 leading-relaxed max-w-2xl pt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                Headquartered in Dallas-Fort Worth since 1998, we operate 420 company-owned Class 8
                power units and 1.8M sq ft of cross-dock hubs across 5 core industrial verticals.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-2">
              {COMPANY_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`ff-stagger-item ff-stagger-d${idx + 1} space-y-1`}
                >
                  <div className="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-cyan-400 leading-none whitespace-nowrap">
                    {stat.value}
                  </div>
                  <div className="font-sans text-xs sm:text-sm font-medium text-slate-200">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-slate-200">
              {INDUSTRIES_SERVED.slice(0, 3).map((ind, i) => (
                <React.Fragment key={ind.name}>
                  {i > 0 && (
                    <span className="text-cyan-400" aria-hidden="true">
                      /
                    </span>
                  )}
                  <span>
                    {ind.name}{' '}
                    <span className="font-mono-tabular text-cyan-400">({ind.share})</span>
                  </span>
                </React.Fragment>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onOpenPage('about')}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Full About Page</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 03. SERVICES (Top-Lit Smoked Glass Panel + Gooey Liquid Radio Selector over C02 Facility Entrance) */}
      <section
        id={HOME_CHAPTERS[2].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={2}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[2].progressCenter}
            variant="diagonal-wipe"
            className="ff-glass-panel p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div
              className="lg:col-span-5 space-y-4"
              onMouseEnter={() => setIsServicePaused(true)}
              onMouseLeave={() => setIsServicePaused(false)}
            >
              <div>
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                  Transportation Services · Facility Arrival
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  Six Core Freight Modes
                </h2>
              </div>

              <GooeyLiquidRadios
                options={FREIGHT_SERVICES.map((svc) => ({
                  id: svc.id,
                  code: svc.code,
                  label: svc.title,
                }))}
                selectedIndex={previewServiceIdx}
                onSelect={setPreviewServiceIdx}
              />
            </div>

            <div key={activeService.id} className="lg:col-span-7 space-y-5 nl-panel-pop">
              <div className="text-xs sm:text-sm font-mono-tabular font-bold text-cyan-400">
                Mode {activeService.code} / {activeService.capacityRange}
              </div>

              <h3 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance]">
                {activeService.title}
              </h3>

              <p className="text-sm sm:text-lg font-medium text-slate-100 leading-relaxed max-w-2xl">
                {activeService.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div>
                  <span className="text-xs font-semibold text-slate-400 block mb-0.5">
                    Primary Equipment
                  </span>
                  <span className="text-sm sm:text-base font-bold text-white">
                    {activeService.equipment}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block mb-0.5">
                    Dispatch Standard
                  </span>
                  <span className="text-sm sm:text-base font-bold text-white">
                    {activeService.transitStandard}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPage('services')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open Full Services Page</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 04. FLEET (Spotlight Equipment Deck over C03 Loading Dock) */}
      <section
        id={HOME_CHAPTERS[3].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={3}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[3].progressCenter}
            variant="yard-perspective"
            className="w-full px-5 sm:px-7 py-2 space-y-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                  Our Fleet &amp; Vehicles · Active Loading Dock Bays
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  Late-Model Tractors &amp; Heavy-Haul Trailers
                </h2>
              </div>
              <div className="font-mono-tabular text-base sm:text-lg text-cyan-400 font-bold">
                {activeVehicle.availableUnits} / {activeVehicle.totalUnits} Ready
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {FLEET_VEHICLES.map((v, idx) => {
                const active = previewFleetIdx === idx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setPreviewFleetIdx(idx)}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0047FF] text-white font-bold'
                        : 'bg-[#080d16]/75 backdrop-blur-[5px] text-slate-200 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {v.category}
                  </button>
                );
              })}
            </div>

            <div
              key={activeVehicle.id}
              className="ff-spotlight-card nl-panel-pop p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8"
            >
              <div className="md:col-span-6 space-y-2.5">
                <div className="text-xs font-semibold text-cyan-400">
                  {activeVehicle.category}
                </div>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  {activeVehicle.model}
                </h3>
                <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed max-w-xl">
                  {activeVehicle.description}
                </p>
              </div>

              <div className="md:col-span-3 space-y-4">
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">Max Payload</span>
                  <strong className="font-mono-tabular text-xl sm:text-2xl font-bold text-cyan-400">
                    {activeVehicle.payloadCapacity}
                  </strong>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">Powertrain</span>
                  <strong className="text-sm sm:text-base font-semibold text-white">
                    {activeVehicle.enginePower}
                  </strong>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-5">
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">
                    Interior Dimensions
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {activeVehicle.dimensions}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenPage('fleet')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap self-start"
                >
                  <span>Open Full Fleet Page</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 05. ROUTES & HUBS (Four Edge-Lit Vertical Pillar Modules over C04 Warehouse Interior) */}
      <section
        id={HOME_CHAPTERS[4].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={4}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[4].progressCenter}
            variant="iris-aperture"
            className="w-full px-5 sm:px-7 py-2 space-y-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                  Routes &amp; Service Coverage · High-Bay Cross-Dock Operations
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  48-State Interstate Corridors &amp; 7 Regional Terminals
                </h2>
              </div>
              <span className="font-mono-tabular text-xs sm:text-sm font-bold text-cyan-400 whitespace-nowrap">
                471 Daily Scheduled Departures
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {ROUTE_HUBS.slice(0, 4).map((hub, idx) => (
                <div
                  key={hub.id}
                  className={`ff-pillar-card ff-station ff-stagger-item ff-stagger-d${idx + 1} p-5 sm:p-6 space-y-2.5`}
                >
                  <div className="ff-stroke-num font-display text-3xl sm:text-4xl font-bold leading-none">
                    0{idx + 1}
                  </div>
                  <div className="text-xs font-bold text-cyan-400">{hub.region} Region</div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {hub.city}, {hub.state}
                  </h3>
                  <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-slate-200">
                    {hub.dockBays} Dock Bays · {hub.dailyDepartures}/day
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300">{hub.transitToMajor}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>West, Midwest, South &amp; Northeast interstate freight corridors.</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenAiAssistant('I want to transport goods from Texas to California')
                  }
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#0047FF]/22 hover:bg-[#0047FF]/38 border border-cyan-400/45 text-cyan-300 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Bot className="w-4 h-4 shrink-0" />
                  <span>AI Quote TX → CA</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('routes')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-4 h-4" />
                  <span>Open Interactive Coverage Map</span>
                </button>
              </div>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 06. TRACKING (Smoked Glass Command Console over C05 Control Centre) */}
      <section
        id={HOME_CHAPTERS[5].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={5}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[5].progressCenter}
            variant="telemetry-lock"
            className="ff-glass-panel max-w-4xl p-6 sm:p-9 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                  Shipment Tracking · Dispatch Control Centre
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  Real-Time Satellite Telemetry &amp; BOL Custody
                </h2>
              </div>
              <span className="font-mono-tabular text-base sm:text-lg font-bold text-cyan-400">
                {sampleLoad.progressPct}% Complete
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onQuickTrack(miniTrackId.trim().toUpperCase() || 'NL-84920-TX');
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-cyan-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={miniTrackId}
                  onChange={(e) => setMiniTrackId(e.target.value)}
                  aria-label="Enter tracking or BOL number"
                  placeholder="Enter Tracking ID (NL-84920-TX, NL-31044-IL, NL-90218-WA)"
                  className="w-full h-12 pl-11 pr-4 rounded-lg bg-[#0b111a]/45 backdrop-blur-[5px] font-mono-tabular text-sm sm:text-base font-semibold text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="h-12 px-6 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Load Now
              </button>
            </form>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-mono-tabular font-bold text-white">
                  {sampleLoad.trackingId} · {sampleLoad.origin} → {sampleLoad.destination}
                </span>
                <span className="font-semibold text-cyan-400">{sampleLoad.eta}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#0047FF] to-cyan-400 relative overflow-hidden rounded-full"
                  style={{ width: `${sampleLoad.progressPct}%` }}
                >
                  <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent nl-progress-shimmer" />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                {sampleLoad.checkpoints.map((cp, idx) => (
                  <div
                    key={cp.location}
                    className={`ff-stagger-item ff-stagger-d${idx + 1} ${
                      cp.completed ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    <div className="font-mono-tabular text-xs font-bold text-cyan-400">
                      {cp.timestamp}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold mt-0.5">{cp.location}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onOpenPage('tracking')}
                className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                <span>Open Full Shipment Tracking &amp; Alerts Page</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 07. LIVE CRM (Split Spotlight + Smoked Glass Pipeline Deck over C05 Control Centre) */}
      <section
        id={HOME_CHAPTERS[6].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={6}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[6].progressCenter}
            variant="dual-shear"
            className="px-5 sm:px-7 py-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch"
          >
            <div className="lg:col-span-5 ff-spotlight-card p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-bold text-cyan-400">
                  Real-Time CRM · Dispatch Sync Wall
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance]">
                  Live Dispatch &amp; Customer Pipeline
                </h2>
              </div>
              <div className="pt-2 flex flex-wrap items-baseline gap-6">
                <div>
                  <div className="font-mono-tabular text-3xl sm:text-4xl font-bold text-cyan-400">
                    ${pipelineTotal.toLocaleString()}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-300 mt-1">
                    Active Pipeline Value
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular text-3xl sm:text-4xl font-bold text-white">
                    {crmRecords.length}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-300 mt-1">
                    Live Accounts
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-sky-200">
                    {opsState.appointments.length} / {opsState.emails.length}
                  </div>
                  <div className="text-xs font-medium text-slate-300 mt-1">
                    AI Slots / Emails
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 ff-glass-panel p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                {crmRecords.slice(0, 3).map((rec, idx) => {
                  const meta = opsState.leadMeta[rec.id];
                  return (
                    <div
                      key={rec.id}
                      className={`ff-row-sweep ff-stagger-item ff-stagger-d${idx + 1} py-3 px-3.5 flex flex-wrap items-center justify-between gap-4`}
                    >
                      <div className="space-y-0.5 relative z-10">
                        <div className="flex items-center gap-2.5 text-sm sm:text-base">
                          <span className="font-mono-tabular text-xs font-bold text-cyan-400">
                            {rec.id}
                          </span>
                          <strong className="text-white font-bold">{rec.accountName}</strong>
                          {meta && (
                            <span className="font-mono-tabular text-[11px] font-bold text-sky-200">
                              {meta.leadScore}/100
                            </span>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-300">
                          {rec.lane} · {rec.equipment}
                        </div>
                      </div>
                      <div className="text-right relative z-10">
                        <div className="font-mono-tabular text-base sm:text-lg font-bold text-white">
                          ${rec.estimatedValue.toLocaleString()}
                        </div>
                        <div className="text-xs font-bold text-cyan-400">{rec.stage}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenPage('ai-ops')}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#0047FF]/22 hover:bg-[#0047FF]/38 border border-cyan-400/40 text-cyan-300 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Bot className="w-4 h-4 shrink-0" />
                  <span>Open AI Ops &amp; BI Center</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('crm')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open Live CRM Workspace</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 08. QUOTE & ACCOUNTS (Three Edge-Lit Lane Modules over C05 Control Centre) */}
      <section
        id={HOME_CHAPTERS[7].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={7}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[7].progressCenter}
            variant="weighbridge-pitch"
            className="w-full px-5 sm:px-7 py-2 space-y-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-bold text-cyan-400">
                  Book Freight &amp; Commercial Accounts · Control Centre
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  Instant Rate Booking &amp; Contract Portals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenPage('quote')}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                <span>Open Quote &amp; Accounts Page</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
              {RECURRING_LANES.map((lane, idx) => (
                <div
                  key={lane.id}
                  className={`ff-pillar-card ff-stagger-item ff-stagger-d${idx + 1} p-6 space-y-2.5`}
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-mono-tabular text-cyan-400 font-bold">{lane.id}</span>
                    <span className="font-medium text-slate-300">{lane.cadence}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {lane.laneName}
                  </h3>
                  <div className="text-sm font-semibold text-slate-200">
                    {lane.origin} → {lane.destination}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400">{lane.equipment}</div>
                </div>
              ))}
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 09. REFERRALS (Twin Spotlight Reward Cards over C06 Exterior Aerial) */}
      <section
        id={HOME_CHAPTERS[8].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-10 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={8}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[8].progressCenter}
            variant="canopy-flare"
            className="w-full px-5 sm:px-7 py-2 space-y-7"
          >
            <div>
              <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                Northline Partner &amp; Referral Program · Campus Network
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                Earn Commissions on Shipper Lanes &amp; CDL-A Drivers
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-1">
              <div className="ff-spotlight-card ff-stagger-item ff-stagger-d1 p-6 sm:p-8 space-y-2">
                <div className="text-xs sm:text-sm font-bold text-cyan-400">
                  Commercial Shipper Track
                </div>
                <div className="font-mono-tabular text-4xl sm:text-5xl font-bold text-white leading-none">
                  3% + $1,500
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-200 max-w-md pt-1">
                  12 months recurring linehaul commissions plus instant dock credit when referred
                  accounts dispatch their first FTL load.
                </p>
              </div>
              <div className="ff-spotlight-card ff-stagger-item ff-stagger-d2 p-6 sm:p-8 space-y-2">
                <div className="text-xs sm:text-sm font-bold text-cyan-400">
                  Class A Driver Track
                </div>
                <div className="font-mono-tabular text-4xl sm:text-5xl font-bold text-white leading-none">
                  $2,500 Cash
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-200 max-w-md pt-1">
                  Paid in two automated milestones for every qualified CDL-A driver onboarding into
                  OTR, Regional, or Heavy Haul.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-slate-200">
                {referrals.length} Active Partner Referrals Tracked in Live CRM
              </span>
              <button
                type="button"
                onClick={() => onOpenPage('referrals')}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Referral Program Page</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 10. CAREERS & WORKERS (Frosted Stage Showcase + Fluid Flexbox Accordion Portrait Carousel over C06 Exterior Aerial) */}
      <section
        id={HOME_CHAPTERS[9].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-6 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={9}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[9].progressCenter}
            variant="curtain-part"
            className="ff-glass-panel w-full p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1">
                  Our Drivers, Operations Crew &amp; Careers · Terminal Network
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_3px_16px_rgba(0,0,0,0.9)]">
                  The Captains, Dispatchers &amp; Technicians Behind Every Load
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenPage('careers')}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                <span>Open Careers &amp; Why Us Page</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              {/* Fluid Flexbox Accordion Carousel with 6 real team/driver portraits */}
              <div className="lg:col-span-7">
                <FluidTeamCarousel />
              </div>

              {/* Open Roles + Shipper Endorsement */}
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-cyan-400 mb-1">Active Openings</div>
                  {DRIVER_POSITIONS.slice(0, 3).map((pos, idx) => (
                    <div
                      key={pos.id}
                      className={`ff-row-sweep ff-stagger-item ff-stagger-d${idx + 1} py-2 px-3 flex flex-wrap items-center justify-between gap-3`}
                    >
                      <div className="relative z-10 min-w-0">
                        <div className="text-sm sm:text-base font-bold text-white truncate">
                          {pos.title}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">
                          {pos.homeTime} · {pos.locations}
                        </div>
                      </div>
                      <span className="relative z-10 font-mono-tabular text-xs sm:text-sm font-bold text-cyan-400 whitespace-nowrap">
                        {pos.compensation.split('·')[0].trim()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1">
                  <p className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                    &ldquo;{TESTIMONIALS[0].quote}&rdquo;
                  </p>
                  <div className="text-xs text-slate-300">
                    <strong className="text-white font-semibold">{TESTIMONIALS[0].name}</strong> ·{' '}
                    {TESTIMONIALS[0].role}, {TESTIMONIALS[0].company}
                  </div>
                </div>
              </div>
            </div>
          </LiveSlideFrame>
        </div>
      </section>

      {/* 11. FINAL CTA & QUIET CLEAN FOOTER (Optical Reticle Frame over C06 Exterior Aerial) */}
      <section
        id={HOME_CHAPTERS[10].id}
        className="relative w-screen h-screen shrink-0 flex items-center pt-20 pb-8 px-5 sm:px-8 lg:px-12 overflow-y-auto no-scrollbar"
      >
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <LiveSlideFrame
            chapterIndex={10}
            activeChapterIndex={activeChapterIndex}
            scrollProgress={scrollProgress}
            progressCenter={HOME_CHAPTERS[10].progressCenter}
            variant="footer-anchor"
            className="ff-frame-reticle p-6 sm:p-9 space-y-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs sm:text-sm font-bold text-cyan-400 mb-1.5">
                  Ready to Move Your Freight? · Full Campus Overview
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                  Lock In Capacity or Connect with 24/7 Dispatch
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenPage('quote')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Request a Transportation Quote</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPage('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>Open Contact HQ</span>
                </button>
              </div>
            </div>

            <footer className="space-y-6 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-2.5">
                  <NorthlineLogo size="sm" />
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
                    Asset-based North American freight carrier operating 420 Class 8 power units and
                    1.8M sq ft of cross-dock warehousing across 7 strategic regional hubs.
                  </p>
                  <div className="text-xs font-mono-tabular text-slate-400">
                    US-DOT 3849201 · MC-918402
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <h3 className="text-xs sm:text-sm font-bold text-white mb-2.5">Pages</h3>
                  <ul className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs sm:text-sm text-slate-300">
                    {(
                      [
                        ['about', 'About Us'],
                        ['fleet', 'Our Fleet'],
                        ['routes', 'Routes Map'],
                        ['tracking', 'Tracking'],
                        ['crm', 'Live CRM'],
                        ['referrals', 'Referrals'],
                        ['careers', 'Careers'],
                      ] as [PageId, string][]
                    ).map(([id, label]) => (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenPage(id);
                          }}
                          className="hover:text-cyan-400 transition-colors"
                        >
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-3">
                  <h3 className="text-xs sm:text-sm font-bold text-white mb-2.5">Services</h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                    {FREIGHT_SERVICES.map((s) => (
                      <li key={s.id}>
                        <a
                          href="#services"
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenPage('services');
                          }}
                          className="hover:text-cyan-400 transition-colors"
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-3 space-y-2.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white mb-2.5">
                    Headquarters &amp; Dispatch
                  </h3>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-200">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>4800 Intermodal Parkway, Dallas, TX 75241</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="font-mono-tabular">+1 (800) 555-0199</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>dispatch@northlinelogistics.example</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                <div>&copy; {new Date().getFullYear()} Northline Logistics Inc. All rights reserved.</div>
                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => setLegalDoc('privacy')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('terms')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Terms of Carriage
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('dot')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    FMCSA &amp; DOT Authority
                  </button>
                </div>
              </div>
            </footer>
          </LiveSlideFrame>
        </div>

        {legalDoc && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="max-w-lg w-full bg-[#0a0f17] border border-white/15 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl font-bold text-white">
                  {legalDoc === 'privacy' && 'Privacy Policy'}
                  {legalDoc === 'terms' && 'Uniform Terms of Carriage'}
                  {legalDoc === 'dot' && 'FMCSA & DOT Operating Authority'}
                </h3>
                <button
                  type="button"
                  aria-label="Close legal dialog"
                  onClick={() => setLegalDoc(null)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {legalDoc === 'privacy' &&
                  'Northline Logistics collects shipment booking, BOL tracking, referral program, and CRM dispatch details strictly to execute contracted freight transportation and regulatory ELD compliance.'}
                {legalDoc === 'terms' &&
                  'All interstate shipments tendered to Northline Logistics are governed by the Carmack Amendment (49 U.S.C. § 14706) and our standard $250,000 per-trailer cargo liability coverage.'}
                {legalDoc === 'dot' &&
                  'Operating Authority: US-DOT 3849201 · MC-918402. Safety Rating: Satisfactory (0.32 CSA). Cold-chain operations adhere to FDA FSMA Sanitary Transportation standards.'}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setLegalDoc(null)}
                  className="px-4 py-2 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
};
