import { useEffect, useRef, useState } from 'react';
import { TribeImage } from './TribeImage.tsx';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  Heart,
  HeartPulse,
  Leaf,
  Smartphone,
  UserRound,
  Wallet,
} from 'lucide-react-tribe';
import './HappinessGoalsSection.css';

const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=82`;

const calmImage = unsplash('photo-1769238507274-59e0db6c6bbe');
const connectionImage = unsplash('photo-1758275557348-23950a3ddeae');
const healthImage = unsplash('photo-1526718583451-e88ebf774771');
const financialImage = unsplash('photo-1764700754052-afc4e11c5c64');
const growthImage = unsplash('photo-1532294220147-279399e4e00f');
const sunriseImage = unsplash('photo-1723764886886-145c7694a93c');
const screenImage = unsplash('photo-1514464750060-00e6e34c8b8c');
const gratitudeImage = unsplash('photo-1793957800487-51e1943f4208');
const selfImage = unsplash('photo-1569925444984-9e2e5fc3d1fb');

const GOALS = [
  {
    title: 'More peace, less stress',
    description: 'Make space for calm and choose habits that ease everyday stress.',
    action: 'Protect one quiet moment in your day.',
    icon: Leaf,
    color: '#23856A',
    image: calmImage,
    imageAlt: 'A peaceful moment for rest and mental wellbeing',
  },
  {
    title: 'Meaningful relationships',
    description: 'Give more time to the people and connections that help you feel supported.',
    action: 'Reach out to someone you care about.',
    icon: Heart,
    color: '#D54D78',
    image: connectionImage,
    imageAlt: 'Friends sharing a joyful moment together',
  },
  {
    title: 'Better physical & mental health',
    description: 'Care for your wellbeing with movement, rest, and support when you need it.',
    action: 'Choose one kind thing for your body.',
    icon: HeartPulse,
    color: '#D45D42',
    image: healthImage,
    imageAlt: 'A wellbeing gathering focused on healthy habits',
  },
  {
    title: 'Financial stability',
    description: 'Build confidence through thoughtful, steady money habits.',
    action: 'Set one small, realistic money goal.',
    icon: Wallet,
    color: '#A87916',
    image: financialImage,
    imageAlt: 'A practical guide to building supportive everyday habits',
  },
  {
    title: 'Keep learning and growing',
    description: 'Stay curious and give yourself room to learn at every stage.',
    action: 'Explore one new idea this week.',
    icon: BookOpen,
    color: '#6750B7',
    image: growthImage,
    imageAlt: 'A resource about personal growth and learning',
  },
  {
    title: 'Time for what you love',
    description: 'Make room for the people, interests, and activities that bring you joy.',
    action: 'Put one joyful activity on your calendar.',
    icon: Clock3,
    color: '#2672BE',
    image: sunriseImage,
    imageAlt: 'A bright, hopeful outdoor scene at the start of a new day',
  },
  {
    title: 'Less screen time, more real connection',
    description: 'Create more space for your attention and the people around you.',
    action: 'Try one phone-free conversation.',
    icon: Smartphone,
    color: '#8452B1',
    image: screenImage,
    imageAlt: 'A guide to creating healthier daily routines',
  },
  {
    title: 'More gratitude',
    description: 'Notice the good moments, people, and progress already in your life.',
    action: 'Write down one thing you appreciate.',
    icon: Heart,
    color: '#C48718',
    image: gratitudeImage,
    imageAlt: 'A kindness resource about noticing and sharing good moments',
  },
  {
    title: 'Comfort with who you are',
    description: 'Meet yourself with patience and celebrate the person you are becoming.',
    action: 'Give yourself credit for one small win.',
    icon: UserRound,
    color: '#267E9C',
    image: selfImage,
    imageAlt: 'A warm portrait celebrating confidence and self-acceptance',
  },
];

export function HappinessGoalsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const maxIndex = Math.max(0, GOALS.length - visibleCount);

  const showCardsFrom = (index: number) => {
    const nextIndex = Math.max(0, Math.min(maxIndex, index));
    setActiveIndex(nextIndex);
    const carousel = carouselRef.current;
    const card = carousel?.querySelector<HTMLElement>('[data-goal-card]');
    if (carousel && card) {
      const gap = Number.parseFloat(getComputedStyle(carousel).columnGap || '0');
      carousel.scrollTo({ left: nextIndex * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const updateVisibleCount = () => {
      const count = window.innerWidth <= 680 ? 1 : window.innerWidth <= 1000 ? 2 : 3;
      setVisibleCount((previous) => {
        if (previous === count) return previous;
        setActiveIndex((index) => Math.min(index, Math.max(0, GOALS.length - count)));
        return count;
      });
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  useEffect(() => {
    if (isPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const nextIndex = activeIndex >= maxIndex ? 0 : activeIndex + 1;
      const carousel = carouselRef.current;
      const card = carousel?.querySelector<HTMLElement>('[data-goal-card]');
      if (carousel && card) {
        const gap = Number.parseFloat(getComputedStyle(carousel).columnGap || '0');
        carousel.scrollTo({ left: nextIndex * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
      }
      setActiveIndex(nextIndex);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, maxIndex]);

  return (
    <section className="bg-white py-12 sm:py-14" aria-labelledby="happiness-goals-title">
      <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4">
          <span className="hidden h-[3px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#74B1FA] to-[#0D60F3] sm:block sm:w-44 lg:w-60" aria-hidden="true" />
          <h2 id="happiness-goals-title" className="text-center text-2xl font-extrabold tracking-tight text-[#081C44] sm:text-3xl">
            2027 Happiness Goals
          </h2>
          <span className="hidden h-[3px] w-14 rounded-full bg-gradient-to-l from-transparent via-[#74B1FA] to-[#0D60F3] sm:block sm:w-44 lg:w-60" aria-hidden="true" />
        </div>
        <p className="mt-3 text-center text-sm text-slate-600">
          Explore the little changes that can make more room for happiness.
        </p>

        <div
          className="hg-carousel mt-6"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') showCardsFrom(activeIndex - 1);
            if (event.key === 'ArrowRight') showCardsFrom(activeIndex + 1);
          }}
          aria-roledescription="carousel"
          aria-label="2027 happiness goals"
        >
          <div className="hg-carousel-window">
            <div
              className="hg-carousel-track"
              ref={carouselRef}
              aria-live="polite"
              onScroll={(event) => {
                const track = event.currentTarget;
                const card = track.querySelector<HTMLElement>('[data-goal-card]');
                if (!card) return;
                const gap = Number.parseFloat(getComputedStyle(track).columnGap || '0');
                const nextIndex = Math.max(0, Math.min(maxIndex, Math.round(track.scrollLeft / (card.getBoundingClientRect().width + gap))));
                setActiveIndex((previous) => previous === nextIndex ? previous : nextIndex);
              }}
            >
              {GOALS.map((goal, index) => (
                <article key={goal.title} className="hg-goal-card" data-goal-card>
                  <div className="hg-card-image-wrap">
                    <TribeImage
                      src={goal.image}
                      alt={goal.imageAlt}
                      className="hg-card-image"
                      loading={index < visibleCount ? 'eager' : 'lazy'}
                      draggable={false}
                    />
                    <span className="hg-card-number">{String(index + 1).padStart(2, '0')}</span>
                    <span className="hg-card-icon" style={{ color: goal.color }} aria-hidden="true">
                      <goal.icon size={19} strokeWidth={2} />
                    </span>
                  </div>
                  <div className="hg-card-copy">
                    <h3>{goal.title}</h3>
                    <p>{goal.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="hg-carousel-controls" aria-label="Carousel controls">
            <div className="hg-arrow-controls">
              <button type="button" onClick={() => showCardsFrom(activeIndex - 1)} aria-label="Previous happiness goals">
                <ArrowLeft size={17} />
              </button>
              <button type="button" onClick={() => showCardsFrom(activeIndex + 1)} aria-label="Next happiness goals">
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
