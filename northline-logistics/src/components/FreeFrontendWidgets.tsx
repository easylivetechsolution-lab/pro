import React, { useEffect, useId, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import driverCaptainImg from '../assets/images/real_driver_captain.jpg';
import dispatchLeadImg from '../assets/images/real_dispatch_lead.jpg';
import truckSpecialistImg from '../assets/images/real_truck_specialist.jpg';
import fleetTechnicianImg from '../assets/images/real_diesel_technician.jpg';
import warehouseSupervisorImg from '../assets/images/real_warehouse_supervisor.jpg';
import forkliftOperatorImg from '../assets/images/real_forklift_operator.jpg';

/* ============================================================================
 * 1. Gooey Liquid Radio Buttons (SVG #gooeyness filter + dark obsidian theme)
 * ============================================================================ */

export interface GooeyRadioOption {
  id: string;
  code: string;
  label: string;
}

interface GooeyLiquidRadiosProps {
  options: GooeyRadioOption[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export const GooeyLiquidRadios: React.FC<GooeyLiquidRadiosProps> = ({
  options,
  selectedIndex,
  onSelect,
}) => {
  const groupName = useId();
  const safeIdx = Math.min(Math.max(selectedIndex, 0), Math.min(options.length - 1, 5));

  return (
    <div className="relative flex items-start" role="radiogroup" aria-label="Freight mode selector">
      {/* Hidden SVG gooeyness filter referenced by .ff-gooey-radios */}
      <svg
        className="absolute -left-[9999px] w-0 h-0 pointer-events-none"
        aria-hidden="true"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="gooeyness">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Left Gooey Track + Liquid Ball */}
      <div className="ff-gooey-radios">
        <div className={`ff-gooey-ball pos${safeIdx}`} aria-hidden="true" />
        {options.map((opt, idx) => {
          const isActive = idx === safeIdx;
          return (
            <input
              key={opt.id}
              type="radio"
              name={groupName}
              aria-label={opt.label}
              checked={isActive}
              onChange={() => onSelect(idx)}
              className={`ff-gooey-radio ${isActive ? 'active' : ''}`}
            />
          );
        })}
      </div>

      {/* Right Mode Labels */}
      <div className="ml-2 flex flex-col flex-1 min-w-0">
        {options.map((opt, idx) => {
          const isActive = idx === safeIdx;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(idx)}
              className={`ff-gooey-label gap-3 text-left px-2.5 rounded-lg cursor-pointer ${
                isActive
                  ? 'text-white translate-x-1'
                  : 'text-slate-300/80 hover:text-white'
              }`}
            >
              <span
                className={`font-mono-tabular text-xs font-bold shrink-0 ${
                  isActive ? 'text-cyan-400' : 'text-slate-400'
                }`}
              >
                {opt.code}
              </span>
              <span className="text-sm sm:text-base font-semibold truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Fluid Flexbox Accordion Carousel — Meet Our Drivers & Operations Team
 * ============================================================================ */

export interface TeamPortraitMember {
  id: string;
  name: string;
  role: string;
  division: string;
  tenure: string;
  image: string;
  alt: string;
}

export const NORTHLINE_TEAM_MEMBERS: TeamPortraitMember[] = [
  {
    id: 'team-captain',
    name: 'Captain Harpreet Singh',
    role: 'Lead Class A OTR Captain',
    division: 'I-35 / Texas–Midwest Linehaul',
    tenure: '1.4M Safe Miles · 14 Yrs',
    image: driverCaptainImg,
    alt: 'Commercial Class A truck driver in orange safety vest at the steering wheel inside semi cab',
  },
  {
    id: 'team-dispatch',
    name: 'Elena Alvarez',
    role: 'Night Dispatch Control Lead',
    division: '24/7 Dallas Telemetry Centre',
    tenure: '9 Yrs Operations · 120+ Daily Loads',
    image: dispatchLeadImg,
    alt: 'Dispatch coordinator wearing a communications headset while reviewing load sheets at workstation',
  },
  {
    id: 'team-heavyhaul',
    name: 'Maya Morales',
    role: 'Class 8 & Heavy-Haul Specialist',
    division: 'DFW Tractor & Rigging Bays',
    tenure: '11 Yrs Heavy Spec · Level I Certified',
    image: truckSpecialistImg,
    alt: 'Heavy-duty truck technician in work coveralls standing beside Class 8 semi-trucks in service bay',
  },
  {
    id: 'team-tech',
    name: 'Raymonde Brooks',
    role: 'Master Diesel Fleet Technician',
    division: 'DFW Preventative Maintenance Bay',
    tenure: '16 Yrs Class 8 ASE Master',
    image: fleetTechnicianImg,
    alt: 'Commercial vehicle mechanic inspecting engine oil inside a fleet maintenance bay',
  },
  {
    id: 'team-warehouse',
    name: 'Daniel Carter',
    role: 'Cross-Dock Terminal Supervisor',
    division: 'High-Bay Distribution Hub',
    tenure: '8 Yrs Cross-Dock Flow Lead',
    image: warehouseSupervisorImg,
    alt: 'Warehouse supervisor checking palletized freight inventory on a tablet in a distribution aisle',
  },
  {
    id: 'team-safety',
    name: 'Ricky Ramirez',
    role: 'Cross-Dock Forklift & Safety Lead',
    division: 'FMCSA Compliance & Dock Bays',
    tenure: '10 Yrs Dock Safety Lead',
    image: forkliftOperatorImg,
    alt: 'Forklift operator in safety vest and hard hat moving wrapped freight pallets at dock doors',
  },
];

interface FluidTeamCarouselProps {
  className?: string;
}

export const FluidTeamCarousel: React.FC<FluidTeamCarouselProps> = ({ className = '' }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = NORTHLINE_TEAM_MEMBERS.length;

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  const stepPrev = () => {
    setIsPaused(true);
    setActiveIdx((prev) => (prev - 1 + count) % count);
  };

  const stepNext = () => {
    setIsPaused(true);
    setActiveIdx((prev) => (prev + 1) % count);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      stepPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      stepNext();
    }
  };

  return (
    <div
      className={`space-y-2.5 ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-cyan-400">
            Meet Our Drivers &amp; Operations Team
          </span>
          <span className="ml-3 font-mono-tabular text-xs text-slate-400">
            0{activeIdx + 1} / 0{count}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous driver or team member"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#0047FF] text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={stepNext}
            aria-label="Next driver or team member"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#0047FF] text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <section className="ff-carousel" aria-label="Drivers and operations personnel">
        <ul className="ff-carousel__list">
          {NORTHLINE_TEAM_MEMBERS.map((member, idx) => {
            const isActive = idx === activeIdx;
            return (
              <li
                key={member.id}
                tabIndex={0}
                data-active={isActive ? 'true' : undefined}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  setIsPaused(true);
                  setActiveIdx(idx);
                }}
                onFocus={() => setActiveIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsPaused(true);
                    setActiveIdx(idx);
                  }
                }}
                className="ff-carousel__item focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <img
                  src={member.image}
                  alt={member.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                />
                <div className="ff-carousel__contents">
                  <div className="font-mono-tabular text-[11px] font-bold text-cyan-400">
                    {member.tenure}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white leading-tight mt-0.5">
                    {member.name}
                  </h3>
                  <div className="text-xs font-semibold text-slate-200 mt-0.5">{member.role}</div>
                  <div className="text-[11px] text-slate-300 mt-1">{member.division}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
