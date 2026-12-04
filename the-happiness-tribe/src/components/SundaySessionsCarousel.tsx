import { useState } from 'react';
import { TribeImage } from './TribeImage.tsx';
import { ChevronLeft, ChevronRight, Clock, ExternalLink, Play, Pause, CheckCircle2 } from 'lucide-react-tribe';
import { AnimatePresence, motion } from 'motion/react';
import type { SundaySession } from '../types/tribe.ts';
import { tribeImage } from './tribeImage.ts';

interface SundaySessionsCarouselProps {
  sessions: SundaySession[];
  onAskLiveQuestion?: () => void;
}

export function SundaySessionsCarousel({
  sessions,
  onAskLiveQuestion,
}: SundaySessionsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVideoActive, setIsVideoActive] = useState(false);
  const [activeChapterTime, setActiveChapterTime] = useState('00:00');

  if (!sessions.length) return null;

  const current = sessions[activeIndex] ?? sessions[0];

  const goNext = () => {
    setIsVideoActive(false);
    setActiveIndex((prev) => (prev + 1) % sessions.length);
    setActiveChapterTime('00:00');
  };

  const goPrev = () => {
    setIsVideoActive(false);
    setActiveIndex((prev) => (prev - 1 + sessions.length) % sessions.length);
    setActiveChapterTime('00:00');
  };

  return (
    <section id="sunday-sessions" className="border-b border-slate-200/80 bg-[#F4F7FB] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-blue-700">
              Weekly Video Recordings
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Sunday Sessions
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Catch up on key takeaways from our weekly community gatherings with chapter markers
              and guided reflections.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono text-xs text-slate-500 tabular-nums">
              {activeIndex + 1} / {sessions.length}
            </span>
            <button
              type="button"
              aria-label="Previous Sunday Session"
              onClick={goPrev}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next Sunday Session"
              onClick={goNext}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Carousel Stage */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 items-stretch lg:grid-cols-12"
            >
              {/* Left Video Stage */}
              <div className="relative min-h-[240px] bg-slate-950 lg:col-span-7 lg:min-h-[350px]">
                <TribeImage
                  src={tribeImage(current.thumbnail_url)}
                  alt={current.title}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-opacity duration-300 ${
                    isVideoActive ? 'opacity-45' : 'opacity-90'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                {/* Interactive Playback Overlay */}
                <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-amber-300 tabular-nums">
                      {current.session_date} · {current.duration_label}
                    </span>
                    <a
                      href={current.video_url || 'https://www.youtube.com/@thehappinesstribe-tht'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                    >
                      YouTube Channel
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {isVideoActive ? (
                    <div className="ht-sunday-player-overlay my-auto rounded-xl border border-white/20 bg-slate-900/90 p-5 text-white backdrop-blur-md">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-amber-300">
                            Playing Chapter · {activeChapterTime}
                          </p>
                          <p className="mt-1 font-serif text-lg font-medium">{current.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsVideoActive(false)}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500 text-slate-950 hover:bg-amber-400"
                          aria-label="Pause video preview"
                        >
                          <Pause className="h-5 w-5 fill-current" />
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        “{current.summary}”
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {current.chapters.map((ch) => (
                          <button
                            key={ch.time}
                            type="button"
                            onClick={() => setActiveChapterTime(ch.time)}
                            className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                              activeChapterTime === ch.time
                                ? 'bg-blue-600 text-white'
                                : 'bg-white/10 text-slate-200 hover:bg-white/20'
                            }`}
                          >
                            {ch.time} {ch.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto flex flex-col items-start">
                      <button
                        type="button"
                        onClick={() => setIsVideoActive(true)}
                        className="inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition-transform duration-150 hover:scale-[1.02]"
                      >
                        <Play className="h-4 w-4 fill-blue-700 text-blue-700" />
                        Play Session Preview
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-slate-200">
                    Hosted by {current.host_name}
                    {current.guest_name ? ` with ${current.guest_name}` : ''}
                  </div>
                </div>
              </div>

              {/* Right Summary & Takeaways */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Hosted by {current.host_name}
                    {current.guest_name ? ` · Guest: ${current.guest_name}` : ''}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-950">
                    {current.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {current.summary}
                  </p>

                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <p className="text-xs font-semibold tracking-wide text-slate-700">
                      Key Takeaways
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {current.takeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                  <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{current.chapters.length} Chapters Indexed</span>
                  </div>
                  {onAskLiveQuestion && (
                    <button
                      type="button"
                      onClick={onAskLiveQuestion}
                      className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                    >
                      Submit Live Q&amp;A Question →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Session Selector Strip */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {sessions.map((session, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={session.id}
                type="button"
                onClick={() => {
                  setIsVideoActive(false);
                  setActiveIndex(idx);
                  setActiveChapterTime('00:00');
                }}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-blue-700 bg-white'
                    : 'border-slate-200/80 bg-white/60 hover:bg-white'
                }`}
              >
                <p className="font-mono text-xs text-slate-500 tabular-nums">
                  {session.session_date} · {session.duration_label}
                </p>
                <p className="mt-1 line-clamp-1 text-sm font-semibold text-slate-900">
                  {session.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
