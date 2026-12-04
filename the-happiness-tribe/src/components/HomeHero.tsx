import { ArrowRight, Play } from 'lucide-react-tribe';
import { motion } from 'motion/react';
import type { AppRoute } from './Navbar.tsx';

interface HomeHeroProps {
  stats: {
    memberCount: number;
    deiPledgeCount: number;
    kindnessCount: number;
    newsletterSubscribers: number;
  };
  onExploreSessions: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function HomeHero({ stats, onExploreSessions, onNavigate }: HomeHeroProps) {
  return (
    <section className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <p className="text-sm font-medium text-blue-700">
                Founded 2023 · Gaborone &amp; Global Wellness Community
              </p>

              <h1
                className="mt-4 font-serif font-semibold tracking-tight text-slate-950"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', lineHeight: 1.08 }}
              >
                Where happiness becomes a shared way of life.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Welcome to The Happiness Tribe. Our community is dedicated to spreading joy,
                nurturing mental well-being, and building a kinder world together—one honest
                conversation and one smile at a time.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreSessions}
                className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-2.5 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Sunday Sessions
              </button>

              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="inline-flex min-h-11 whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50"
              >
                Browse Resource Library
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Visual Focal Carrier Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-6 lg:min-h-[420px]"
          >
            <img
              src="/src/assets/images/hero_tribe_gathering_1796218117938.jpg"
              alt="The Happiness Tribe community members gathered in a sunlit conservatory circle"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:h-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent" />

            {/* Authentic Attached Globe Emblem Lockup */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-xl bg-white/95 p-3.5 backdrop-blur-md">
              <div className="flex items-center gap-3.5">
                <img
                  src="/assets/The%20Happiness%20Tribe%20Globe%20Emblem.png"
                  alt="The Happiness Tribe Globe Emblem"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 object-contain"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Making Happiness Contagious
                  </p>
                  <p className="text-xs text-slate-600">
                    Workshops · Mental Health · Philanthropy · Podcast
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
              >
                Upcoming Events
              </button>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Community Impact Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200/80 pt-8 sm:grid-cols-4">
          <div>
            <p className="font-mono text-2xl font-medium text-slate-950 tabular-nums sm:text-3xl">
              {stats.memberCount.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-slate-600">Global Tribe Members</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-950 tabular-nums sm:text-3xl">
              {stats.kindnessCount.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-slate-600">Logged Acts of Kindness</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-950 tabular-nums sm:text-3xl">
              {stats.deiPledgeCount.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-slate-600">DEI Belonging Pledges</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-slate-950 tabular-nums sm:text-3xl">
              104+
            </p>
            <p className="mt-1 text-sm text-slate-600">Podcast &amp; Video Dialogues</p>
          </div>
        </div>
      </div>
    </section>
  );
}
