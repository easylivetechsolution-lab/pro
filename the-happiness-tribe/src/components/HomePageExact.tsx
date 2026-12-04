import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  MapPin,
  Mic,
  Pause,
  Play,
} from 'lucide-react-tribe';
import type {
  PodcastEpisode,
  ResourceItem,
  SundaySession,
  TribeEvent,
} from '../types/tribe.ts';
import type { AppRoute } from './Navbar.tsx';
import { subscribeNewsletter } from '../services/tribeApi.ts';
import featuredPodcastMic from '../assets/images/featured_podcast_mic.jpg';
import teamMissKimPortrait from '../assets/images/team_miss_kim_portrait_1796218117166.jpg';
import teamDrRastafarPortrait from '../assets/images/team_dr_rastafar_portrait_1796218118865.jpg';
import upcomingEventWellbeing from '../assets/images/upcoming-event-wellbeing-hd.jpg';
import guestMicrophoneBlue from '../assets/images/guest-microphone-blue-hd.jpg';
// Distinct Unsplash photos selected for the six resource topics shown in this library.
import resourceHabitsJournal from '../assets/images/resource-habits-journal.jpg';
import resourceMentalHealthSupport from '../assets/images/resource-mental-health-support.jpg';
import resourceKindnessCommunity from '../assets/images/resource-kindness-community.jpg';
import resourcePersonalGrowth from '../assets/images/resource-personal-growth.jpg';
import resourceBelongingCommunity from '../assets/images/resource-belonging-community.jpg';
import resourceGroundingMeditation from '../assets/images/resource-grounding-meditation.jpg';
import { D3Earth } from './D3Earth.tsx';
import { LiveCalendarSection } from './LiveCalendarSection.tsx';
import { HappinessGoalsSection } from './HappinessGoalsSection.tsx';
import { TeamSupportPopup } from './TeamSupportPopup.tsx';
import { TribeImage } from './TribeImage.tsx';

const joyfulFriendsBanner = '/assets/header-people-softened.jpg';

