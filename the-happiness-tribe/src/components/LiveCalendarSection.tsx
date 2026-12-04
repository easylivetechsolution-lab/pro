import { useMemo } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Facebook,
  Linkedin,
  MapPin,
  Youtube,
} from 'lucide-react-tribe';
import type { TribeEvent } from '../types/tribe.ts';
import type { AppRoute } from './Navbar.tsx';

interface LiveCalendarSectionProps {
  events: TribeEvent[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenRsvp: (event: TribeEvent) => void;
}

const CHANNELS = [
  { name: 'YouTube', icon: Youtube, color: '#FF3045', tint: '#FFF0F2' },
  { name: 'Facebook', icon: Facebook, color: '#1877F2', tint: '#EDF5FF' },
  { name: 'Twitch', icon: null, color: '#9146FF', tint: '#F5EFFF' },
  { name: 'LinkedIn', icon: Linkedin, color: '#0A66C2', tint: '#EDF6FF' },
];

function localDate(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function LiveCalendarSection({ events, onNavigate, onOpenRsvp }: LiveCalendarSectionProps) {
  const upcoming = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return [...events]
      .filter((event) => {
        const date = localDate(event.session_date);
        return !Number.isNaN(date.getTime()) && date >= today;
      })
      .sort((a, b) => localDate(a.session_date).getTime() - localDate(b.session_date).getTime())
      .slice(0, 2);
  }, [events]);

  return (
    <section
      aria-labelledby="live-calendar-title"
      className="ht-live-section relative isolate overflow-hidden bg-[#F3F7FF] px-3 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <div aria-hidden="true" className="ht-live-orb ht-live-orb-one" />
      <div aria-hidden="true" className="ht-live-orb ht-live-orb-two" />

      <div className="ht-live-shell relative mx-auto max-w-[1160px] overflow-hidden rounded-[24px] border border-white/80 bg-[#EAF3FD] p-4 text-[#081C44] shadow-[0_18px_50px_rgba(36,86,153,0.13)] sm:rounded-[28px] sm:p-5 lg:p-6">
        <div aria-hidden="true" className="ht-live-glow absolute inset-0" />

        <div className="ht-live-layout relative z-10 grid items-start gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:gap-x-6 lg:gap-y-4">
          <div className="max-w-2xl lg:col-start-1 lg:row-start-1">

            <h2 id="live-calendar-title" className="max-w-[780px] text-xl font-extrabold leading-[1.14] tracking-tight text-[#081C44] sm:text-[25px] lg:text-[26px]">
              Save a place at an upcoming session, then join the conversation live from your favourite platform.
            </h2>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#506782] sm:text-xs">
              Explore the next dates and see where to tune in.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="group mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#D6E5F8] bg-white px-3.5 py-2 text-[11px] font-bold text-[#0A3476] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#A8C8F2] hover:bg-[#FFF7D7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC928]"
            >
              Open full calendar
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="ht-live-card ht-live-rise ht-live-stream-panel relative mt-0 overflow-hidden rounded-[19px] border border-[#D4E3F6] p-3.5 text-[#0A2540] shadow-[0_9px_24px_rgba(39,83,144,0.1)] sm:p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1" style={{ animationDelay: '100ms' }}>
            <div aria-hidden="true" className="ht-stream-ring absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
            <div aria-hidden="true" className="ht-stream-ring ht-stream-ring-inner absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10" />
            <div className="relative z-10">
              <div className="flex items-center justify-end gap-3">
                <span className="text-[10px] font-semibold text-[#607590]">Online community</span>
              </div>
              <h3 className="mt-3 max-w-sm text-lg font-extrabold leading-tight text-[#081C44] sm:text-xl">
                One gathering.<br />Four ways to tune in.
              </h3>
              <p className="mt-1.5 max-w-sm text-[11px] leading-relaxed text-[#526A88] sm:text-xs">
                Selected sessions stream through Zoom to our community channels. The destination lineup can vary by event.
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                {CHANNELS.map((channel, index) => {
                  const Icon = channel.icon;
                  return (
                    <div
                      key={channel.name}
                      className="ht-channel-card flex min-w-0 items-center gap-2.5 rounded-[15px] border border-[#D8E5F6] bg-white p-3 transition duration-200 hover:-translate-y-1 hover:border-[#A8C8F2] hover:bg-[#F8FBFF]"
                      style={{ animationDelay: `${220 + index * 80}ms` }}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ color: channel.color, backgroundColor: channel.tint }}>
                        {Icon ? <Icon className="h-[18px] w-[18px]" /> : <span className="text-base font-black leading-none">t</span>}
                      </span>
                      <span className="min-w-0">
                        <b className="block truncate text-xs font-extrabold text-[#10284B]">{channel.name}</b>
                        <small className="mt-0.5 block text-[9px] text-[#657A95]">Live session channel</small>
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => upcoming[0] ? onOpenRsvp(upcoming[0]) : onNavigate('events')}
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC928] px-4 py-3 text-xs font-extrabold text-[#091D43] shadow-[0_7px_20px_rgba(255,201,40,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#FFD64D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Save your spot at the next session
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          <div className="ht-live-card ht-calendar-card ht-live-rise rounded-[19px] bg-white p-3.5 text-[#0A2540] shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-4 lg:col-start-1 lg:row-start-2">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#557096]">Your next dates</p>
                <h3 className="mt-0.5 text-base font-extrabold text-[#081C44]">Upcoming sessions</h3>
              </div>

            </div>

            {upcoming.length ? (
              <div className="divide-y divide-slate-100">
                {upcoming.map((event, index) => {
                  const date = localDate(event.session_date);
                  return (
                    <article
                      key={event.id}
                      className="ht-calendar-row flex items-center gap-2.5 py-2 first:pt-1 last:pb-1 sm:gap-3"
                      style={{ animationDelay: `${120 + index * 90}ms` }}
                    >
                      <div className="ht-date-tile flex h-[46px] w-[44px] shrink-0 flex-col items-center justify-center rounded-[13px] border border-[#DCE8FA] bg-[linear-gradient(180deg,#F9FBFF,#EDF4FF)]">
                        <span className="text-[9px] font-extrabold uppercase tracking-wide text-[#1762E8]">
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="font-mono text-lg font-extrabold leading-none text-[#081C44]">
                          {date.getDate().toString().padStart(2, '0')}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="inline-block max-w-full truncate rounded-full bg-[#F0F5FF] px-2 py-0.5 text-[9px] font-bold text-[#3765A4]">
                          {event.event_type}
                        </span>
                        <h4 className="mt-0.5 truncate text-[13px] font-extrabold text-[#10284B] sm:text-sm">{event.title}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium text-[#62748C]">
                          <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{event.start_time} {event.timezone}</span>
                          {event.location_or_link && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /><span className="max-w-[180px] truncate">{event.location_or_link}</span></span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenRsvp(event)}
                        className="shrink-0 rounded-full bg-[#0B5CF5] px-3 py-2 text-[10px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#094BD0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:px-4 sm:text-[11px]"
                      >
                        RSVP
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-7 text-center">
                <CalendarDays className="mx-auto h-6 w-6 text-[#3976D8]" />
                <p className="mt-2 text-sm font-bold text-[#18345D]">New dates are on the way</p>
                <p className="mt-1 text-xs text-slate-500">Check the calendar again soon for our next community gathering.</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5CF5] hover:underline"
            >
              Browse all events <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>


        </div>
      </div>
    </section>
  );
}
