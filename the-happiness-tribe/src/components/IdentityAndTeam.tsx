import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Heart,
  HeartPulse,
  Leaf,
  MessageCircle,
  Phone,
  ShieldCheck,
  UsersRound,
  Youtube,
} from 'lucide-react-tribe';
import type { TeamMember } from '../types/tribe.ts';
import { signDeiPledge } from '../services/tribeApi.ts';
import { TribeImage } from './TribeImage.tsx';
import aboutPageImage from '../assets/images/happiness about.webp';
import yoditPortrait from '../assets/images/Ms Yodit.jpg';
import missKimPortrait from '../assets/images/Ms Kim.jpg';
import rastafarPortrait from '../assets/images/Dr. RAStafa.jpg';
import './IdentityAndTeam.css';

interface IdentityAndTeamProps {
  teamMembers: TeamMember[];
  deiPledgeCount: number;
  onPledgeSigned: (newCount: number) => void;
}

const OFFERINGS = [
  {
    title: 'Positive Well-Being Workshops & Resources',
    detail: 'Practical sessions on emotional literacy, gratitude, and reflection tools made for everyday life.',
    icon: HeartPulse,
  },
  {
    title: 'Acts of Kindness & Community Engagement',
    detail: 'Member-led outreach, neighborhood kindness challenges, and shared celebrations that make compassion visible.',
    icon: Heart,
  },
  {
    title: 'Mental Health Support & Awareness',
    detail: 'Open, stigma-free discussion circles that make it easier to ask for support and offer it to others.',
    icon: MessageCircle,
  },
  {
    title: 'A Supportive & Inclusive Community',
    detail: 'Gatherings centred on dignity, accessibility, and warm fellowship across generations and cultures.',
    icon: UsersRound,
  },
  {
    title: 'Ongoing Learning & Growth',
    detail: 'Sunday Sessions, fellowships, micro-grants, and guest platforms that amplify community voices.',
    icon: BookOpen,
  },
];

const DEI_PILLARS = [
  {
    title: 'Celebrating Diversity',
    copy: 'We welcome and honor backgrounds, cultures, ages, abilities, and lived experiences in every shared space.',
    icon: UsersRound,
  },
  {
    title: 'Ensuring Equity',
    copy: 'We make participation more accessible through sponsored opportunities, community seats, and practical resources.',
    icon: Heart,
  },
  {
    title: 'Fostering Inclusion',
    copy: 'We create welcoming gatherings with clear community agreements and space for every voice to be heard.',
    icon: Leaf,
  },
];

const REAL_TEAM_PORTRAITS: Record<string, string> = {
  yodit: yoditPortrait,
  'miss kim': missKimPortrait,
  'dr. rastafar': rastafarPortrait,
};

