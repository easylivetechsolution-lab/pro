import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Pause,
  Play,
  X,
} from 'lucide-react-tribe';
import { Navbar, type AppRoute, type NavbarSearchItem } from './components/Navbar.tsx';
import { HomePageExact } from './components/HomePageExact.tsx';
import { SundaySessionsCarousel } from './components/SundaySessionsCarousel.tsx';
import { PodcastHub } from './components/PodcastHub.tsx';
import { IdentityAndTeam } from './components/IdentityAndTeam.tsx';
import { ResourceLibrary } from './components/ResourceLibrary.tsx';
import { CommunityHub } from './components/CommunityHub.tsx';
import { EventsAndGuestHub } from './components/EventsAndGuestHub.tsx';
import { ContentPageHero } from './components/ContentPageHero.tsx';
import { podcastPageImage } from './components/pageImages.ts';
import { CreatorCmsStudio } from './components/CreatorCmsStudio.tsx';
import { Footer } from './components/Footer.tsx';
import { FullScreenVideoEngine } from './components/FullScreenVideoEngine.tsx';
import {
  fetchTribeBundle,
  registerEventRsvp,
  submitGuestApplication,
  subscribeNewsletter,
} from './services/tribeApi.ts';
import type {
  GuestApplication,
  GuestSlotTier,
  ResourceItem,
  SundaySession,
  TribeBundle,
  TribeEvent,
} from './types/tribe.ts';
import { INITIAL_TRIBE_DATA } from './data/seedData.ts';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [data, setData] = useState<TribeBundle | null>(INITIAL_TRIBE_DATA);

  // Global Join Modal
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinName, setJoinName] = useState('');
  const [joinEmail, setJoinEmail] = useState('');
  const [joinCity, setJoinCity] = useState('');
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinDone, setJoinDone] = useState('');
  const [joinError, setJoinError] = useState('');

  // Homepage Quick Modals (Resource Preview, Sunday Session Player, Event RSVP, Be a Guest)
  const [modalResource, setModalResource] = useState<ResourceItem | null>(null);
  const [modalSession, setModalSession] = useState<SundaySession | null>(null);

  const [modalRsvpEvent, setModalRsvpEvent] = useState<TribeEvent | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpSubscribe, setRsvpSubscribe] = useState(true);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [rsvpDone, setRsvpDone] = useState('');
  const [rsvpError, setRsvpError] = useState('');

  const [modalGuestEvent, setModalGuestEvent] = useState<TribeEvent | null>(null);
  const [guestStep, setGuestStep] = useState<1 | 2 | 3>(1);
  const [guestForm, setGuestForm] = useState({
    applicant_name: '',
    applicant_email: '',
    topic_title: '',
    topic_proposal: '',
    speaker_bio: '',
    slot_tier: 'community_free' as GuestSlotTier,
  });
  const [guestBusy, setGuestBusy] = useState(false);
  const [guestError, setGuestError] = useState('');
  const [guestApp, setGuestApp] = useState<GuestApplication | null>(null);

  const loadData = async () => {
    try {
      const bundle = await fetchTribeBundle();
      setData(bundle);
    } catch (err) {
      console.warn('Unable to refresh Happiness Tribe content; showing bundled content.', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleNavigate = (nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const searchItems = useMemo<NavbarSearchItem[]>(() => {
    if (!data) return [];
    const items: NavbarSearchItem[] = [];

    for (const ep of data.episodes) {
      items.push({
        type: 'Podcast',
        title: ep.title,
        subtitle: `${ep.host_name} · ${ep.topics.join(', ')}`,
        route: 'podcast',
      });
    }
    for (const res of data.resources) {
      items.push({
        type: 'Resource',
        title: res.title,
        subtitle: `${res.category} · ${res.format}`,
        route: 'resources',
      });
    }
    for (const ev of data.events) {
      items.push({
        type: 'Event',
        title: ev.title,
        subtitle: `${ev.session_date} · ${ev.location_or_link}`,
        route: 'events',
      });
    }
    for (const opp of data.opportunities) {
      items.push({
        type: 'Opportunity',
        title: opp.title,
        subtitle: `${opp.category} · ${opp.organization}`,
        route: 'community',
      });
    }
    return items;
  }, [data]);

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setJoinError('');
    setJoinDone('');
    setJoinBusy(true);
    try {
      const res = await subscribeNewsletter({
        full_name: joinName.trim(),
        email: joinEmail.trim(),
        city: joinCity.trim(),
      });
      setJoinDone(res.message);
      setData((prev) =>
        prev
          ? {
              ...prev,
              stats: {
                ...prev.stats,
                memberCount: prev.stats.memberCount + 1,
                newsletterSubscribers: res.subscriberCount,
              },
            }
          : prev
      );
      setJoinName('');
      setJoinEmail('');
      setJoinCity('');
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Unable to join right now.');
    } finally {
      setJoinBusy(false);
    }
  };

  const handleQuickRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!modalRsvpEvent) return;
    setRsvpError('');
    setRsvpBusy(true);
    try {
      const res = await registerEventRsvp({
        event_id: modalRsvpEvent.id,
        attendee_name: rsvpName.trim(),
        attendee_email: rsvpEmail.trim(),
        subscribe_newsletter: rsvpSubscribe,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              events: prev.events.map((ev) =>
                ev.id === modalRsvpEvent.id ? { ...ev, rsvp_count: res.rsvp_count } : ev
              ),
            }
          : prev
      );
      setRsvpDone(
        res.registration.status === 'waitlisted'
          ? `You are on the waitlist for ${modalRsvpEvent.title}.`
          : `Seat confirmed for ${modalRsvpEvent.title}!`
      );
      setRsvpName('');
      setRsvpEmail('');
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Unable to complete RSVP.');
    } finally {
      setRsvpBusy(false);
    }
  };

  const handleQuickGuestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!modalGuestEvent) return;
    setGuestError('');
    setGuestBusy(true);
    try {
      const res = await submitGuestApplication({
        event_id: modalGuestEvent.id,
        ...guestForm,
      });
      setGuestApp(res.application);
      setGuestStep(3);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Unable to submit proposal.');
    } finally {
      setGuestBusy(false);
    }
  };

  const handleDownloadResource = (item: ResourceItem) => {
    const markdown = [
      `# ${item.title}`,
      `${item.category} · ${item.format} · ${item.read_or_duration}`,
      '',
      item.description,
      '',
      '## Key Steps',
      ...item.preview_steps,
    ].join('\n');
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#0A2540]">The Happiness Tribe</h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not load community content right now.
          </p>
          <button
            type="button"
            onClick={loadData}
            className="mt-5 rounded-full bg-[#1466F5] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-clip bg-white text-[#0A2540]">
      <Navbar
        activeRoute={route}
        onNavigate={handleNavigate}
        searchItems={searchItems}
        onJoinClick={() => {
          setJoinDone('');
          setJoinError('');
          setShowJoinModal(true);
        }}
      />

      <main className="min-w-0 w-full flex-1 overflow-x-clip">
        {route === 'home' && (
          <HomePageExact
            episodes={data.episodes}
            sessions={data.sunday_sessions}
            resources={data.resources}
            events={data.events}
            onNavigate={handleNavigate}
            onOpenResource={(item) => setModalResource(item)}
            onOpenSessionPlayer={(session) => {
              setModalSession(session);
            }}
            onOpenRsvp={(ev) => {
              setModalRsvpEvent(ev);
              setRsvpDone('');
              setRsvpError('');
            }}
            onOpenGuest={(ev) => {
              setModalGuestEvent(ev);
              setGuestStep(1);
              setGuestApp(null);
              setGuestError('');
            }}
            onSubscribed={(newTotal) =>
              setData((prev) =>
                prev ? { ...prev, stats: { ...prev.stats, newsletterSubscribers: newTotal } } : prev
              )
            }
          />
        )}

        {route === 'about' && (
          <IdentityAndTeam
            teamMembers={data.team_members}
            deiPledgeCount={data.stats.deiPledgeCount}
            onPledgeSigned={(newCount) =>
              setData((prev) =>
                prev ? { ...prev, stats: { ...prev.stats, deiPledgeCount: newCount } } : prev
              )
            }
          />
        )}

        {route === 'podcast' && (
          <div className="ht-subpage ht-podcast-page">
            <ContentPageHero
              kicker="Podcast & Sunday Sessions"
              title="Real conversations for everyday well-being."
              description="Listen to thoughtful conversations about joy, resilience, and connection."
              image={podcastPageImage}
              imageAlt="A microphone ready for a Happiness Tribe conversation"
              actionLabel="Browse the podcast"
              onAction={() => document.getElementById('podcast-hub')?.scrollIntoView({ behavior: 'smooth' })}
            />
            <SundaySessionsCarousel
              sessions={data.sunday_sessions}
              onAskLiveQuestion={() => handleNavigate('events', 'live-qa')}
              onOpenSession={setModalSession}
            />
            <PodcastHub
              episodes={data.episodes}
              onOpenStudio={() => handleNavigate('publisher')}
            />
          </div>
        )}

        {route === 'resources' && (
          <ResourceLibrary resources={data.resources} articles={data.articles} />
        )}

        {route === 'community' && (
          <CommunityHub
            kindnessActivities={data.kindness_activities}
            opportunities={data.opportunities}
            newsletters={data.newsletters}
            kindnessTotal={data.stats.kindnessCount}
            subscriberTotal={data.stats.newsletterSubscribers}
            onKindnessAdded={(activity, total) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      kindness_activities: [activity, ...prev.kindness_activities],
                      stats: { ...prev.stats, kindnessCount: total },
                    }
                  : prev
              )
            }
            onKindnessCheered={(id, cheersCount) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      kindness_activities: prev.kindness_activities.map((k) =>
                        k.id === id ? { ...k, cheers_count: cheersCount } : k
                      ),
                    }
                  : prev
              )
            }
            onOpportunityAdded={(opp) =>
              setData((prev) =>
                prev ? { ...prev, opportunities: [opp, ...prev.opportunities] } : prev
              )
            }
            onSubscribed={(newTotal) =>
              setData((prev) =>
                prev ? { ...prev, stats: { ...prev.stats, newsletterSubscribers: newTotal } } : prev
              )
            }
          />
        )}

        {route === 'events' && (
          <EventsAndGuestHub
            events={data.events}
            questions={data.session_questions}
            onRsvpUpdated={(eventId, newCount) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      events: prev.events.map((e) =>
                        e.id === eventId ? { ...e, rsvp_count: newCount } : e
                      ),
                    }
                  : prev
              )
            }
            onQuestionAdded={(q) =>
              setData((prev) =>
                prev ? { ...prev, session_questions: [q, ...prev.session_questions] } : prev
              )
            }
            onQuestionUpvoted={(id, upvotes) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      session_questions: prev.session_questions.map((q) =>
                        q.id === id ? { ...q, upvotes } : q
                      ),
                    }
                  : prev
              )
            }
          />
        )}

        {route === 'publisher' && (
          <CreatorCmsStudio
            onIngested={(res) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      episodes: [res.episode, ...prev.episodes],
                      sunday_sessions: [res.sundaySession, ...prev.sunday_sessions],
                    }
                  : prev
              )
            }
            onArticlePublished={(article) =>
              setData((prev) =>
                prev ? { ...prev, articles: [article, ...prev.articles] } : prev
              )
            }
            onResourcePublished={(resource) =>
              setData((prev) =>
                prev ? { ...prev, resources: [resource, ...prev.resources] } : prev
              )
            }
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Sunday Session Interactive Full Screen Video Engine Modal */}
      {modalSession && (
        <FullScreenVideoEngine
          session={modalSession}
          isOpen={Boolean(modalSession)}
          onClose={() => setModalSession(null)}
        />
      )}

      {/* Resource Preview Modal */}
      {modalResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={modalResource.title}
        >
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1466F5]">
                  {modalResource.category} · {modalResource.format}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0A2540]">
                  {modalResource.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close resource preview"
                onClick={() => setModalResource(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {modalResource.description}
            </p>
            <div className="mt-5 rounded-xl border border-slate-200 bg-[#F4F8FF] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2540]">
                Inside This Guide
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {modalResource.preview_steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalResource(null)}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadResource(modalResource)}
                className="inline-flex items-center gap-2 rounded-full bg-[#1466F5] px-5 py-2 text-sm font-semibold text-white"
              >
                <Download className="h-4 w-4" />
                Download Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Event RSVP Modal */}
      {modalRsvpEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Event RSVP"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#1466F5]">
                  {modalRsvpEvent.session_date} · {modalRsvpEvent.start_time}{' '}
                  {modalRsvpEvent.timezone}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0A2540]">Reserve Your Seat</h3>
                <p className="mt-1 text-xs text-slate-600">{modalRsvpEvent.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close RSVP"
                onClick={() => setModalRsvpEvent(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {rsvpDone ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <Check className="h-4 w-4 text-emerald-700" />
                  <span>{rsvpDone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setModalRsvpEvent(null)}
                  className="w-full rounded-full bg-[#1466F5] py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuickRsvp} className="mt-5 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Email Address</label>
                  <input
                    type="email"
                    required
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 pt-1 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={rsvpSubscribe}
                    onChange={(e) => setRsvpSubscribe(e.target.checked)}
                    className="h-4 w-4 accent-[#1466F5]"
                  />
                  <span>Send me weekly Sunday Session takeaways &amp; resources</span>
                </label>
                {rsvpError && <p className="text-xs text-red-700">{rsvpError}</p>}
                <button
                  type="submit"
                  disabled={rsvpBusy}
                  className="w-full rounded-full bg-[#1466F5] py-2.5 text-sm font-semibold text-white"
                >
                  {rsvpBusy ? 'Confirming...' : 'Confirm Free RSVP'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Quick Be a Guest Modal */}
      {modalGuestEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Apply to Be a Guest"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#1466F5]">
                  Be a Guest · Step {guestStep} of 3
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#0A2540]">
                  Apply to Be a Guest
                </h3>
                <p className="mt-1 text-xs text-slate-600">{modalGuestEvent.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close guest application"
                onClick={() => setModalGuestEvent(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {guestStep === 1 && (
              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Your Name</label>
                    <input
                      type="text"
                      required
                      value={guestForm.applicant_name}
                      onChange={(e) =>
                        setGuestForm({ ...guestForm, applicant_name: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Email</label>
                    <input
                      type="email"
                      required
                      value={guestForm.applicant_email}
                      onChange={(e) =>
                        setGuestForm({ ...guestForm, applicant_email: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Topic Title</label>
                  <input
                    type="text"
                    required
                    value={guestForm.topic_title}
                    onChange={(e) => setGuestForm({ ...guestForm, topic_title: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Topic Proposal</label>
                  <textarea
                    rows={3}
                    required
                    value={guestForm.topic_proposal}
                    onChange={(e) =>
                      setGuestForm({ ...guestForm, topic_proposal: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {guestError && <p className="text-xs text-red-700">{guestError}</p>}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !guestForm.applicant_name.trim() ||
                        !guestForm.applicant_email.trim() ||
                        !guestForm.topic_title.trim() ||
                        !guestForm.topic_proposal.trim()
                      ) {
                        setGuestError('Please complete all required fields.');
                        return;
                      }
                      setGuestError('');
                      setGuestStep(2);
                    }}
                    className="rounded-full bg-[#1466F5] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Select Speaking Slot →
                  </button>
                </div>
              </div>
            )}

            {guestStep === 2 && (
              <form onSubmit={handleQuickGuestSubmit} className="mt-5 space-y-3">
                {(
                  [
                    ['community_free', 'Community Guest Story', 0, '15-minute reflection slot'],
                    ['featured_workshop', 'Featured Workshop Slot', 75, '30-minute co-hosted slot'],
                    ['sponsored_spotlight', 'Sponsored Wellness Spotlight', 180, 'Full spotlight + newsletter'],
                  ] as const
                ).map(([tier, label, price, desc]) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setGuestForm({ ...guestForm, slot_tier: tier })}
                    className={`flex w-full items-center justify-between rounded-xl border p-4 text-left ${
                      guestForm.slot_tier === tier
                        ? 'border-[#1466F5] bg-blue-50/50'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0A2540]">{label}</p>
                      <p className="text-xs text-slate-600">{desc}</p>
                    </div>
                    <span className="font-mono text-sm font-bold">
                      {price === 0 ? 'Free' : `$${price}`}
                    </span>
                  </button>
                ))}
                {guestForm.slot_tier !== 'community_free' && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                    The listed fee is not collected here. Applications are reviewed first; payment and calendar sync can be completed after the team connects those services.
                  </div>
                )}
                {guestError && <p className="text-xs text-red-700">{guestError}</p>}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setGuestStep(1)}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={guestBusy}
                    className="rounded-full bg-[#1466F5] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    {guestBusy ? 'Submitting...' : 'Submit application'}
                  </button>
                </div>
              </form>
            )}

            {guestStep === 3 && guestApp && (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                  <div className="flex items-center gap-2 font-bold">
                    <Check className="h-4 w-4 text-emerald-700" />
                    Application received · Pending review
                  </div>
                  <p className="mt-1 text-xs">
                    {guestApp.topic_title} by {guestApp.applicant_name} was submitted for{' '}
                    {modalGuestEvent.title}. The team will review the application. Paid slots are not charged until an approved payment provider is connected.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalGuestEvent(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1466F5] py-2.5 text-sm font-semibold text-white"
                >
                  <Calendar className="h-4 w-4" />
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Join the Tribe Modal */}
      {showJoinModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Join The Happiness Tribe"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/The%20Happiness%20Tribe%20Globe%20Emblem.png"
                  alt="The Happiness Tribe"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 object-contain"
                />
                <div>
                  <h3 className="text-2xl font-extrabold text-[#0A2540]">Join the Tribe</h3>
                  <p className="text-xs text-slate-600">
                    Weekly Sunday Sessions, workshops &amp; kindness updates
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowJoinModal(false)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {joinDone ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{joinDone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="w-full rounded-full bg-[#1466F5] py-2.5 text-sm font-semibold text-white"
                >
                  Continue Exploring
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="mt-5 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Email Address</label>
                  <input
                    type="email"
                    required
                    value={joinEmail}
                    onChange={(e) => setJoinEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">City / Country</label>
                  <input
                    type="text"
                    value={joinCity}
                    onChange={(e) => setJoinCity(e.target.value)}
                    placeholder="e.g., Gaborone, Botswana"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {joinError && <p className="text-xs font-medium text-red-700">{joinError}</p>}
                <button
                  type="submit"
                  disabled={joinBusy}
                  className="mt-2 w-full rounded-full bg-[#1466F5] py-2.5 text-sm font-semibold text-white hover:bg-[#0D4EC8] disabled:opacity-60"
                >
                  {joinBusy ? 'Welcoming You...' : 'Join Community & Weekly Letter'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {modalSession && (
        <FullScreenVideoEngine
          session={modalSession}
          isOpen={Boolean(modalSession)}
          onClose={() => setModalSession(null)}
        />
      )}
    </div>
  );
}
