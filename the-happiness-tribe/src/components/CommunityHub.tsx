import { useMemo, useState, type FormEvent } from 'react';
import { Check, ExternalLink, Heart, Mail, Plus, X } from 'lucide-react-tribe';
import type {
  KindnessActivity,
  KindnessCategory,
  NewsletterIssue,
  OpportunityCategory,
  OpportunityItem,
} from '../types/tribe.ts';
import {
  cheerKindness,
  logKindnessActivity,
  submitOpportunity,
  subscribeNewsletter,
} from '../services/tribeApi.ts';
import { ContentPageHero } from './ContentPageHero.tsx';
import { communityPageImage } from './pageImages.ts';

interface CommunityHubProps {
  kindnessActivities: KindnessActivity[];
  opportunities: OpportunityItem[];
  newsletters: NewsletterIssue[];
  kindnessTotal: number;
  subscriberTotal: number;
  onKindnessAdded: (activity: KindnessActivity, total: number) => void;
  onKindnessCheered: (id: string, cheersCount: number) => void;
  onOpportunityAdded: (opp: OpportunityItem) => void;
  onSubscribed: (newTotal: number) => void;
}

const KINDNESS_CATEGORIES: KindnessCategory[] = [
  'Community Care',
  'Mental Health Check-In',
  'Mentorship',
  'Mutual Aid',
  'Gratitude Note',
];

const OPP_CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Grants',
  'Jobs',
  'Volunteer',
  'Fellowships',
];

