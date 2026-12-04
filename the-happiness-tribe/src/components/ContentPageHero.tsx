import { ArrowRight } from 'lucide-react-tribe';
import './ContentPageHero.css';
import './SubPages.css';
import { TribeImage } from './TribeImage.tsx';

interface ContentPageHeroProps {
  kicker: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  actionLabel: string;
  onAction: () => void;
  imagePosition?: string;
}

export function ContentPageHero({
  kicker,
  title,
  description,
  image,
  imageAlt,
  actionLabel,
  onAction,
  imagePosition = 'center',
}: ContentPageHeroProps) {
  return (
    <section className="ht-page-hero" aria-label={kicker}>
      <div className="ht-page-hero-orb ht-page-hero-orb-one" aria-hidden="true" />
      <div className="ht-page-hero-orb ht-page-hero-orb-two" aria-hidden="true" />
      <div className="ht-page-hero-shell">
        <div className="ht-page-hero-copy">
          <span className="ht-page-hero-kicker">{kicker}</span>
          <h1>{title}</h1>
          <p>{description}</p>
          <button type="button" onClick={onAction} className="ht-page-hero-action">
            {actionLabel}<ArrowRight size={16} />
          </button>
        </div>
        <div className="ht-page-hero-visual">
          <TribeImage priority src={image} alt={imageAlt} style={{ objectPosition: imagePosition }} />
          <div className="ht-page-hero-visual-shade" aria-hidden="true" />
          <div className="ht-page-hero-photo-note">
            <span>Growing together, every day</span>
          </div>
        </div>
      </div>
    </section>
  );
}
