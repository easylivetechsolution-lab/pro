import React from 'react';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { COMPANY_STATS, INDUSTRIES_SERVED } from '../data/freightData';

interface AboutSectionProps {
  onOpenRoutes?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenRoutes }) => {
  return (
    <section id="about" className="relative w-full space-y-10 py-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs font-medium text-cyan-400">
            About Northline Logistics · Corporate Headquarters
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
            28 Years of Asset-Based Trucking &amp; Disciplined Safety
          </h1>
          <p className="text-slate-200 text-base leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
            Founded in 1998 as a regional Texas carrier, Northline Logistics has grown into a
            national, asset-based transportation enterprise. Unlike pure brokerages, we own our
            tractors, maintain our trailers in company shops, and employ career Class A drivers.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-white/15">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  DOT Satisfactory (0.32 CSA)
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Top-decile fleet maintenance &amp; ELD safety compliance across all 7 hubs.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  99.92% Claims-Free Record
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  High-security sealed trailers, GPS geo-fencing, and chain-of-custody SOPs.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 border-t border-white/15">
            {COMPANY_STATS.map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-2xl sm:text-3xl font-bold text-cyan-400 whitespace-nowrap">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-white mt-0.5">{stat.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{stat.detail}</div>
              </div>
            ))}
          </div>

          {onOpenRoutes && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenRoutes}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Explore 48-State Routes &amp; 7 Regional Hubs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Unboxed Top-Ruled Industries Index */}
        <div className="lg:col-span-5 lg:col-start-8 lg:border-l lg:border-white/15 lg:pl-10 space-y-5">
          <h2 className="text-xs font-semibold text-cyan-400">
            Core Industries Served
          </h2>
          <div className="divide-y divide-white/12 border-y border-white/15">
            {INDUSTRIES_SERVED.map((ind) => (
              <div
                key={ind.name}
                className="py-4 flex items-center justify-between gap-4 transition-transform duration-150 hover:translate-x-1"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{ind.name}</div>
                  <div className="text-xs text-slate-300 mt-0.5">{ind.spec}</div>
                </div>
                <span className="font-mono-tabular text-lg font-bold text-cyan-400 shrink-0">
                  {ind.share}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
