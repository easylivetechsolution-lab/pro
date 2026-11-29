import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { FREIGHT_SERVICES, FreightService } from '../data/freightData';

interface ServicesSectionProps {
  onSelectServiceForQuote: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectServiceForQuote,
}) => {
  const [selectedService, setSelectedService] = useState<FreightService>(FREIGHT_SERVICES[0]);

  return (
    <section id="services" className="relative w-full space-y-8 py-2">
      <div className="w-full space-y-8 rounded-2xl border border-white/10 bg-[#020817]/45 p-4 sm:p-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-cyan-400 mb-2">
            Transportation Services · Active Loading Bays 01–08
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
            Full-Spectrum Freight Execution Under One Roof
          </h1>
        </div>

        {/* Borderless Underline Service Selector Strip */}
        <div className="flex items-center gap-6 overflow-x-auto border-b border-white/15">
          {FREIGHT_SERVICES.map((service) => {
            const isSelected = service.id === selectedService.id;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setSelectedService(service)}
                className={`pb-3 text-left border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'border-cyan-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-mono-tabular text-xs text-cyan-400 mr-2">
                  {service.code}
                </span>
                <span className="text-xs sm:text-sm font-semibold">
                  {service.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Open Architectural Detail Split (Zero Box Container) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-400">
              <span className="font-mono-tabular">{selectedService.code}</span>
              <span className="text-slate-400" aria-hidden="true">
                /
              </span>
              <span>{selectedService.equipment}</span>
            </div>
            <h3 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              {selectedService.title}
            </h3>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl">
              {selectedService.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/15">
              <div>
                <div className="text-xs text-slate-400">Payload &amp; Volume Capacity</div>
                <div className="font-mono-tabular text-sm font-semibold text-white mt-1">
                  {selectedService.capacityRange}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Transit &amp; Dispatch Standard</div>
                <div className="font-mono-tabular text-sm font-semibold text-white mt-1">
                  {selectedService.transitStandard}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 lg:border-l lg:border-white/15 lg:pl-10">
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-4">
                Primary Operational Applications
              </h4>
              <ul className="divide-y divide-white/10 border-y border-white/12">
                {selectedService.idealFor.map((item) => (
                  <li key={item} className="py-3 flex items-center gap-3 text-sm text-slate-100">
                    <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectServiceForQuote(selectedService.title)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap self-start"
            >
              <span>Quote {selectedService.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