export function CommunityHub({
  kindnessActivities,
  opportunities,
  newsletters,
  kindnessTotal,
  subscriberTotal,
  onKindnessAdded,
  onKindnessCheered,
  onOpportunityAdded,
  onSubscribed,
}: CommunityHubProps) {
  // Kindness form state
  const [memberName, setMemberName] = useState('');
  const [city, setCity] = useState('');
  const [kCategory, setKCategory] = useState<KindnessCategory>('Community Care');
  const [actTitle, setActTitle] = useState('');
  const [reflection, setReflection] = useState('');
  const [kindnessBusy, setKindnessBusy] = useState(false);
  const [kindnessNotice, setKindnessNotice] = useState('');
  const [kindnessError, setKindnessError] = useState('');

  // Opportunities filter & modal state
  const [oppFilter, setOppFilter] = useState<'All' | OpportunityCategory>('All');
  const [showOppModal, setShowOppModal] = useState(false);
  const [oppForm, setOppForm] = useState({
    title: '',
    organization: '',
    category: 'Grants' as OpportunityCategory,
    location: 'Remote / Global',
    compensation_or_award: '',
    deadline: '2027-02-15',
    description: '',
    apply_url: '',
    submitted_by_email: '',
  });
  const [oppBusy, setOppBusy] = useState(false);
  const [oppError, setOppError] = useState('');

  // Newsletter archive & signup state
  const [selectedIssue, setSelectedIssue] = useState<NewsletterIssue | null>(
    newsletters[0] ?? null
  );
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subBusy, setSubBusy] = useState(false);
  const [subSuccess, setSubSuccess] = useState('');
  const [subError, setSubError] = useState('');

  const filteredOpps = useMemo(() => {
    if (oppFilter === 'All') return opportunities;
    return opportunities.filter((o) => o.category === oppFilter);
  }, [opportunities, oppFilter]);

  const handleLogKindness = async (e: FormEvent) => {
    e.preventDefault();
    setKindnessError('');
    setKindnessNotice('');
    if (!memberName.trim() || !actTitle.trim() || !reflection.trim()) {
      setKindnessError('Please fill out your name, the act of kindness, and a short reflection.');
      return;
    }

    setKindnessBusy(true);
    try {
      const res = await logKindnessActivity({
        member_name: memberName.trim(),
        city: city.trim() || 'Global Tribe',
        category: kCategory,
        act_title: actTitle.trim(),
        reflection: reflection.trim(),
      });
      onKindnessAdded(res.activity, res.kindnessCount);
      setKindnessNotice('Thank you for adding warmth to The Happiness Tribe ripple tracker.');
      setMemberName('');
      setCity('');
      setActTitle('');
      setReflection('');
    } catch (err) {
      setKindnessError(err instanceof Error ? err.message : 'Unable to save activity.');
    } finally {
      setKindnessBusy(false);
    }
  };

  const handleCheer = async (id: string) => {
    try {
      const res = await cheerKindness(id);
      onKindnessCheered(id, res.cheers_count);
    } catch {
      // Ignore transient cheer errors
    }
  };

  const handleCreateOpp = async (e: FormEvent) => {
    e.preventDefault();
    setOppError('');
    if (!oppForm.title.trim() || !oppForm.organization.trim() || !oppForm.description.trim()) {
      setOppError('Please complete title, organization, and description.');
      return;
    }

    setOppBusy(true);
    try {
      const res = await submitOpportunity(oppForm);
      onOpportunityAdded(res.opportunity);
      setShowOppModal(false);
      setOppForm({
        title: '',
        organization: '',
        category: 'Grants',
        location: 'Remote / Global',
        compensation_or_award: '',
        deadline: '2027-02-15',
        description: '',
        apply_url: '',
        submitted_by_email: '',
      });
    } catch (err) {
      setOppError(err instanceof Error ? err.message : 'Unable to submit opportunity.');
    } finally {
      setOppBusy(false);
    }
  };

  const handleNewsletterSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setSubError('');
    setSubSuccess('');
    if (!subEmail.trim()) {
      setSubError('Please enter a valid email address.');
      return;
    }
    setSubBusy(true);
    try {
      const res = await subscribeNewsletter({
        full_name: subName.trim() || 'Tribe Member',
        email: subEmail.trim(),
      });
      onSubscribed(res.subscriberCount);
      setSubSuccess(res.message);
      setSubName('');
      setSubEmail('');
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubBusy(false);
    }
  };

  return (
    <div className="ht-subpage ht-community-page bg-[#FAFBFD]">
      <ContentPageHero
        kicker="The Happiness Tribe community"
        title="A kinder world starts with us."
        description="Celebrate everyday kindness, discover opportunities to grow, and stay connected to the people and ideas moving our community forward."
        image={communityPageImage}
        imageAlt="A joyful group of Happiness Tribe community members"
        imagePosition="center 38%"
        actionLabel="Share a kind act"
        onAction={() => document.getElementById('kindness-tracker')?.scrollIntoView({ behavior: 'smooth' })}
      />
      {/* Acts of Kindness Interactive Tracker */}
      <section id="kindness-tracker" className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="ht-community-section-copy min-w-0 w-full">
              <p className="text-xs font-semibold tracking-wide text-blue-700">
                Community Participation
              </p>
              <h2 className="ht-about-title mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
                Acts of Kindness Tracker
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Every shared gesture—checking on a neighbor, mentoring a student, or holding space—
                inspires someone else to pass kindness forward.
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-3xl font-semibold text-blue-700 tabular-nums">
                {kindnessTotal.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500">Collective Acts Logged</p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Log Form */}
            <form
              onSubmit={handleLogKindness}
              className="rounded-2xl border border-slate-200 bg-[#FAFBFD] p-6 lg:col-span-5"
            >
              <h3 className="font-serif text-xl font-semibold text-slate-950">
                Log an Act of Kindness
              </h3>
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="k-name" className="block text-xs font-medium text-slate-700">
                      Your Name
                    </label>
                    <input
                      id="k-name"
                      type="text"
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="e.g., Lerato P."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="k-city" className="block text-xs font-medium text-slate-700">
                      City
                    </label>
                    <input
                      id="k-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Gaborone"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="k-cat" className="block text-xs font-medium text-slate-700">
                    Pillar Category
                  </label>
                  <select
                    id="k-cat"
                    value={kCategory}
                    onChange={(e) => setKCategory(e.target.value as KindnessCategory)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    {KINDNESS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="k-title" className="block text-xs font-medium text-slate-700">
                    What Did You Do?
                  </label>
                  <input
                    id="k-title"
                    type="text"
                    required
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    placeholder="Shared lunch with a colleague going through a tough week"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="k-refl" className="block text-xs font-medium text-slate-700">
                    Reflection
                  </label>
                  <textarea
                    id="k-refl"
                    rows={3}
                    required
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="How did it change the energy in the room?"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                {kindnessError && <p className="text-xs font-medium text-red-700">{kindnessError}</p>}
                {kindnessNotice && (
                  <p className="text-xs font-medium text-emerald-800">{kindnessNotice}</p>
                )}

                <button
                  type="submit"
                  disabled={kindnessBusy}
                  className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
                >
                  {kindnessBusy ? 'Logging Act...' : 'Share Act of Kindness'}
                </button>
              </div>
            </form>

            {/* Live Stream */}
            <div className="space-y-4 lg:col-span-7">
              {kindnessActivities.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {item.member_name} · {item.city} · {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCheer(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-400 hover:bg-amber-50"
                    >
                      <Heart className="h-3.5 w-3.5 text-amber-600" />
                      <span className="font-mono tabular-nums">{item.cheers_count}</span>
                      <span>Cheer</span>
                    </button>
                  </div>
                  <h4 className="mt-2 text-base font-semibold text-slate-950">{item.act_title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.reflection}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Opportunities Board */}
      <section id="opportunities-board" className="border-b border-slate-200/80 bg-[#F4F7FB] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="ht-community-section-copy min-w-0 w-full">
              <p className="text-xs font-semibold tracking-wide text-blue-700">
                Growth, Philanthropy &amp; Careers
              </p>
              <h2 className="ht-about-title mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
                Community Opportunities Board
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Curated wellness roles, community micro-grants, volunteer calls, and storytelling
                fellowships vetted for our tribe.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowOppModal(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              Submit Opportunity
            </button>
          </div>

          <div className="ht-opportunity-filters mt-6 flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1.5">
            {OPP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setOppFilter(cat)}
                  aria-pressed={oppFilter === cat}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  oppFilter === cat
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredOpps.map((opp) => (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-700">
                      {opp.category} · {opp.location}
                    </span>
                    <span className="font-mono tabular-nums">Deadline: {opp.deadline}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-slate-950">
                    {opp.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-700">
                    {opp.organization} · {opp.compensation_or_award}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{opp.description}</p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <a
                    href={opp.apply_url || 'https://www.youtube.com/@thehappinesstribe-tht'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    View Application Details
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Archive & High-Conversion Signup */}
      <section id="newsletter-archive" className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Signup Block */}
            <div className="rounded-2xl border border-slate-200 bg-[#F4F7FB] p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <Mail className="h-4 w-4" />
                Weekly Happiness Letter
              </div>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-slate-950 sm:text-3xl">
                Sunday insights, delivered gently.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Join {subscriberTotal.toLocaleString()} readers receiving Sunday Session summaries,
                new mental health toolkits, and community grants every Monday morning.
              </p>

              <form onSubmit={handleNewsletterSubscribe} className="mt-6 space-y-3">
                <div>
                  <label htmlFor="nl-name" className="block text-xs font-medium text-slate-700">
                    First Name
                  </label>
                  <input
                    id="nl-name"
                    type="text"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="nl-email" className="block text-xs font-medium text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="nl-email"
                    type="email"
                    required
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                {subError && <p className="text-xs font-medium text-red-700">{subError}</p>}
                {subSuccess && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
                    <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{subSuccess}</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={subBusy}
                  className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
                >
                  {subBusy ? 'Subscribing...' : 'Subscribe to Weekly Letter'}
                </button>
              </form>
            </div>

            {/* Archive List & Reader */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-slate-500">
                Newsletter Archive
              </p>
              <div className="mt-3 space-y-3">
                {newsletters.map((issue) => {
                  const active = selectedIssue?.id === issue.id;
                  return (
                    <div
                      key={issue.id}
                      className={`rounded-2xl border p-5 transition-colors ${
                        active ? 'border-blue-700 bg-blue-50/30' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedIssue(active ? null : issue)}
                        className="flex w-full items-start justify-between gap-4 text-left"
                      >
                        <div>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            Issue #{issue.issue_number} ·{' '}
                            {new Date(issue.sent_at).toLocaleDateString()} ·{' '}
                            {issue.highlights.join(' / ')}
                          </p>
                          <h4 className="mt-1 font-serif text-lg font-semibold text-slate-950">
                            {issue.subject}
                          </h4>
                          <p className="mt-1 text-sm text-slate-600">{issue.preview_text}</p>
                        </div>
                        <span className="whitespace-nowrap text-xs font-semibold text-blue-700">
                          {active ? 'Hide' : 'Read →'}
                        </span>
                      </button>

                      {active && (
                        <div className="mt-4 whitespace-pre-line border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-700">
                          {issue.content_markdown}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Submit Opportunity Modal */}
      {showOppModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Submit a Community Opportunity"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-slate-950">
                  Submit an Opportunity
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Guidelines: Listings must align with wellness, mental health, philanthropy, or
                  equitable community growth and include clear compensation or grant details.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowOppModal(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOpp} className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Opportunity Title</label>
                <input
                  type="text"
                  required
                  value={oppForm.title}
                  onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
                  placeholder="Community Wellness Grant or Facilitator Role"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Organization</label>
                  <input
                    type="text"
                    required
                    value={oppForm.organization}
                    onChange={(e) => setOppForm({ ...oppForm, organization: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={oppForm.category}
                    onChange={(e) =>
                      setOppForm({ ...oppForm, category: e.target.value as OpportunityCategory })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Grants">Grants</option>
                    <option value="Jobs">Jobs</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Fellowships">Fellowships</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Award / Compensation
                  </label>
                  <input
                    type="text"
                    value={oppForm.compensation_or_award}
                    onChange={(e) =>
                      setOppForm({ ...oppForm, compensation_or_award: e.target.value })
                    }
                    placeholder="$1,500 Grant / $30 hr"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Deadline</label>
                  <input
                    type="date"
                    value={oppForm.deadline}
                    onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Description</label>
                <textarea
                  rows={3}
                  required
                  value={oppForm.description}
                  onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Apply Link</label>
                  <input
                    type="url"
                    value={oppForm.apply_url}
                    onChange={(e) => setOppForm({ ...oppForm, apply_url: e.target.value })}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Your Email</label>
                  <input
                    type="email"
                    value={oppForm.submitted_by_email}
                    onChange={(e) =>
                      setOppForm({ ...oppForm, submitted_by_email: e.target.value })
                    }
                    placeholder="contact@org.org"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {oppError && <p className="text-xs font-medium text-red-700">{oppError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOppModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={oppBusy}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {oppBusy ? 'Publishing...' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
