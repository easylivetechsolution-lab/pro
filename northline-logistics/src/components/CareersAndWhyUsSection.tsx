import React, { useState } from 'react';
import { Award, CheckCircle2, Headphones, ShieldCheck, Users } from 'lucide-react';
import {
  DRIVER_POSITIONS,
  DriverPosition,
  TESTIMONIALS,
} from '../data/freightData';
import driverCaptainPhoto from '../assets/images/real_driver_captain.jpg';
import { ResilientImage } from './ResilientImage';

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: '0.32 DOT Safety Score',
    detail: '99.92% claims-free freight delivery backed by in-house preventive maintenance.',
  },
  {
    icon: Users,
    title: 'Career Class A Drivers',
    detail: '18+ year average senior driver tenure with continuous safety and securement training.',
  },
  {
    icon: Award,
    title: '99.4% On-Time SLA',
    detail: 'Locked transit schedules backed by 420 company-owned power units and relay hubs.',
  },
  {
    icon: Headphones,
    title: '24/7 Live Dispatch Desk',
    detail: 'Direct human dispatchers and account managers on duty every hour of the year.',
  },
];

export const CareersAndWhyUsSection: React.FC = () => {
  const [subView, setSubView] = useState<'careers' | 'whyus'>('careers');
  const [selectedPosition, setSelectedPosition] = useState<DriverPosition>(DRIVER_POSITIONS[0]);
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [cdlYears, setCdlYears] = useState('3–5 years');
  const [appliedPositionTitle, setAppliedPositionTitle] = useState<string | null>(null);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantPhone.trim()) return;
    setAppliedPositionTitle(selectedPosition.title);
  };

  return (
    <section id="careers" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        {/* Header + Sub-View Segmented Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-1.5">
              Driver Recruitment &amp; Why Northline · Outbound Fleet Corridor
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {subView === 'careers'
                ? 'Drive Late-Model Iron With Guaranteed Home Time'
                : 'Built for Supply Chains That Cannot Afford Delays'}
            </h1>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#080d14]/65 border border-white/15 rounded-xl self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSubView('careers')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subView === 'careers'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Driver Recruitment &amp; Positions
            </button>
            <button
              type="button"
              onClick={() => setSubView('whyus')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subView === 'whyus'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Why Choose Northline
            </button>
          </div>
        </div>

        {/* Always-Visible Trust Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="px-4 py-2.5 rounded-xl bg-[#080d14]/45 border border-white/12 flex items-center gap-3"
              >
                <Icon className="w-4 h-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-300 truncate">{item.detail}</div>
                </div>
              </div>
            );
          })}
        </div>

        {subView === 'careers' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5 p-1 bg-[#080d14]/55 border border-white/15 rounded-xl w-fit">
              {DRIVER_POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => {
                    setSelectedPosition(pos);
                    setAppliedPositionTitle(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedPosition.id === pos.id
                      ? 'bg-[#0047FF] text-white'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {pos.title.split(' ')[0]} {pos.title.split(' ')[1]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#080d14]/48 border border-white/12 rounded-2xl p-5 sm:p-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                  <div className="sm:col-span-5 rounded-xl overflow-hidden border border-white/12 aspect-[4/3] sm:aspect-auto">
                    <ResilientImage
                      src={driverCaptainPhoto}
                      alt="Northline Logistics Class A CDL driver in safety vest inside semi-truck cab"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-cyan-400 font-semibold mb-1">
                        {selectedPosition.division}
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-1.5">
                        {selectedPosition.title}
                      </h3>
                      <div className="font-mono-tabular text-sm font-bold text-white mb-2">
                        {selectedPosition.compensation}
                      </div>
                      <div className="text-xs text-slate-300 space-y-0.5">
                        <div>Home Time: {selectedPosition.homeTime}</div>
                        <div>Freight: {selectedPosition.laneType}</div>
                        <div>Terminals: {selectedPosition.locations}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-2">
                      Minimum Requirements
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedPosition.requirements.map((req) => (
                        <li key={req} className="text-xs text-slate-200 flex items-start gap-2">
                          <span className="text-cyan-400">·</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-2">
                      Driver Benefits &amp; Equipment
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedPosition.benefits.map((ben) => (
                        <li key={ben} className="text-xs text-slate-200 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{ben}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#070b11]/60 border border-white/12 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-0.5">
                    Quick Driver Application
                  </h3>
                  <p className="text-xs text-slate-300 mb-3.5">
                    Applying for: <span className="text-cyan-400">{selectedPosition.title}</span>
                  </p>

                  {appliedPositionTitle ? (
                    <div className="p-4 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-300 space-y-2">
                      <div className="font-semibold text-white">
                        Application Received — Thank You, {applicantName}
                      </div>
                      <p>
                        Our recruiting coordinator will call{' '}
                        <span className="font-mono-tabular">{applicantPhone}</span> within 1 business
                        day to review CDL verification and orientation dates for{' '}
                        <strong>{appliedPositionTitle}</strong>.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleApplySubmit} className="space-y-3">
                      <div>
                        <label htmlFor="drv-name" className="block text-xs text-slate-200 mb-1">
                          Full Legal Name
                        </label>
                        <input
                          id="drv-name"
                          type="text"
                          required
                          placeholder="Marcus Hayes"
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label htmlFor="drv-phone" className="block text-xs text-slate-200 mb-1">
                          Mobile Phone Number
                        </label>
                        <input
                          id="drv-phone"
                          type="tel"
                          required
                          placeholder="(214) 555-0188"
                          value={applicantPhone}
                          onChange={(e) => setApplicantPhone(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label htmlFor="drv-exp" className="block text-xs text-slate-200 mb-1">
                          Verifiable CDL-A Experience
                        </label>
                        <select
                          id="drv-exp"
                          value={cdlYears}
                          onChange={(e) => setCdlYears(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option>1–2 years</option>
                          <option>3–5 years</option>
                          <option>5–10 years</option>
                          <option>10+ years</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="w-full h-10 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer"
                      >
                        Submit Driver Application
                      </button>
                    </form>
                  )}
                </div>

                <div className="pt-3 mt-3 text-[11px] text-slate-400">
                  Equal Opportunity Employer · FMCSA Clearinghouse Verified Carrier
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#080d14]/48 border border-white/12 rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {WHY_CHOOSE_US.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-xl bg-[#070b11]/55 border border-white/10 flex items-start gap-4"
                  >
                    <Icon className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-base font-semibold text-white mb-1">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="p-5 rounded-xl bg-[#070b11]/55 border border-white/10"
                >
                  <p className="text-sm text-slate-100 leading-relaxed mb-3">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs text-slate-300">
                    <strong className="text-white font-semibold">{t.name}</strong>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {t.role}, {t.company}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
