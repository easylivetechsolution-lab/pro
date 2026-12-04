import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  MapPin,
  MessageSquare,
  Mic,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react-tribe';
import type {
  GuestApplication,
  GuestSlotTier,
  SessionQuestion,
  TribeEvent,
} from '../types/tribe.ts';
import {
  registerEventRsvp,
  submitGuestApplication,
  submitSessionQuestion,
  upvoteSessionQuestion,
} from '../services/tribeApi.ts';
import { ContentPageHero } from './ContentPageHero.tsx';
import { tribeImage } from './tribeImage.ts';
import { TribeImage } from './TribeImage.tsx';
import eventHeroPhoto from '../assets/images/upcoming-event-wellbeing-hd.jpg';
import './EventsAndGuestHub.css';

interface EventsAndGuestHubProps {
  events: TribeEvent[];
  questions: SessionQuestion[];
  onRsvpUpdated: (eventId: string, newCount: number) => void;
  onQuestionAdded: (q: SessionQuestion) => void;
  onQuestionUpvoted: (id: string, upvotes: number) => void;
}

const SLOT_TIERS: {
  tier: GuestSlotTier;
  label: string;
  price: number;
  summary: string;
}[] = [
  {
    tier: 'community_free',
    label: 'Community Guest Story',
    price: 0,
    summary: '15-minute lived-experience reflection during Sunday Sessions (Free community access).',
  },
  {
    tier: 'featured_workshop',
    label: 'Featured Workshop Slot',
    price: 75,
    summary: '30-minute co-hosted teaching slot, toolkit feature, and calendar syndication.',
  },
  {
    tier: 'sponsored_spotlight',
    label: 'Sponsored Wellness Spotlight',
    price: 180,
    summary: 'Full episode spotlight, newsletter feature, and cross-channel social distribution.',
  },
];

