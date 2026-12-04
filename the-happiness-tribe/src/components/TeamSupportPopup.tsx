import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, HeartHandshake, Send, X } from 'lucide-react-tribe';
import './TeamSupportPopup.css';
import { TribeImage } from './TribeImage.tsx';

import drGladysImage from '../assets/images/Dr. Gladys.jpg';
import drRastafarImage from '../assets/images/Dr. RAStafa.jpg';
import missKimImage from '../assets/images/Ms Kim.jpg';
import yoditImage from '../assets/images/Ms Yodit.jpg';

const PROFILES = [
  {
    name: 'Dr. Gladys',
    role: 'Community Well-being Guide',
    intro: 'A warm first point of connection for finding practical well-being resources and community support.',
    image: drGladysImage,
  },
  {
    name: 'Dr. Rastafar',
    role: 'Holistic Mental Health Advisor',
    intro: 'Brings an accessible perspective on mental health awareness, everyday wellness, and peer support.',
    image: drRastafarImage,
  },
  {
    name: 'Miss Kim',
    role: 'Mindfulness Educator & Workshop Director',
    intro: 'Shares grounding practices and simple ways to build emotional resilience and kindness into daily life.',
    image: missKimImage,
  },
  {
    name: 'Ms. Yodit',
    role: 'Founder & Community Well-being Lead',
    intro: 'Connects people through inclusive storytelling, positive well-being sessions, and a caring global community.',
    image: yoditImage,
  },
];

export function TeamSupportPopup() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [nextProfileIndex, setNextProfileIndex] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [restartAfterBreak, setRestartAfterBreak] = useState(false);
  const [supportFormOpen, setSupportFormOpen] = useState(false);
  const [supportName, setSupportName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportTopic, setSupportTopic] = useState('Well-being support');
  const [supportMessage, setSupportMessage] = useState('');
  const [preparedSupportUrl, setPreparedSupportUrl] = useState('');
  const profile = activeIndex === null ? null : PROFILES[activeIndex];

  useEffect(() => {
    if (isDismissed) return;
    const timer = window.setTimeout(() => setActiveIndex(0), 450);
    return () => window.clearTimeout(timer);
  }, [isDismissed]);

  useEffect(() => {
    if (activeIndex === null || supportFormOpen) return;
    const exitTimer = window.setTimeout(() => setIsExiting(true), 9700);
    const nextTimer = window.setTimeout(() => {
      setNextProfileIndex(activeIndex < PROFILES.length - 1 ? activeIndex + 1 : null);
      setRestartAfterBreak(activeIndex === PROFILES.length - 1);
      setActiveIndex(null);
      setIsExiting(false);
    }, 10000);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(nextTimer);
    };
  }, [activeIndex, supportFormOpen]);

  useEffect(() => {
    if (isDismissed || activeIndex !== null || nextProfileIndex !== null || !restartAfterBreak) return;
    const timer = window.setTimeout(() => {
      setActiveIndex(0);
      setRestartAfterBreak(false);
    }, 10 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isDismissed, nextProfileIndex, restartAfterBreak]);

  useEffect(() => {
    if (activeIndex !== null || nextProfileIndex === null) return;
    const timer = window.setTimeout(() => {
      setActiveIndex(nextProfileIndex);
      setNextProfileIndex(null);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activeIndex, nextProfileIndex]);

  const dismissSequence = () => {
    setIsDismissed(true);
    setActiveIndex(null);
    setNextProfileIndex(null);
    setIsExiting(false);
    setRestartAfterBreak(false);
    setSupportFormOpen(false);
  };

  const prepareSupportRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = [
      `Hello Happiness Tribe, I would like support from ${profile?.name}.`,
      `Name: ${supportName.trim()}`,
      `Email: ${supportEmail.trim()}`,
      `Topic: ${supportTopic}`,
      `Message: ${supportMessage.trim()}`,
    ].join('\n');
    setPreparedSupportUrl(`https://wa.me/26776648400?text=${encodeURIComponent(text)}`);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissSequence();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [activeIndex]);

  if (!profile || activeIndex === null) return null;

  return (
    <div className="ht-support-popup-layer" aria-live="polite">
      <aside
        key={profile.name}
        className={`ht-support-popup${isExiting ? ' is-exiting' : ''}`}
        role="complementary"
        aria-label={`Meet ${profile.name}`}
      >
        <TribeImage priority
          src={profile.image}
          alt=""
          className="ht-support-photo"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <div className="ht-support-image-shade" aria-hidden="true" />
        <div className="ht-support-progress" aria-hidden="true"><span /></div>
        <div className="ht-support-topline">
          <span className="ht-support-label"><HeartHandshake size={14} /> Meet your support team</span>
          <button type="button" className="ht-support-close" onClick={dismissSequence} aria-label="Cancel introductions">
            <X size={17} />
          </button>
        </div>

        {supportFormOpen ? (
          <div className="ht-support-info-card ht-support-form-card">
            <div className="ht-support-form-heading">
              <div>
                <h2>Get support</h2>
                <p className="ht-support-role">A note for {profile.name}</p>
              </div>
              <button
                type="button"
                className="ht-support-back"
                onClick={() => {
                  setSupportFormOpen(false);
                  setPreparedSupportUrl('');
                }}
              >
                <ArrowLeft size={14} /> Back
              </button>
            </div>
            {preparedSupportUrl ? (
              <div className="ht-support-ready" role="status">
                <p>Your message is ready. Continue to WhatsApp and press Send to reach our team.</p>
                <a href={preparedSupportUrl} target="_blank" rel="noopener noreferrer">
                  Continue in WhatsApp <ArrowRight size={15} />
                </a>
              </div>
            ) : (
              <form className="ht-support-form" onSubmit={prepareSupportRequest}>
                <label>
                  Your name
                  <input autoComplete="name" required value={supportName} onChange={(e) => setSupportName(e.target.value)} />
                </label>
                <label>
                  Email address
                  <input type="email" autoComplete="email" required value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
                </label>
                <label>
                  What would you like help with?
                  <select value={supportTopic} onChange={(e) => setSupportTopic(e.target.value)}>
                    <option>Well-being support</option>
                    <option>Finding a resource</option>
                    <option>Joining a session</option>
                    <option>Speaking with the team</option>
                  </select>
                </label>
                <label>
                  Your message
                  <textarea required rows={2} value={supportMessage} onChange={(e) => setSupportMessage(e.target.value)} />
                </label>
                <button className="ht-support-cta" type="submit">
                  Continue to WhatsApp <Send size={15} />
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="ht-support-info-card">
            <h2>{profile.name}</h2>
            <p className="ht-support-role">{profile.role}</p>
            <p className="ht-support-intro">{profile.intro}</p>
            <button type="button" className="ht-support-cta" onClick={() => setSupportFormOpen(true)}>
              Get support <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
