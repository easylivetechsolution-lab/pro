import React, { useState } from 'react';
import { Gauge, Shield } from 'lucide-react';
import { FLEET_VEHICLES, FleetVehicle, GENERATED_IMAGES } from '../data/freightData';
import { ResilientImage } from './ResilientImage';

interface FleetSectionProps {
  onReserveEquipment: (equipmentName: string) => void;
}

export const FleetSection: React.FC<FleetSectionProps> = ({ onReserveEquipment }) => {
  const [selectedVehicle, setSelectedVehicle] = useState<FleetVehicle>(FLEET_VEHICLES[0]);

  return (
    <section id="fleet" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-2">
              Our Fleet &amp; Vehicles · Staging &amp; Inspection Yard
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Modern Heavy-Duty Equipment Maintained In-House
            </h1>
          </div>

          {/* Vehicle Category Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#080d14]/55 border border-white/15 rounded-xl">
            {FLEET_VEHICLES.map((v) => {
              const active = v.id === selectedVehicle.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVehicle(v)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0047FF] text-white'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {v.category.split(' ')[0]} {v.trailerType === 'dryvan' ? 'FTL' : v.trailerType.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Open Translucent Landscape Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#080d14]/45 border border-white/12 rounded-2xl p-6 sm:p-8">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-2">
                <span>{selectedVehicle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-cyan-400 font-semibold">
                  {selectedVehicle.availableUnits} of {selectedVehicle.totalUnits} units ready today
                </span>
              </div>

              <h3 className="font-display text-3xl font-bold text-white mb-2">
                {selectedVehicle.model}
              </h3>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6">
                {selectedVehicle.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/12 mb-6">
                <div>
                  <div className="text-xs text-slate-400">Max Payload Capacity</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white mt-0.5">
                    {selectedVehicle.payloadCapacity}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Cargo Dimensions</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white mt-0.5">
                    {selectedVehicle.dimensions}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Powertrain Specification</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white mt-0.5">
                    {selectedVehicle.enginePower}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Operational Range</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white mt-0.5">
                    {selectedVehicle.range}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedVehicle.capabilities.map((cap) => (
                  <div key={cap} className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Gauge className="w-4 h-4 text-cyan-400" />
                <span>Average fleet age: 2.1 years · Preventive inspection every 15,000 mi</span>
              </div>
              <button
                type="button"
                onClick={() => onReserveEquipment(selectedVehicle.model)}
                className="px-5 py-2.5 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Book This Equipment
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-white/15 flex flex-col">
            <div className="relative aspect-[4/3] lg:flex-1">
              <ResilientImage
                src={GENERATED_IMAGES.fleetLineup}
                alt="Northline Logistics staging yard with sleeper tractors, reefers, and flatbeds"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d14]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                <span className="text-white font-medium">Fleet Readiness</span>
                <span className="font-mono-tabular text-cyan-400 font-semibold">
                  108 / 420 Units Available
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