export function IdentityAndTeam({ teamMembers, deiPledgeCount, onPledgeSigned }: IdentityAndTeamProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [pledgeName, setPledgeName] = useState('');
  const [pledgeEmail, setPledgeEmail] = useState('');
  const [pledgeCity, setPledgeCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pledgeMessage, setPledgeMessage] = useState('');
  const [pledgeError, setPledgeError] = useState('');
  const [expandedBioId, setExpandedBioId] = useState<string | null>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const items = Array.from(page.querySelectorAll<HTMLElement>('[data-hta-reveal]'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-in'));
      return;
    }
    page.classList.add('hta-js');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const handlePledgeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPledgeError('');
    setPledgeMessage('');
    if (!pledgeName.trim() || !pledgeEmail.trim()) {
      setPledgeError('Please enter your name and email address to sign the pledge.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signDeiPledge({
        full_name: pledgeName.trim(),
        email: pledgeEmail.trim(),
        city: pledgeCity.trim() || 'Global Tribe',
      });
      onPledgeSigned(result.deiPledgeCount);
      setPledgeMessage(result.message);
      setPledgeName('');
      setPledgeEmail('');
      setPledgeCity('');
    } catch (error) {
      setPledgeError(error instanceof Error ? error.message : 'Unable to record pledge right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hta-page" ref={pageRef}>
      <header className="hta-hero">
        <div className="hta-hero-copy">
          <span className="hta-eyebrow-pill">About The Happiness Tribe</span>
          <h1>Happiness grows when <span>we grow together.</span></h1>
          <p>
            We bring people together around everyday well-being, meaningful connection, and kindness
            that reaches beyond the room.
          </p>
          <a className="hta-button" href="#team-directory">
            Meet the team <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
        <figure className="hta-hero-photo">
          <div className="hta-hero-photo-frame">
            <TribeImage
              priority
              src={aboutPageImage}
              alt="Members of The Happiness Tribe gathered together"
              className="hta-cover"
            />
          </div>
          <figcaption>Growing together, every day.</figcaption>
        </figure>
      </header>

      <section className="hta-section hta-story" aria-labelledby="hta-vision-title">
        <div className="hta-section-heading" data-hta-reveal>
          <p className="hta-eyebrow">Founded in 2023 · Gaborone &amp; Global Community</p>
          <h2 id="hta-vision-title" className="hta-title">Our Vision &amp; Threefold Mission</h2>
          <p className="hta-intro">
            The Happiness Tribe is dedicated to spreading joy, fostering well-being, and making the
            world a happier place, one smile at a time.
          </p>
        </div>

        <div className="hta-story-grid">
          <div className="hta-vision-column">
            <blockquote className="hta-vision-card">
              <span className="hta-card-label">Our vision</span>
              <p>
                A world where happiness is accessible to all, well-being is a shared pursuit, and
                kindness and positivity guide the way we treat one another.
              </p>
            </blockquote>
            <div className="hta-mission-list">
              <h3>Our threefold mission</h3>
              <article><span>01</span><p>Empower people with tools and knowledge to nurture happiness and mental well-being.</p></article>
              <article><span>02</span><p>Cultivate kindness, compassion, and giving back in our communities.</p></article>
              <article><span>03</span><p>Raise mental health awareness and provide a supportive platform for open discussion and resources.</p></article>
            </div>
          </div>

          <div className="hta-offerings">
            <div className="hta-offerings-heading">
              <div><p className="hta-eyebrow">How we make a difference</p><h3>What we offer</h3></div>
              <span className="hta-offerings-mark" aria-hidden="true"><Heart size={20} /></span>
            </div>
            <div className="hta-offering-grid">
              {OFFERINGS.map(({ title, detail, icon: Icon }, index) => (
                <article className="hta-card hta-offering-card" data-hta-reveal key={title}>
                  <span className={`hta-icon ${index % 2 ? 'is-gold' : 'is-blue'}`} aria-hidden="true">
                    <Icon size={24} strokeWidth={1.8} />
                  </span>
                  <p className="hta-card-number">{String(index + 1).padStart(2, '0')}</p>
                  <h4>{title}</h4>
                  <p className="hta-card-copy">{detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="hta-team-section" id="team-directory" aria-labelledby="hta-team-title">
        <div className="hta-section-heading" data-hta-reveal>
          <p className="hta-eyebrow">Stewards &amp; facilitators</p>
          <h2 id="hta-team-title" className="hta-title">Team &amp; Collaborators</h2>
          <p className="hta-intro">
            Meet the facilitators, educators, and mental health voices guiding our gatherings and
            community initiatives.
          </p>
        </div>
        <div className="hta-team-grid">
          {teamMembers.map((member) => {
            const expanded = expandedBioId === member.id;
            return (
              <article className="hta-card hta-person-card" data-hta-reveal key={member.id}>
                <div className="hta-person-photo">
                  <TribeImage
                    src={REAL_TEAM_PORTRAITS[member.name.trim().toLowerCase()] ?? member.avatar_url}
                    alt={`${member.name}, ${member.role}`}
                    className="hta-cover"
                  />
                </div>
                <div className="hta-person-body">
                  <span className="hta-role-tag">{member.role}</span>
                  <h3>{member.name}</h3>
                  <p className="hta-person-focus">{member.contribution}</p>
                  <div className={`hta-bio-fold${expanded ? ' is-open' : ''}`}>
                    <p>{member.bio}</p>
                    <p className="hta-skills">{member.specialties.join(' · ')}</p>
                  </div>
                  <button
                    type="button"
                    className="hta-button hta-button-navy"
                    aria-expanded={expanded}
                    onClick={() => setExpandedBioId(expanded ? null : member.id)}
                  >
                    {expanded ? 'Close bio' : 'Read bio'}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="hta-dei-section" id="dei-hub" aria-labelledby="hta-dei-title">
        <div className="hta-dei-copy">
          <p className="hta-eyebrow">Our commitment to belonging</p>
          <h2 id="hta-dei-title">Diversity, Equity &amp; Inclusion</h2>
          <p className="hta-dei-intro">
            Diversity, equity, and inclusion shape who speaks on our stage, how gatherings are
            offered, and how every member is welcomed.
          </p>
          <div className="hta-dei-grid">
            {DEI_PILLARS.map(({ title, copy, icon: Icon }, index) => (
              <article className="hta-card hta-dei-card" data-hta-reveal key={title}>
                <span className={`hta-dei-icon ${index === 1 ? 'is-gold' : 'is-blue'}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="hta-pledge-card">
          <div className="hta-pledge-heading">
            <span className="hta-pledge-shield"><ShieldCheck size={20} /></span>
            <h3>Sign the Tribe Belonging Pledge</h3>
          </div>
          <p className="hta-pledge-count">{deiPledgeCount.toLocaleString()} community members have signed</p>
          <p className="hta-pledge-copy">
            Commit to practicing empathy, welcoming diverse perspectives, and keeping our shared
            wellness spaces accessible to all.
          </p>
          <form onSubmit={handlePledgeSubmit} className="hta-form">
            <label>Full name<input type="text" autoComplete="name" required value={pledgeName} onChange={(event) => setPledgeName(event.target.value)} placeholder="Your name" /></label>
            <label>Email address<input type="email" autoComplete="email" required value={pledgeEmail} onChange={(event) => setPledgeEmail(event.target.value)} placeholder="you@example.com" /></label>
            <label>City / region <span className="hta-optional">Optional</span><input type="text" autoComplete="address-level2" value={pledgeCity} onChange={(event) => setPledgeCity(event.target.value)} placeholder="e.g., Gaborone" /></label>
            {pledgeError && <p className="hta-form-message is-error" role="alert">{pledgeError}</p>}
            {pledgeMessage && <p className="hta-form-message is-success" role="status"><Check size={17} />{pledgeMessage}</p>}
            <button type="submit" className="hta-button" disabled={submitting}>
              {submitting ? 'Recording pledge…' : 'Add my name to the pledge'}
              {!submitting && <ArrowRight size={16} aria-hidden="true" />}
            </button>
          </form>
        </aside>
      </section>

      <section className="hta-contact-strip" aria-label="Connect with The Happiness Tribe">
        <div className="hta-contact-copy">
          <p className="hta-eyebrow">Wellness · Community · Connection</p>
          <h2>Let’s make happiness contagious.</h2>
          <p>Founded in 2023 · Gaborone &amp; Global Community</p>
        </div>
        <div className="hta-contact-actions">
          <a className="hta-contact-link" href="tel:+26776648400"><Phone size={16} />+267 766 48400</a>
          <a className="hta-button hta-button-gold" href="https://www.youtube.com/@thehappinesstribe-tht" target="_blank" rel="noopener noreferrer">
            <Youtube size={17} /> Watch on YouTube <ArrowRight size={15} />
          </a>
        </div>
      </section>
    </div>
  );
}
