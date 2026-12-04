import { useState, type FormEvent } from 'react';
import { TribeImage } from './TribeImage.tsx';
import { Check, Phone, ShieldCheck, Youtube } from 'lucide-react-tribe';
import type { TeamMember } from '../types/tribe.ts';
import { signDeiPledge } from '../services/tribeApi.ts';
import { ContentPageHero } from './ContentPageHero.tsx';
import { tribeImage } from './tribeImage.ts';
import aboutPageImage from '../assets/images/happiness about.webp';
import yoditPortrait from '../assets/images/Ms Yodit.jpg';
import missKimPortrait from '../assets/images/Ms Kim.jpg';
import rastafarPortrait from '../assets/images/Dr. RAStafa.jpg';

interface IdentityAndTeamProps {
  teamMembers: TeamMember[];
  deiPledgeCount: number;
  onPledgeSigned: (newCount: number) => void;
}

const OFFERINGS = [
  {
    num: '01',
    title: 'Positive Well-Being Workshops & Resources',
    detail:
      'Practical breathwork, emotional literacy guides, and downloadable reflection toolkits built for everyday schedules.',
  },
  {
    num: '02',
    title: 'Acts of Kindness & Community Engagement',
    detail:
      'Member-led mutual aid, neighborhood warmth challenges, and shared celebrations that make compassion visible.',
  },
  {
    num: '03',
    title: 'Mental Health Support & Awareness Initiatives',
    detail:
      'Open, stigma-free discussions led alongside holistic practitioners to normalize asking for and offering support.',
  },
  {
    num: '04',
    title: 'A Supportive & Inclusive Community',
    detail:
      'Global circles rooted in dignity, accessibility, and warm accountability across generations and cultures.',
  },
  {
    num: '05',
    title: 'Ongoing Learning & Growth Opportunities',
    detail:
      'Sunday Sessions, fellowships, micro-grants, and guest speaking platforms amplifying community voices.',
  },
];

const DEI_PILLARS = [
  {
    title: 'Celebrating Diversity',
    copy: 'We welcome members from all backgrounds, cultures, ages, abilities, and lived identities into a shared space of mutual respect.',
  },
  {
    title: 'Ensuring Equity',
    copy: 'We provide equal opportunities for participation—pairing sponsored speaking tiers with free community seats and accessible resources.',
  },
  {
    title: 'Fostering Inclusion',
    copy: 'We design calm, welcoming gatherings with clear community agreements, captions, and space for every voice to be heard.',
  },
];

const REAL_TEAM_PORTRAITS: Record<string, string> = {
  yodit: yoditPortrait,
  'miss kim': missKimPortrait,
  'dr. rastafar': rastafarPortrait,
};

