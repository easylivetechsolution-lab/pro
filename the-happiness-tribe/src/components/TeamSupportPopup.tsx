import { useEffect, useState } from 'react';
import { ArrowRight, HeartHandshake, X } from 'lucide-react-tribe';
import type { AppRoute } from './Navbar.tsx';
import './TeamSupportPopup.css';

import drGladysImage from '../assets/images/Dr. Gladys.jpg';
import drRastafarImage from '../assets/images/Dr. RAStafa.jpg';
import missKimImage from '../assets/images/Ms Kim.jpg';
import yoditImage from '../assets/images/Ms Yodit.jpg';

interface TeamSupportPopupProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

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

export function TeamSupportPopup({ onNavigate }: TeamSupportPopupProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [nextProfileIndex, setNextProfileIndex] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [restartAfterBreak, setRestartAfterBreak] = useState(false);
  const profile = activeIndex === null ? null : PROFILES[activeIndex];

  useEffect(() => {
    if (isDismissed) return;
    const timer = window.setTimeout(() => setActiveIndex(0), 450);
    return () => window.clearTimeout(timer);
  }, [isDismissed]);

  useEffect(() => {
    if (activeIndex === null) return;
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
  }, [activeIndex]);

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
        <img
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

        <div className="ht-support-info-card">
          <h2>{profile.name}</h2>
          <p className="ht-support-role">{profile.role}</p>
          <p className="ht-support-intro">{profile.intro}</p>
          <button
            type="button"
            className="ht-support-cta"
            onClick={() => {
              dismissSequence();
              onNavigate('about', 'contact-tribe');
            }}
          >
            Get support <ArrowRight size={16} />
          </button>
        </div>
      </aside>
    </div>
  );
}