export function EventsAndGuestHub({
  events,
  questions,
  onRsvpUpdated,
  onQuestionAdded,
  onQuestionUpvoted,
}: EventsAndGuestHubProps) {
  // RSVP Modal
  const [rsvpEvent, setRsvpEvent] = useState<TribeEvent | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpSubscribe, setRsvpSubscribe] = useState(true);
  const [rsvpNotes, setRsvpNotes] = useState('');
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [rsvpDone, setRsvpDone] = useState('');
  const [rsvpError, setRsvpError] = useState('');

  // Be a Guest Workflow Modal
  const [guestEvent, setGuestEvent] = useState<TribeEvent | null>(null);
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
  const [approvedApp, setApprovedApp] = useState<GuestApplication | null>(null);

  // Live Q&A State
  const [qaFilter, setQaFilter] = useState<'all' | 'upcoming' | 'answered'>('all');
  const [qaName, setQaName] = useState('');
  const [qaText, setQaText] = useState('');
  const [qaEventId, setQaEventId] = useState(events[0]?.id ?? 'evt-01');
  const [qaBusy, setQaBusy] = useState(false);
  const [qaError, setQaError] = useState('');

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (qaFilter === 'answered') return q.is_answered;
      if (qaFilter === 'upcoming') return !q.is_answered;
      return true;
    });
  }, [questions, qaFilter]);

  const selectedTierInfo =
    SLOT_TIERS.find((t) => t.tier === guestForm.slot_tier) ?? SLOT_TIERS[0];

  const handleRsvpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpEvent) return;
    setRsvpError('');
    setRsvpBusy(true);
    try {
      const res = await registerEventRsvp({
        event_id: rsvpEvent.id,
        attendee_name: rsvpName.trim(),
        attendee_email: rsvpEmail.trim(),
        subscribe_newsletter: rsvpSubscribe,
        notes: rsvpNotes.trim(),
      });
      onRsvpUpdated(rsvpEvent.id, res.rsvp_count);
      setRsvpDone(
        `${res.registration.status === 'waitlisted' ? 'You are on the waitlist for' : 'Seat confirmed for'} ${rsvpEvent.title}. ${
          rsvpSubscribe ? 'You are also subscribed to weekly insights.' : ''
        }`
      );
      setRsvpName('');
      setRsvpEmail('');
      setRsvpNotes('');
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setRsvpBusy(false);
    }
  };

  const handleGuestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!guestEvent) return;
    setGuestError('');
    setGuestBusy(true);
    try {
      const res = await submitGuestApplication({
        event_id: guestEvent.id,
        ...guestForm,
      });
      setApprovedApp(res.application);
      setGuestStep(3);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Unable to submit guest proposal.');
    } finally {
      setGuestBusy(false);
    }
  };

  const handleAskQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setQaError('');
    if (!qaName.trim() || !qaText.trim()) {
      setQaError('Please enter your name and question.');
      return;
    }
    setQaBusy(true);
    try {
      const res = await submitSessionQuestion({
        event_id: qaEventId,
        asker_name: qaName.trim(),
        question: qaText.trim(),
      });
      onQuestionAdded(res.question);
      setQaText('');
    } catch (err) {
      setQaError(err instanceof Error ? err.message : 'Unable to submit question.');
    } finally {
      setQaBusy(false);
    }
  };

  const handleUpvote = async (id: string) => {
    try {
      const res = await upvoteSessionQuestion(id);
      onQuestionUpvoted(id, res.upvotes);
    } catch {
      // Ignore transient upvote error
    }
  };

  const openGuestWorkflow = (event: TribeEvent) => {
    setGuestEvent(event);
    setGuestStep(1);
    setApprovedApp(null);
    setGuestError('');
  };

  return (
    <div className="ht-subpage ht-events-page ev">
    <ContentPageHero
      kicker="Events, Workshops & Live Gatherings"
      title="Make time for a little"
      accent="more togetherness."
      description="Find an upcoming session, save your place, ask a question, or share your own voice as a guest."
      image={eventHeroPhoto}
      imageAlt="Community members sharing a well-being session"
      actionLabel="Explore upcoming events"
      caption="Growing together, every day"
      onAction={() => document.getElementById('events-calendar')?.scrollIntoView({ behavior: 'smooth' })}
    />
    <section id="events-calendar" className="ev-calendar bg-[#FAFBFD] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="ht-eyebrow ev-eyebrow text-xs font-semibold tracking-wide text-blue-700">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Live Engagement &amp; Speaker Portal
          </p>
          <h2 className="ht-title is-in mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
            Upcoming Events Calendar
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Reserve your spot in upcoming Sunday Sessions and workshops, or apply directly on any
            session card to be a guest speaker.
          </p>
        </div>

        {/* Events Grid */}
        {events.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-[#C9D9EC] bg-white px-6 py-12 text-center">
            <Calendar className="mx-auto h-8 w-8 text-[#0D60F3]" />
            <h3 className="mt-3 text-lg font-extrabold text-[#081C44]">New sessions are on the way</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-600">
              Check back soon for workshops, Sunday Sessions, and opportunities to connect with the community.
            </p>
          </div>
        )}
        <div className="ev-grid mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {events.map((ev, index) => {
            const pct = Math.min(100, Math.round((ev.rsvp_count / Math.max(1, ev.capacity)) * 100));
            return (
              <article
                key={ev.id}
                className="ht-card ev-card"
                style={{ '--ev-delay': `${Math.min(3, index) * 100}ms` } as CSSProperties}
              >
                <div>
                  <div className="ev-image aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <TribeImage
                      src={tribeImage(ev.image_url)}
                      alt={ev.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <span className="ht-pill">{ev.event_type}</span>
                  </div>
                  <div className="ev-body">
                    <p className="ev-when font-mono text-xs font-medium text-blue-700 tabular-nums">
                      {ev.event_type} · {ev.session_date} · {ev.start_time} {ev.timezone}
                    </p>
                    <h3 className="ev-event-title mt-2 font-serif text-xl font-semibold text-slate-950">
                      <span className="ev-icon-badge" aria-hidden="true"><Calendar className="h-5 w-5" /></span>
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{ev.description}</p>

                    <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{ev.location_or_link}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>Hosted by {ev.host_name}</span>
                      </li>
                    </ul>

                    {/* Capacity Bar */}
                    <div className="ev-seats mt-4">
                      <div className="flex items-center justify-between font-mono text-xs text-slate-500 tabular-nums">
                        <span>{ev.rsvp_count} registered</span>
                        <span>{ev.capacity} seats</span>
                      </div>
                      <div className="ev-bar mt-1.5 w-full overflow-hidden rounded-full">
                        <i style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ev-actions flex items-center gap-2.5 border-t border-slate-100 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setRsvpEvent(ev);
                      setRsvpDone('');
                      setRsvpError('');
                    }}
                    className="ht-btn flex-1 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" /> RSVP Seat
                  </button>
                  {ev.accepts_guest_speakers && (
                    <button
                      type="button"
                      onClick={() => openGuestWorkflow(ev)}
                      className="ev-guest inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                    >
                      <Mic className="h-3.5 w-3.5 text-amber-600" />
                      Be a Guest
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Live Session Q&A Widget */}
        <div
          id="live-qa"
          className="ev-qa ev-box ht-panel mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <MessageSquare className="h-4 w-4" />
                Live Session Interactive Q&amp;A
              </div>
              <h3 className="ht-title is-in mt-1 font-serif text-2xl font-semibold text-slate-950">
                Ask Our Facilitators &amp; Vote on Topics
              </h3>
            </div>

            <div className="ev-filters inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 'upcoming', 'answered'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setQaFilter(tab)}
                  aria-pressed={qaFilter === tab}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    qaFilter === tab
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="ev-columns mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Submit Question Form */}
            <form onSubmit={handleAskQuestion} className="ev-form">
              <div>
                <label className="block text-xs font-medium text-slate-700">Session</label>
                <select
                  value={qaEventId}
                  onChange={(e) => setQaEventId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Your Name</label>
                <input
                  type="text"
                  required
                  value={qaName}
                  onChange={(e) => setQaName(e.target.value)}
                  placeholder="First name or initials"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Your Question</label>
                <textarea
                  rows={3}
                  required
                  value={qaText}
                  onChange={(e) => setQaText(e.target.value)}
                  placeholder="What would you love Yodit, Miss Kim, or Dr. Rastafar to address?"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {qaError && <p className="text-xs font-medium text-red-700">{qaError}</p>}
              <button
                type="submit"
                disabled={qaBusy}
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {qaBusy ? 'Sending Question...' : 'Submit Question to Live Queue'}
              </button>
            </form>

            {/* Questions List */}
            <div className="ev-list">
              {filteredQuestions.length === 0 && (
                <div className="ev-empty rounded-xl border border-dashed p-6 text-center">
                  <MessageSquare className="mx-auto h-6 w-6 text-blue-600" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-slate-800">No questions in this view yet</p>
                  <p className="mt-1 text-xs text-slate-500">Ask a question and it will appear here for the community.</p>
                </div>
              )}
              {filteredQuestions.map((q) => (
                <div
                  key={q.id}
                  className="ev-question rounded-xl border border-slate-200 bg-[#FAFBFD] p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="ev-meta text-xs text-slate-500">
                        Asked by {q.asker_name} ·{' '}
                        {q.is_answered ? 'Answered by Host' : 'In Live Queue'}
                      </p>
                      <p className="ev-text mt-1.5 text-sm font-medium text-slate-900">{q.question}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpvote(q.id)}
                      className="ev-vote inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400"
                    >
                      <ThumbsUp className="h-3.5 w-3.5 text-blue-700" />
                      <span className="font-mono tabular-nums">{q.upvotes}</span>
                    </button>
                  </div>

                  {q.host_reply && (
                    <div className="ev-reply mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
                      <span className="font-semibold text-blue-700">Host Reply: </span>
                      {q.host_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RSVP Modal */}
      {rsvpEvent && (
        <div
          className="ev-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Event RSVP"
        >
          <div className="ev-dialog w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-blue-700 tabular-nums">
                  {rsvpEvent.session_date} · {rsvpEvent.start_time}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-950">
                  Reserve Your Seat
                </h3>
                <p className="mt-1 text-xs text-slate-600">{rsvpEvent.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close RSVP dialog"
                onClick={() => setRsvpEvent(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {rsvpDone ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{rsvpDone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRsvpEvent(null)}
                  className="w-full rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-3">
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
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Accessibility or Topic Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder="e.g., Closed captions requested"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 pt-1 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={rsvpSubscribe}
                    onChange={(e) => setRsvpSubscribe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-blue-700"
                  />
                  <span>Also send me weekly Sunday Session takeaways &amp; resources</span>
                </label>
                {rsvpError && <p className="text-xs font-medium text-red-700">{rsvpError}</p>}
                <button
                  type="submit"
                  disabled={rsvpBusy}
                  className="mt-2 w-full rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {rsvpBusy ? 'Confirming Seat...' : 'Confirm Free RSVP'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Be a Guest Multi-Step Modal */}
      {guestEvent && (
        <div
          className="ev-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Be a Guest Application"
        >
          <div className="ev-dialog max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-blue-700">
                  Be a Guest · Step {guestStep} of 3
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-950">
                  Guest Speaker Proposal
                </h3>
                <p className="mt-1 text-xs text-slate-600">{guestEvent.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close guest application"
                onClick={() => setGuestEvent(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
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
                    placeholder="e.g., Creative Grief Recovery & Community Art"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Topic Proposal &amp; Key Takeaways
                  </label>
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
                <div>
                  <label className="block text-xs font-medium text-slate-700">Short Bio</label>
                  <textarea
                    rows={2}
                    value={guestForm.speaker_bio}
                    onChange={(e) => setGuestForm({ ...guestForm, speaker_bio: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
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
                        setGuestError('Please complete all speaker proposal fields.');
                        return;
                      }
                      setGuestError('');
                      setGuestStep(2);
                    }}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Select Speaking Slot →
                  </button>
                </div>
                {guestError && <p className="text-xs font-medium text-red-700">{guestError}</p>}
              </div>
            )}

            {guestStep === 2 && (
              <form onSubmit={handleGuestSubmit} className="mt-5 space-y-4">
                <div className="space-y-2.5">
                  {SLOT_TIERS.map((option) => {
                    const selected = guestForm.slot_tier === option.tier;
                    return (
                      <button
                        key={option.tier}
                        type="button"
                        onClick={() => setGuestForm({ ...guestForm, slot_tier: option.tier })}
                        className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-blue-700 bg-blue-50/40'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-950">{option.label}</p>
                          <p className="mt-1 text-xs text-slate-600">{option.summary}</p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                          {option.price === 0 ? 'Free' : `$${option.price}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedTierInfo.price > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                    This slot is listed at ${selectedTierInfo.price} USD. Payment is not collected here; it will only be requested after review when a payment provider is connected.
                  </div>
                )}

                {guestError && <p className="text-xs font-medium text-red-700">{guestError}</p>}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setGuestStep(1)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={guestBusy}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    {guestBusy
                      ? 'Submitting...'
                      : selectedTierInfo.price > 0
                        ? 'Submit paid-slot application'
                        : 'Submit application'}
                  </button>
                </div>
              </form>
            )}

            {guestStep === 3 && approvedApp && (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
                  <div className="flex items-center gap-2 font-semibold">
                    <Check className="h-4 w-4 text-emerald-700" />
                    Application received · Pending review
                  </div>
                  <p className="mt-2 text-xs leading-relaxed">
                    <strong>{approvedApp.topic_title}</strong> by {approvedApp.applicant_name} is
                    has been submitted for <strong>{guestEvent.title}</strong> ({guestEvent.session_date}).
                  </p>
                  <p className="mt-2 font-mono text-xs">
                    Reference: {approvedApp.id} · Payment: {approvedApp.payment_status}. Any paid slot is pending until the team approves it and connects payment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuestEvent(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white"
                >
                  <Calendar className="h-4 w-4" />
                  Return to Events Calendar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
    </div>
  );
}