interface HomePageExactProps {
  episodes: PodcastEpisode[];
  sessions: SundaySession[];
  resources: ResourceItem[];
  events: TribeEvent[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenResource: (resource: ResourceItem) => void;
  onOpenSessionPlayer: (session: SundaySession) => void;
  onOpenRsvp: (event: TribeEvent) => void;
  onOpenGuest: (event: TribeEvent) => void;
  onSubscribed: (newTotal: number) => void;
}

type HomeResourceFilter = 'All' | 'Well-being' | 'Mental Health' | 'Kindness' | 'Growth';

function homeResourceThumbnail(item: ResourceItem) {
  const title = item.title.toLowerCase();
  if (title.includes('daily habits')) return resourceHabitsJournal;
  if (title.includes('grounding') || title.includes('breath')) return resourceGroundingMeditation;
  if (title.includes('mental health') || item.category === 'Mental Health') return resourceMentalHealthSupport;
  if (title.includes('kindness')) return resourceKindnessCommunity;
  if (title.includes('growth') || title.includes('nutrition')) return resourcePersonalGrowth;
  if (title.includes('dei') || title.includes('safety') || title.includes('belonging')) return resourceBelongingCommunity;
  return resourceHabitsJournal;
}

export function HomePageExact({
  episodes,
  sessions,
  resources,
  events,
  onNavigate,
  onOpenResource,
  onOpenSessionPlayer,
  onOpenRsvp,
  onOpenGuest,
  onSubscribed,
}: HomePageExactProps) {
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(episodes[0]?.id ?? '');
  const [isPlayingPodcast, setIsPlayingPodcast] = useState(false);
  const [sessionIndex, setSessionIndex] = useState(0);
  const sessionsTrackRef = useRef<HTMLDivElement | null>(null);
  const [resourceFilter, setResourceFilter] = useState<HomeResourceFilter>('All');

  // Newsletter banner form
  const [nlEmail, setNlEmail] = useState('');
  const [nlBusy, setNlBusy] = useState(false);
  const [nlSuccess, setNlSuccess] = useState('');
  const [nlError, setNlError] = useState('');

  const featuredEpisode = episodes.find((e) => e.id === activeEpisodeId) ?? episodes[0];
  const secondaryEpisodes = episodes.filter((e) => e.id !== featuredEpisode?.id).slice(0, 2);
  const currentSession = sessions[sessionIndex] ?? sessions[0];

  const selectAndSlideSession = (nextIdx: number) => {
    if (!sessions.length) return;
    const bounded = (nextIdx + sessions.length) % sessions.length;
    setSessionIndex(bounded);
    const track = sessionsTrackRef.current;
    const card = track?.children.item(bounded) as HTMLElement | null;
    if (track && card) {
      const targetLeft = card.offsetLeft - track.offsetLeft;
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  };

  const slideSessionsCarousel = (direction: -1 | 1) => {
    const track = sessionsTrackRef.current;
    if (!sessions.length) return;
    const nextIdx = (sessionIndex + direction + sessions.length) % sessions.length;
    setSessionIndex(nextIdx);
    if (track) {
      const card = track.children.item(nextIdx) as HTMLElement | null;
      if (card) {
        const targetLeft = card.offsetLeft - track.offsetLeft;
        track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }
  };
  const featuredEvent = events[0];
  const featuredEventDate = featuredEvent
    ? new Date(`${featuredEvent.session_date}T00:00:00Z`)
    : null;
  const featuredEventMonth = featuredEventDate
    ? featuredEventDate.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase()
    : 'DEC';
  const featuredEventDay = featuredEventDate
    ? featuredEventDate.getUTCDate().toString().padStart(2, '0')
    : '14';

  const filteredHomeResources = useMemo(() => {
    const mapped = resources.filter((item) => {
      if (resourceFilter === 'All') return true;
      if (resourceFilter === 'Well-being')
        return item.category === 'Toolkits' || item.title.toLowerCase().includes('happiness');
      if (resourceFilter === 'Mental Health') return item.category === 'Mental Health';
      if (resourceFilter === 'Kindness')
        return item.category === 'Workshops' || item.title.toLowerCase().includes('kindness');
      if (resourceFilter === 'Growth')
        return item.category === 'Nutrition' || item.title.toLowerCase().includes('growth');
      return true;
    });
    return mapped.slice(0, 6);
  }, [resources, resourceFilter]);

  const handleNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    setNlError('');
    setNlSuccess('');
    if (!nlEmail.trim()) {
      setNlError('Please enter your email address.');
      return;
    }
    setNlBusy(true);
    try {
      const res = await subscribeNewsletter({
        full_name: 'Tribe Friend',
        email: nlEmail.trim(),
      });
      onSubscribed(res.subscriberCount);
      setNlSuccess('Subscribed! Check your inbox for weekly insights.');
      setNlEmail('');
    } catch (err) {
      setNlError(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    } finally {
      setNlBusy(false);
    }
  };

  const formatMins = (secs: number) => `${Math.max(1, Math.round(secs / 60))} min`;

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION using Joyful Friends Community Banner + prominent swooshes & smooth wave */}
      <section className="relative mx-2 mt-2 overflow-hidden rounded-t-[24px] bg-[linear-gradient(108deg,#DFEEFF_0%,#EFF6FF_24%,#F7FAFF_44%,#6DBBFF_76%,#2B8DF8_100%)] pt-24 sm:mx-4 sm:mt-3 sm:pt-28">
        {/* Desktop Hero Asset Layer: offset cleanly below header bottom hairline so head never crosses header line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[30px] hidden lg:block"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 28px)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 28px)',
          }}
        >
          <div className="absolute inset-y-0 right-0 w-[84%] xl:w-[82%]">
            <TribeImage priority
              src={joyfulFriendsBanner}
              alt=""
              className="h-full w-full object-cover object-[74%_24%] xl:object-[right_24%]"
              style={{
                maskImage:
                  'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 16%, rgba(0,0,0,1) 24%)',
                WebkitMaskImage:
                  'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 16%, rgba(0,0,0,1) 24%)',
              }}
            />
          </div>
        </div>

        {/* Strict x < 40% Left & Bottom-Left Mist so text/buttons stay bright & readable with zero wash over people */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'radial-gradient(ellipse 21% 30% at 16% 84%, rgba(244,249,255,0.98) 0%, rgba(244,249,255,0.9) 55%, rgba(244,249,255,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(94deg, rgba(232,243,255,0.96) 0%, rgba(244,249,255,0.92) 22%, rgba(246,250,255,0.7) 31%, rgba(246,250,255,0) 40%)',
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-3 sm:gap-6 lg:min-h-[485px] lg:grid-cols-12 lg:gap-8 xl:min-h-[530px]">
            {/* Left Copy & Larger Buttons aligned cleanly with Logo & Pillar Cards */}
            <div className="pb-2 pt-2 sm:pb-20 sm:pt-4 lg:col-span-6 lg:pb-22 lg:pt-3">
              <div className="flex flex-col items-start gap-6 sm:gap-8">
                <h1 className="text-[2.8rem] font-extrabold leading-[1.02] tracking-tight text-[#081C44] sm:text-[4.15rem] sm:leading-[1.01] xl:text-[4.7rem]">
                  Happiness is
                  <br />
                  better when
                  <br />
                  <span className="relative inline-block text-[#0B5CF5]">
                    we share it.
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 320 22"
                      className="pointer-events-none absolute -bottom-3.5 left-0 w-[104%]"
                    >
                      <path
                        d="M2,13.5 C34,9.5 72,7.2 108,7.8 C110,7.9 110,9.5 107,10 C72,10.5 34,12.5 2,14.5 Z"
                        fill="#FACC15"
                      />
                      <path
                        d="M78,15.5 C132,10.5 225,8.2 308,12.2 C311,12.4 310,14.8 306,15.2 C226,12.6 135,14.2 81,18.2 C76,18.4 75,16.2 78,15.5 Z"
                        fill="#FACC15"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="mt-0 max-w-[520px] text-[16px] font-semibold leading-relaxed text-[#162E57] sm:text-[17.5px]">
                  A community spreading joy, nurturing well-being,
                  <br className="hidden sm:inline" /> and making the world a happier place.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-3 rounded-full bg-[#0B5CF5] px-7 py-3.5 text-[15.5px] font-bold text-white shadow-[0_6px_18px_rgba(11,92,245,0.36)] transition-colors duration-150 hover:bg-[#094BD0]"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0B5CF5]">
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  </span>
                  Explore the Tribe
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('home-podcast')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#6E9EF5] bg-white px-6 py-3.5 text-[15.5px] font-bold text-[#081C44] shadow-xs transition-colors hover:border-[#0B5CF5] hover:bg-blue-50/40"
                >
                  <Headphones className="h-4 w-4 text-[#081C44]" />
                  Listen to the Podcast
                </button>
              </div>
            </div>

            {/* Mobile/Tablet Visual Fallback (< lg) using Joyful Friends Community Banner */}
            <div className="relative -mx-3 overflow-hidden sm:-mx-6 lg:hidden">
              <TribeImage priority
                src={joyfulFriendsBanner}
                alt="Smiling members of The Happiness Tribe"
                className="ht-home-hero-image block h-72 w-full object-cover object-[76%_18%] sm:h-96"
              />
            </div>
          </div>
        </div>

        {/* Soft White Curved Wave Divider */}
        <div className="relative z-10 -mt-14 h-16 w-full sm:-mt-16 sm:h-20">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            shapeRendering="geometricPrecision"
            className="block h-full w-full"
          >
            <path
              d="M0,88 C360,22 1080,22 1440,94 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* 2. WHAT BRINGS US TOGETHER */}
      <section className="relative z-10 mt-4 bg-white pb-12 pt-1 sm:pb-14">
        <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <span className="h-[3px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#FAD046] to-[#F6B512] sm:w-44 lg:w-60" />
            <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-[1.95rem]">
              What brings us together
            </h2>
            <span className="h-[3px] w-14 rounded-full bg-gradient-to-l from-transparent via-[#74B1FA] to-[#0D60F3] sm:w-44 lg:w-60" />
          </div>

          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {/* Positive Well-Being: Crisp 5-Petal Lotus Flower */}
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="relative rounded-2xl bg-white px-6 pb-7 pt-14 text-center shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="absolute -top-2.5 left-1/2 inline-flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_24%,#1F7BFF_0%,#0B5CF5_56%,#0643C7_100%)] text-white shadow-[0_6px_18px_rgba(11,92,245,0.26)]">
                <svg aria-hidden="true" viewBox="6 5 36 36" className="h-10 w-10" fill="currentColor">
                  {/* Center tall petal */}
                  <path d="M24 9.5C20.5 14.8 19.2 20.6 19.8 26.8C21.2 28.1 22.6 28.9 24 29.2C25.4 28.9 26.8 28.1 28.2 26.8C28.8 20.6 27.5 14.8 24 9.5Z" />
                  {/* Inner left & right petals */}
                  <path d="M12.2 15.8C12.4 21.8 14.7 26.5 18.6 29.4C17.4 25.1 17.3 20.3 18.1 16.4C16 15.3 14 15.1 12.2 15.8Z" />
                  <path d="M35.8 15.8C34 15.1 32 15.3 29.9 16.4C30.7 20.3 30.6 25.1 29.4 29.4C33.3 26.5 35.6 21.8 35.8 15.8Z" />
                  {/* Outer sweeping left & right petals */}
                  <path d="M8.5 25.4C11.1 29.8 15.6 32.3 21.6 32.8C19 30.8 16.8 28.4 15.3 26.1C12.6 25.2 10.3 25 8.5 25.4Z" />
                  <path d="M39.5 25.4C37.7 25 35.4 25.2 32.7 26.1C31.2 28.4 29 30.8 26.4 32.8C32.4 32.3 36.9 29.8 39.5 25.4Z" />
                  {/* Subtle curved lotus base */}
                  <path d="M14.5 34.4C17.5 35.7 20.7 36.3 24 36.3C27.3 36.3 30.5 35.7 33.5 34.4C30.3 33.6 27.2 33.2 24 33.2C20.8 33.2 17.7 33.6 14.5 34.4Z" />
                </svg>
              </span>
              <h3 className="mt-1.5 text-[17px] font-extrabold text-[#081C44]">
                Positive Well-Being
              </h3>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#344B73]">
                Tools for a happier, healthier you.
              </p>
            </button>

            {/* Acts of Kindness: Bold Solid White Handshake with Cuffs */}
            <button
              type="button"
              onClick={() => onNavigate('community', 'kindness-tracker')}
              className="relative rounded-2xl bg-white px-6 pb-7 pt-14 text-center shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="absolute -top-2.5 left-1/2 inline-flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_24%,#FFDB4D_0%,#F6B819_56%,#E49A05_100%)] text-white shadow-[0_6px_18px_rgba(246,184,25,0.28)]">
                <svg
                  aria-hidden="true"
                  viewBox="5 6 38 38"
                  className="h-10 w-10"
                  fill="currentColor"
                >
                  {/* Left wrist cuff with button hole */}
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.2 22.8L12.1 15.3C12.6 14.6 13.5 14.4 14.2 14.9L16.3 16.3L11.2 24.4L9.2 26.2C8.4 26.7 7.4 26.4 6.9 25.6L6.6 25C6.2 24.3 6.5 23.4 7.2 22.8ZM10.4 21.8C10.9 21.8 11.4 21.4 11.4 20.8C11.4 20.3 10.9 19.8 10.4 19.8C9.8 19.8 9.4 20.3 9.4 20.8C9.4 21.4 9.8 21.8 10.4 21.8Z"
                  />
                  {/* Right wrist cuff with button hole */}
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M40.8 22.8L35.9 15.3C35.4 14.6 34.5 14.4 33.8 14.9L31.7 16.3L36.8 24.4L38.8 26.2C39.6 26.7 40.6 26.4 41.1 25.6L41.4 25C41.8 24.3 41.5 23.4 40.8 22.8ZM37.6 21.8C38.2 21.8 38.6 21.4 38.6 20.8C38.6 20.3 38.2 19.8 37.6 19.8C37.1 19.8 36.6 20.3 36.6 20.8C36.6 21.4 37.1 21.8 37.6 21.8Z"
                  />
                  {/* Upper clasped thumb & upper-right palm */}
                  <path d="M29.9 16.2C27.9 15 25.4 15.4 23.5 17L20.1 19.9C19.3 20.6 19.2 21.7 19.8 22.4C20.5 23.1 21.7 23.2 22.5 22.5L25.2 20.2C25.9 19.6 27 19.6 27.6 20.2L34.7 26.4L36.1 24.5L31.1 16.8C30.7 16.5 30.3 16.3 29.9 16.2Z" />
                  {/* Main palm & right-hand fingers */}
                  <path d="M17.2 17L12.6 24.5L15.1 26.9C15.9 25.7 17.5 25.7 18.4 26.7C19.1 25.8 20.6 25.9 21.4 26.9C22.2 26.2 23.4 26.4 24.1 27.3L26.7 29.8C27.4 30.4 28.4 30.4 29 29.8C29.6 29.2 29.6 28.2 29 27.6L26 24.7L27.1 23.6L30.8 27.1C31.5 27.7 32.5 27.7 33.1 27.1C33.4 26.8 33.5 26.5 33.6 26.1L26.9 21.2C26.5 20.9 25.9 20.9 25.5 21.2L23.1 23.3C21.8 24.4 19.8 24.3 18.7 23.1C17.6 21.8 17.7 19.9 18.9 18.7L22.3 15.8C20.6 15.4 18.7 15.8 17.2 17Z" />
                  {/* Left-side tucked fingertips */}
                  <path d="M16.1 27.9C15.6 28.4 15.6 29.3 16.1 29.8L16.7 30.4C17.2 30.9 18.1 30.9 18.6 30.4L19.1 29.9C19.6 29.4 19.6 28.5 19.1 28L18.5 27.4C18 26.9 17.1 26.9 16.6 27.4L16.1 27.9Z" />
                  <path d="M18.9 30.2C18.4 30.7 18.4 31.6 18.9 32.1L19.5 32.7C20 33.2 20.9 33.2 21.4 32.7L22.2 31.9C22.7 31.4 22.7 30.5 22.2 30L21.6 29.4C21.1 28.9 20.2 28.9 19.7 29.4L18.9 30.2Z" />
                  <path d="M21.9 32.3C21.4 32.8 21.4 33.7 21.9 34.2L22.4 34.7C22.9 35.2 23.8 35.2 24.3 34.7L25.4 33.6C25.9 33.1 25.9 32.2 25.4 31.7L24.8 31.1C24.3 30.6 23.4 30.6 22.9 31.1L21.9 32.3Z" />
                </svg>
              </span>
              <h3 className="mt-1.5 text-[17px] font-extrabold text-[#081C44]">
                Acts of Kindness
              </h3>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#344B73]">
                Small actions. Big impact.
              </p>
            </button>

            {/* Mental Health Awareness: Detailed Two-Hemisphere Brain & Brainstem */}
            <button
              type="button"
              onClick={() => onNavigate('podcast')}
              className="relative rounded-2xl bg-white px-6 pb-7 pt-14 text-center shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="absolute -top-2.5 left-1/2 inline-flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_24%,#1F7BFF_0%,#0B5CF5_56%,#0643C7_100%)] text-white shadow-[0_6px_18px_rgba(11,92,245,0.26)]">
                <svg
                  aria-hidden="true"
                  viewBox="7 7 34 34"
                  className="h-10 w-10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Left lobe */}
                  <path
                    d="M23.2 12.2C21.2 10 17.4 10.2 15.6 12.5C12.7 12.7 10.6 15.2 11 18.2C9.1 19.6 8.8 22.6 10.4 24.7C9.8 27.3 11.4 30.1 14.1 30.8C15.1 33.4 18.1 34.4 20.6 33.3C21.8 32.8 22.7 31.9 23.2 30.8V12.2Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  {/* Right lobe */}
                  <path
                    d="M24.8 12.2C26.8 10 30.6 10.2 32.4 12.5C35.3 12.7 37.4 15.2 37 18.2C38.9 19.6 39.2 22.6 37.6 24.7C38.2 27.3 36.6 30.1 33.9 30.8C32.9 33.4 29.9 34.4 27.4 33.3C26.2 32.8 25.3 31.9 24.8 30.8V12.2Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  {/* Central fissure & organic folds */}
                  <path d="M24 12V31.2" />
                  <path d="M16.2 16.4C18.1 15.8 19.9 16.8 20.2 18.6" />
                  <path d="M13.6 21.6C15.7 20.9 17.9 21.8 18.5 23.8" />
                  <path d="M15.8 27.4C17.8 26.8 19.7 27.7 20.1 29.4" />
                  <path d="M31.8 16.4C29.9 15.8 28.1 16.8 27.8 18.6" />
                  <path d="M34.4 21.6C32.3 20.9 30.1 21.8 29.5 23.8" />
                  <path d="M32.2 27.4C30.2 26.8 28.3 27.7 27.9 29.4" />
                  {/* Lower brainstem */}
                  <path
                    d="M21.8 33.5C21.9 36.1 23.2 38.4 25.4 38.9C27.2 39.3 28.6 37.9 28.4 36.1C28.2 34.8 27.4 33.9 26.8 33.4"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                </svg>
              </span>
              <h3 className="mt-1.5 text-[17px] font-extrabold text-[#081C44]">
                Mental Health Awareness
              </h3>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#344B73]">
                Talk. Learn. Thrive.
              </p>
            </button>

            {/* A Supportive Community: Solid White 3-Person Supportive Group */}
            <button
              type="button"
              onClick={() => onNavigate('about', 'dei-hub')}
              className="relative rounded-2xl bg-white px-6 pb-7 pt-14 text-center shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="absolute -top-2.5 left-1/2 inline-flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_24%,#FFDB4D_0%,#F6B819_56%,#E49A05_100%)] text-white shadow-[0_6px_18px_rgba(246,184,25,0.28)]">
                <svg
                  aria-hidden="true"
                  viewBox="8 7 32 32"
                  className="h-10 w-10"
                  fill="currentColor"
                >
                  {/* Left figure */}
                  <circle cx="16" cy="15.8" r="4.2" />
                  <path d="M10.4 34.4C10.4 27.5 13 22.4 17.1 22.4C19.4 22.4 21.1 23.9 22 26.4C20.2 27.6 19.1 30.4 19.1 34.4H10.4Z" />
                  {/* Right figure */}
                  <circle cx="32" cy="15.8" r="4.2" />
                  <path d="M37.6 34.4C37.6 27.5 35 22.4 30.9 22.4C28.6 22.4 26.9 23.9 26 26.4C27.8 27.6 28.9 30.4 28.9 34.4H37.6Z" />
                  {/* Center supportive figure */}
                  <circle cx="24" cy="20.4" r="3.6" />
                  <path d="M19.8 34.8C19.8 29.8 21.6 26.2 24 26.2C26.4 26.2 28.2 29.8 28.2 34.8H19.8Z" />
                </svg>
              </span>
              <h3 className="mt-1.5 text-[17px] font-extrabold text-[#081C44]">
                A Supportive Community
              </h3>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#344B73]">
                Together, we grow stronger.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 3. PODCAST HUB CONTAINER */}
      <section id="home-podcast" className="py-5 sm:py-7">
        <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#EBF3FD] p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <h2 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-[#081C44]">
                  Stories that inspire.
                  <br />
                  Conversations
                  <br />
                  <span className="text-[#0B5CF5]">that matter.</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Tune in to our podcast for real stories, practical tips and uplifting
                  conversations.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('podcast')}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0A2E6E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#082252]"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0A2E6E]">
                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                  </span>
                  Browse All Episodes
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {featuredEpisode && (
                <div className="lg:col-span-5">
                  <div className="relative min-h-[244px] overflow-hidden rounded-2xl bg-[#071838] text-white shadow-lg">
                    <TribeImage
                      src={featuredPodcastMic}
                      alt={featuredEpisode.title}
                      className="absolute inset-0 h-full w-full object-cover object-[72%_38%] opacity-95"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[linear-gradient(90deg,#051534_0%,rgba(6,22,56,0.93)_36%,rgba(8,29,70,0.68)_58%,rgba(196,149,102,0.16)_100%)]"
                    />

                    <div className="relative flex h-full min-h-[244px] flex-col justify-between p-6">
                      <div>
                        <span className="inline-block rounded-full bg-[#0B5CF5] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                          Featured Episode
                        </span>
                        <h3 className="mt-3 max-w-xs text-2xl font-extrabold leading-tight text-white">
                          {featuredEpisode.title}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium text-slate-200">
                          {featuredEpisode.topics.join(' • ')}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setIsPlayingPodcast((prev) => !prev)}
                          className="inline-flex items-center gap-3 text-left"
                        >
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0B5CF5] text-white shadow-md transition-transform hover:scale-105">
                            {isPlayingPodcast ? (
                              <Pause className="h-5 w-5 fill-current" />
                            ) : (
                              <Play className="ml-0.5 h-5 w-5 fill-current" />
                            )}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {isPlayingPodcast ? 'Playing' : 'Play Episode'} •{' '}
                            <span className="font-mono tabular-nums">
                              {formatMins(featuredEpisode.duration_seconds)}
                            </span>
                          </span>
                        </button>

                        <div
                          className="hidden items-center gap-[2px] rounded-full border border-white/15 bg-white/15 px-3 py-1.5 backdrop-blur-md sm:inline-flex"
                          aria-hidden="true"
                        >
                          {[
                            6, 9, 13, 8, 16, 11, 18, 14, 9, 17, 12, 7, 15, 19, 11, 8, 16, 13, 18,
                            10, 14, 7, 15, 11, 17, 9, 12, 6,
                          ].map((h, i) => (
                            <span
                              key={i}
                              className={`sound-wave-bar w-[2px] rounded-full bg-white ${
                                isPlayingPodcast ? 'sound-wave-bar-playing' : ''
                              }`}
                              style={{
                                height: `${h}px`,
                                animationDelay: `${(i % 9) * -0.14}s`,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 lg:col-span-4">
                {secondaryEpisodes.map((ep, idx) => (
                  <div
                    key={ep.id}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-white p-2 pr-4 shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-[88px] w-[112px] shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-[96px] sm:w-[126px]">
                        <TribeImage
                          src={idx === 0 ? teamMissKimPortrait : teamDrRastafarPortrait}
                          alt={ep.title}
                          className={`h-full w-full object-cover ${
                            idx === 0
                              ? 'scale-[1.45] object-[50%_38%]'
                              : 'scale-[1.42] object-[50%_35%]'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="line-clamp-2 text-[14px] font-bold leading-snug text-[#081C44]">
                          {ep.title}
                        </h4>
                        <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-slate-500 tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {formatMins(ep.duration_seconds)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Play ${ep.title}`}
                      onClick={() => {
                        setActiveEpisodeId(ep.id);
                        setIsPlayingPodcast(true);
                      }}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B5CF5] text-white shadow-sm transition-colors hover:bg-[#094BD0]"
                    >
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SUNDAY SESSIONS DARK ROYAL BLUE BANNER */}
      {currentSession && (
        <section className="py-4 sm:py-5">
          <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-gradient-to-r from-[#062356] via-[#0B3986] to-[#0A2E70] p-5 text-white shadow-[0_22px_60px_rgba(4,25,68,0.28)] ring-1 ring-white/20 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-5">
                  <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    Sunday Sessions
                  </h2>
                  <p className="mt-3 max-w-[38rem] text-base leading-relaxed text-blue-100 sm:text-lg">
                    {currentSession.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenSessionPlayer(currentSession)}
                      className="inline-flex items-center gap-2 rounded-full border-0 bg-[#F6C33B] px-5 py-3 text-sm font-bold text-[#081C44] shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#FFD34F] hover:shadow-[0_14px_30px_rgba(0,0,0,0.34)]"
                    >
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#081C44] text-white">
                        <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                      </span>
                      Watch Now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {sessions.length > 1 && (
                    <div className="mt-5 min-w-0">
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-wide text-blue-50">More Sunday Sessions</p>
                        <div className="flex shrink-0 items-center gap-1">
                          {sessions.map((session, idx) => (
                            <button
                              key={session.id}
                              type="button"
                              aria-label={`Show ${session.title}`}
                              onClick={() => selectAndSlideSession(idx)}
                              className={`h-1 rounded-full transition-all ${idx === sessionIndex ? 'w-4 bg-[#F6C33B]' : 'w-1 bg-white/35 hover:bg-white/70'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <div
                        ref={sessionsTrackRef}
                        className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      >
                        {sessions.map((session, idx) => {
                          const isActive = idx === sessionIndex;
                          return (
                            <button
                              key={session.id}
                              type="button"
                              aria-label={`Show ${session.title}`}
                              aria-pressed={isActive}
                              onClick={() => selectAndSlideSession(idx)}
                              className={`group w-[155px] shrink-0 snap-start overflow-hidden rounded-xl border text-left backdrop-blur-xl transition-all duration-200 sm:w-[175px] lg:w-[160px] xl:w-[180px] ${isActive ? 'border-white/45 bg-[#174A8A]/95 shadow-[0_12px_28px_rgba(0,0,0,0.3)] ring-1 ring-white/25' : 'border-white/20 bg-[#0A2E70]/90 shadow-[0_8px_20px_rgba(0,0,0,0.2)] hover:border-white/40 hover:bg-[#174A8A]/95 hover:shadow-[0_12px_26px_rgba(0,0,0,0.28)]'}`}
                            >
                              <span className="relative block aspect-video overflow-hidden bg-slate-900">
                                <TribeImage
                                  src={session.thumbnail_url}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                />
                                <span className="absolute inset-0 bg-gradient-to-t from-[#051B44]/70 via-transparent to-transparent" />
                                <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 font-mono text-[9px] font-semibold text-white tabular-nums">
                                  {session.duration_label}
                                </span>
                              </span>
                              <span className="block border-t border-white/10 bg-[#062356]/90 p-2.5 backdrop-blur-xl">
                                <span className="line-clamp-2 block min-h-[2rem] text-[11px] font-bold leading-snug text-white">{session.title}</span>
                                <span className="mt-1 block truncate text-[10px] text-blue-100/90">
                                  {session.host_name}{session.guest_name ? ` · ${session.guest_name}` : ''}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <div className="relative overflow-hidden rounded-2xl border border-white/25 bg-slate-900 shadow-[0_22px_50px_rgba(0,0,0,0.34)]">
                    <TribeImage
                      src={currentSession.thumbnail_url}
                      alt={currentSession.title}
                      referrerPolicy="no-referrer"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#062356]/80 via-transparent to-transparent" />
                    <button
                      type="button"
                      onClick={() => onOpenSessionPlayer(currentSession)}
                      aria-label={`Watch ${currentSession.title}`}
                      className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B5CF5]/95 text-white shadow-xl ring-3 ring-white/30 transition-transform hover:scale-105"
                    >
                      <Play className="ml-1 h-5 w-5 fill-current" />
                    </button>
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white/90">
                      <span className="truncate">{currentSession.title}</span>
                      <span className="font-mono tabular-nums">{currentSession.duration_label}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
            <div className="mt-6 border-t border-white/20" />
          </div>
        </section>
      )}

      {/* 5. RESOURCE LIBRARY */}
      <section className="bg-white py-12 sm:py-14">
        <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-4">
            <span className="hidden h-[3px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#74B1FA] to-[#0D60F3] sm:block sm:w-44 lg:w-60" />
            <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
              Resource Library
            </h2>
            <span className="hidden h-[3px] w-14 rounded-full bg-gradient-to-l from-transparent via-[#74B1FA] to-[#0D60F3] sm:block sm:w-44 lg:w-60" />
          </div>
          <p className="mt-3 text-center text-sm text-slate-600">
            Explore helpful resources to support your journey.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {(['All', 'Well-being', 'Mental Health', 'Kindness', 'Growth'] as const).map((tab) => {
              const active = resourceFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setResourceFilter(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0A4CA8] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredHomeResources.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_0_8px_rgba(15,45,105,0.12),0_4px_18px_rgba(15,45,105,0.10),0_12px_30px_rgba(15,45,105,0.08)]"
              >
                <div>
                  <div className="aspect-[16/5] w-full overflow-hidden bg-slate-100">
                    <TribeImage
                      src={homeResourceThumbnail(item)}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: 'center' }}
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold leading-snug text-[#081C44]">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => onOpenResource(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5CF5] hover:underline"
                  >
                    Read More
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. UPCOMING EVENTS + BE A GUEST */}
      <section className="bg-white py-2 sm:py-3">
        <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(150px,0.8fr)_minmax(350px,1.7fr)_minmax(300px,1.5fr)] lg:gap-4 xl:gap-5 2xl:gap-6">
            <div className="flex flex-col justify-center px-3 py-2 lg:px-4 lg:py-0 2xl:px-6">
              <h2 className="text-[17px] font-extrabold leading-tight tracking-tight text-[#081C44] lg:text-xl 2xl:text-2xl">
                Upcoming Events
              </h2>
              <p className="mt-1.5 max-w-[190px] text-xs leading-[1.35] text-[#263957] lg:max-w-[230px] lg:text-sm 2xl:max-w-[270px] 2xl:text-base">
                Join our live sessions, workshops and community events.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="mt-3 inline-flex h-8 w-fit items-center gap-1 rounded-full bg-[#0B5CF5] px-3 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-[#094BD0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 lg:mt-5 lg:h-10 lg:gap-1.5 lg:px-4 lg:text-xs 2xl:mt-6 2xl:h-12 2xl:px-5 2xl:text-sm"
              >
                View Calendar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {featuredEvent && (
              <div className="h-[142px] rounded-[17px] border border-[#E6EEF9] bg-white p-3 shadow-[0_5px_18px_rgba(31,76,136,0.12)] lg:h-[190px] lg:rounded-[20px] lg:p-4 2xl:h-[220px] 2xl:rounded-[24px] 2xl:p-5">
                <div className="grid h-full grid-cols-[minmax(118px,40%)_minmax(0,1fr)] items-center gap-3 lg:grid-cols-[minmax(130px,40%)_minmax(0,1fr)] lg:gap-4 2xl:grid-cols-[minmax(180px,42%)_minmax(0,1fr)] 2xl:gap-5">
                  <TribeImage
                    src={upcomingEventWellbeing}
                    alt="Woman taking a peaceful moment outdoors"
                    className="h-[112px] w-full rounded-[9px] object-cover lg:h-[150px] lg:rounded-xl 2xl:h-[180px] 2xl:rounded-2xl"
                  />

                  <div className="flex h-full min-w-0 flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-start gap-2">
                        <div className="flex h-[34px] w-[34px] shrink-0 flex-col items-center justify-center rounded-[8px] border border-[#D7E1F0] bg-white text-center shadow-[0_1px_4px_rgba(22,55,100,0.12)] xl:h-10 xl:w-10 xl:rounded-[10px] 2xl:h-12 2xl:w-12 2xl:rounded-xl">
                          <span className="text-[8px] font-extrabold leading-none text-[#12336C] xl:text-[10px] 2xl:text-xs">{featuredEventMonth}</span>
                          <span className="mt-0.5 font-mono text-[13px] font-extrabold leading-none text-[#081C44] tabular-nums xl:text-base 2xl:text-lg">{featuredEventDay}</span>
                        </div>
                        <h3 className="min-w-0 pt-0.5 text-[14px] font-extrabold leading-[1.12] text-[#081C44] xl:text-lg 2xl:text-xl">
                          {featuredEvent.title}
                        </h3>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium leading-none text-[#53647E] xl:mt-3 xl:gap-x-5 xl:text-xs 2xl:mt-4 2xl:gap-x-6 2xl:text-sm">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#506582] xl:h-4 xl:w-4 2xl:h-5 2xl:w-5" />
                          {featuredEvent.start_time} {featuredEvent.timezone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#506582] xl:h-4 xl:w-4 2xl:h-5 2xl:w-5" />
                          {featuredEvent.location_or_link}
                        </span>
                      </div>

                      <p className="mt-2 text-[11px] leading-[1.25] text-[#586A83] xl:mt-3 xl:text-sm 2xl:mt-4 2xl:text-base">
                        Practical tools for a calmer, happier you.
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onOpenRsvp(featuredEvent)}
                        className="inline-flex h-[26px] items-center gap-1 rounded-full bg-[#0B5CF5] px-2.5 text-[10px] font-bold text-white transition-colors hover:bg-[#094BD0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 xl:h-9 xl:gap-1.5 xl:px-4 xl:text-xs 2xl:h-11 2xl:gap-2 2xl:px-5 2xl:text-sm"
                      >
                        RSVP Now
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

              <div className="relative flex h-[142px] min-w-0 overflow-hidden rounded-[17px] bg-[linear-gradient(112deg,#D9E9FF_0%,#B6D7FF_52%,#86BBFF_100%)] shadow-[0_5px_18px_rgba(31,76,136,0.1)] lg:h-[190px] lg:rounded-[20px] 2xl:h-[220px] 2xl:rounded-[24px]">
              <div className="relative z-10 flex w-[calc(100%-130px)] flex-col justify-between px-[22px] py-[17px] sm:w-[calc(100%-144px)] lg:w-[calc(100%-180px)] lg:px-6 lg:py-5 2xl:w-[calc(100%-240px)] 2xl:px-8 2xl:py-6">
                <div>
                  <h3 className="text-[18px] font-extrabold leading-tight text-[#081C44] xl:text-2xl 2xl:text-3xl">Be a Guest</h3>
                  <p className="mt-1.5 max-w-[225px] text-[11px] leading-[1.35] text-[#17365F] xl:mt-2.5 xl:max-w-[320px] xl:text-sm 2xl:mt-3 2xl:max-w-[360px] 2xl:text-base">
                    Share your expertise, inspire our community, and be part of the tribe.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => featuredEvent && onOpenGuest(featuredEvent)}
                  disabled={!featuredEvent}
                  className="inline-flex h-[32px] w-fit items-center gap-1.5 rounded-full bg-[#081C44] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#061530] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:cursor-not-allowed xl:h-10 xl:gap-2 xl:px-4 xl:text-xs 2xl:h-12 2xl:gap-2.5 2xl:px-5 2xl:text-sm"
                >
                  Apply to Be a Guest
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <TribeImage
                src={guestMicrophoneBlue}
                alt="Studio microphone under blue light"
                className="absolute inset-y-0 right-0 h-full w-[130px] object-cover object-[center_42%] sm:w-[144px] lg:w-[170px] 2xl:w-[210px]"
              />
            </div>
          </div>
        </div>
      </section>

      <LiveCalendarSection events={events} onNavigate={onNavigate} onOpenRsvp={onOpenRsvp} />

      {/* 8. 2027 HAPPINESS GOALS */}
      <HappinessGoalsSection />

      {/* 9. NEWSLETTER BANNER: MAKE HAPPINESS CONTAGIOUS */}
      <section className="relative isolate border-t border-white/25 bg-[linear-gradient(90deg,#041B44_0%,#041B44_58%,#0A3591_80%,#0B4FD0_100%)] text-white">
        <div className="relative min-h-[84px] min-[1200px]:min-h-[132px]">
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-full max-w-[1640px] -translate-x-1/2">
            <D3Earth />
          </div>
          <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 min-[861px]:px-0 min-[1200px]:px-10">
            <div className="relative z-10 grid grid-cols-1 items-center gap-3 px-1 pb-6 min-[861px]:min-h-[84px] min-[861px]:grid-cols-[270px_minmax(0,1fr)_minmax(240px,300px)] min-[861px]:gap-[18px] min-[861px]:pb-0 min-[861px]:pl-0 min-[861px]:pr-6 min-[861px]:py-3 min-[1200px]:min-h-[132px] min-[1200px]:grid-cols-[380px_minmax(0,1fr)_440px] min-[1200px]:gap-5 min-[1200px]:pr-0">
              <div className="h-[142px] min-[861px]:hidden" aria-hidden="true" />
              <div className="hidden min-[861px]:block" aria-hidden="true" />

              <div className="min-w-0 text-center">
                <div className="flex flex-col items-center gap-5">
                  <h2 className="text-[22px] font-extrabold leading-[1.1] tracking-tight text-white sm:text-[27px] min-[1200px]:text-[30px]">
                    Make happiness contagious.
                  </h2>
                  <p className="text-[13px] font-medium leading-[1.4] text-[#E4EDFF] sm:text-sm min-[1200px]:text-[15px]">
                    Join our newsletter for weekly insights, resources and good vibes.
                  </p>
                </div>
              </div>

              <div className="min-w-0">
                <form
                  onSubmit={handleNewsletter}
                  className="flex w-full items-center gap-2 rounded-full bg-white py-1.5 pl-5 pr-1.5 shadow-[0_6px_22px_rgba(0,12,60,0.35)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#FFC61A] min-[1200px]:py-2 min-[1200px]:pl-6 min-[1200px]:pr-2"
                >
                  <input
                    type="email"
                    required
                    value={nlEmail}
                    onChange={(e) => setNlEmail(e.target.value)}
                    placeholder="Your email address..."
                    aria-label="Email address for weekly newsletter"
                    className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-[#1B2A52] placeholder:text-[#6F7A99] focus:outline-none min-[1200px]:py-3.5"
                  />
                  <button
                    type="submit"
                    disabled={nlBusy}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FFC61A] px-4 py-3 text-[13px] font-bold leading-none text-[#10204D] transition-transform hover:-translate-y-px hover:bg-[#FFD23F] disabled:opacity-60 sm:px-5 min-[1200px]:py-3.5"
                  >
                    {nlBusy ? 'Joining...' : 'Subscribe'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
                {nlError && <p className="mt-2 text-xs text-amber-200">{nlError}</p>}
                {nlSuccess && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    {nlSuccess}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      <TeamSupportPopup />
    </div>
  );
}