export function IdentityAndTeam({
  teamMembers,
  deiPledgeCount,
  onPledgeSigned,
}: IdentityAndTeamProps) {
  const [pledgeName, setPledgeName] = useState('');
  const [pledgeEmail, setPledgeEmail] = useState('');
  const [pledgeCity, setPledgeCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pledgeMessage, setPledgeMessage] = useState('');
  const [pledgeError, setPledgeError] = useState('');

  const handlePledgeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPledgeError('');
    setPledgeMessage('');
    if (!pledgeName.trim() || !pledgeEmail.trim()) {
      setPledgeError('Please enter your name and email address to sign the pledge.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signDeiPledge({
        full_name: pledgeName.trim(),
        email: pledgeEmail.trim(),
        city: pledgeCity.trim() || 'Global Tribe',
      });
      onPledgeSigned(res.deiPledgeCount);
      setPledgeMessage(res.message);
      setPledgeName('');
      setPledgeEmail('');
      setPledgeCity('');
    } catch (err) {
      setPledgeError(err instanceof Error ? err.message : 'Unable to record pledge right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ht-subpage ht-about-page bg-white">
      <ContentPageHero
        kicker="About The Happiness Tribe"
        title="Happiness grows when we grow together."
        description="We bring people together around everyday well-being, meaningful connection, and kindness that reaches beyond the room."
        image={aboutPageImage}
        imageAlt="The Happiness Tribe community gathering"
        imagePosition="center 42%"
        actionLabel="Meet the team"
        onAction={() => document.getElementById('team-directory')?.scrollIntoView({ behavior: 'smooth' })}
      />
      {/* Vision, Mission & What We Offer */}
      <section className="ht-about-content border-b border-slate-200/80 bg-[#F4F8FF] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1466F5]">
                About The Happiness Tribe
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
                Our Vision &amp; Threefold Mission
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Founded in 2023, The Happiness Tribe is dedicated to spreading joy, fostering
                well-being, and making the world a happier place, one smile at a time.
              </p>

              <div className="ht-about-vision mt-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Vision</p>
                <p className="mt-2 text-base font-medium leading-relaxed text-[#0A2540]">
                  “Our vision is to create a world where happiness is accessible to all, where
                  well-being is a shared pursuit, and where kindness and positivity are the driving
                  forces of our interactions.”
                </p>
              </div>

              <div className="mt-6 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Our Threefold Mission
                </p>
                <div className="ht-about-mission rounded-xl border border-slate-200/80 bg-white p-4">
                  <p className="text-sm leading-relaxed text-slate-700">
                    <span className="mr-2 font-mono text-xs font-bold text-[#1466F5]">01.</span>
                    Empower individuals with the tools and knowledge to nurture their own happiness
                    and mental well-being.
                  </p>
                </div>
                <div className="ht-about-mission rounded-xl border border-slate-200/80 bg-white p-4">
                  <p className="text-sm leading-relaxed text-slate-700">
                    <span className="mr-2 font-mono text-xs font-bold text-[#1466F5]">02.</span>
                    Cultivate a culture of kindness, compassion, and giving back to our communities.
                  </p>
                </div>
                <div className="ht-about-mission rounded-xl border border-slate-200/80 bg-white p-4">
                  <p className="text-sm leading-relaxed text-slate-700">
                    <span className="mr-2 font-mono text-xs font-bold text-[#1466F5]">03.</span>
                    Raise awareness about the importance of mental health and provide a supportive
                    platform for open discussions and resources.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                What We Offer
              </p>
              <div className="ht-about-offerings mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                {OFFERINGS.map((item) => (
                  <div key={item.num} className="flex flex-col gap-1.5 p-5 sm:flex-row sm:gap-6 sm:p-6">
                    <span className="font-mono text-sm font-bold text-[#1466F5] tabular-nums">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[#0A2540]">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team & Collaborators */}
      <section id="team-directory" className="border-b border-slate-200/80 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1466F5]">
              Stewards &amp; Facilitators
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
              Team &amp; Collaborators
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Meet the facilitators, educators, and mental health voices guiding The Happiness
              Tribe’s weekly gatherings and community initiatives.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {teamMembers.map((member) => (
              <article
                key={member.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-slate-100">
                  <TribeImage
                    src={REAL_TEAM_PORTRAITS[member.name.trim().toLowerCase()] ?? tribeImage(member.avatar_url)}
                    alt={`${member.name} — ${member.role}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold text-[#1466F5]">{member.role}</p>
                    <h3 className="mt-1 text-2xl font-bold text-[#0A2540]">{member.name}</h3>
                    <p className="mt-2 text-xs font-medium text-slate-500">{member.contribution}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{member.bio}</p>
                  </div>
                  <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    {member.specialties.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* DEI Commitment Hub & Interactive Pledge */}
      <section id="dei-hub" className="border-b border-slate-200/80 bg-[#F4F8FF] py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1466F5]">
                Our Commitment to DEI
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
                Diversity, Equity &amp; Inclusion
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                At The Happiness Tribe, diversity, equity, and inclusion are at the core of who we
                are—shaping who speaks on our stage, how workshops are offered, and how every
                member is welcomed.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {DEI_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <h3 className="text-sm font-bold text-[#0A2540]">{pillar.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{pillar.copy}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
                  <ShieldCheck className="h-4 w-4 text-[#1466F5]" />
                  Sign the Tribe Belonging Pledge
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {deiPledgeCount.toLocaleString()} signed
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Commit to practicing empathy, welcoming diverse perspectives, and keeping our shared
                wellness spaces accessible to all.
              </p>

              <form onSubmit={handlePledgeSubmit} className="mt-5 space-y-3">
                <div>
                  <label htmlFor="dei-name" className="block text-xs font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="dei-name"
                    type="text"
                    required
                    value={pledgeName}
                    onChange={(e) => setPledgeName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1466F5] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="dei-email" className="block text-xs font-medium text-slate-700">
                      Email Address
                    </label>
                    <input
                      id="dei-email"
                      type="email"
                      required
                      value={pledgeEmail}
                      onChange={(e) => setPledgeEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1466F5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="dei-city" className="block text-xs font-medium text-slate-700">
                      City / Region
                    </label>
                    <input
                      id="dei-city"
                      type="text"
                      value={pledgeCity}
                      onChange={(e) => setPledgeCity(e.target.value)}
                      placeholder="e.g., Gaborone"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1466F5] focus:outline-none"
                    />
                  </div>
                </div>

                {pledgeError && (
                  <p className="text-xs font-medium text-red-700" role="alert">
                    {pledgeError}
                  </p>
                )}

                {pledgeMessage && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
                    <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{pledgeMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 w-full rounded-full bg-[#1466F5] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D4EC8] disabled:opacity-60"
                >
                  {submitting ? 'Recording Pledge...' : 'Add My Name to the Pledge'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Strip */}
      <section id="contact-tribe" className="bg-[linear-gradient(110deg,#071D46,#0C3C85)] py-10 text-white sm:py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <div>
            <h3 className="text-xl font-extrabold text-white">Connect with The Happiness Tribe</h3>
            <p className="mt-1 text-sm text-blue-100/80">
              Wellness &amp; Fitness Services · Founded 2023 · Gaborone &amp; Global Community
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="tel:+26776648400"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15"
            >
              <Phone className="h-4 w-4 text-[#1466F5]" />
              +267 76648400
            </a>
            <a
              href="https://www.youtube.com/@thehappinesstribe-tht"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFC928] px-5 py-2.5 text-sm font-extrabold text-[#10244B] transition hover:bg-[#FFDA58]"
            >
              <Youtube className="h-4 w-4" />
              Watch on YouTube
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
