import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react-tribe';
import type { AppRoute } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (route: AppRoute, sectionId?: string) => {
    onNavigate(route, sectionId);
  };

  return (
    <footer className="border-t border-[#5C83BE] bg-[#041B44] py-14 text-white md:py-16">
      <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-center md:gap-8">
          {/* Left: Logo + Tagline */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/assets/The%20Happiness%20Tribe%20Globe%20Emblem.png"
                alt="The Happiness Tribe Globe Emblem"
                referrerPolicy="no-referrer"
                className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
              />
            </div>
            <p className="text-xs text-blue-100/90">
              Spread Joy. Build Community. Create Impact.
            </p>
          </div>

          {/* Center: Links + Copyright */}
          <div className="flex flex-col items-start gap-8 md:items-center">
            <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5 text-xs font-medium text-blue-100">
              <button type="button" onClick={() => go('about')} className="hover:text-white">
                About
              </button>
              <button type="button" onClick={() => go('podcast')} className="hover:text-white">
                Podcast
              </button>
              <button type="button" onClick={() => go('resources')} className="hover:text-white">
                Resources
              </button>
              <button type="button" onClick={() => go('events')} className="hover:text-white">
                Events
              </button>
              <button type="button" onClick={() => go('community')} className="hover:text-white">
                Community
              </button>
              <button
                type="button"
                onClick={() => go('about', 'contact-tribe')}
                className="hover:text-white"
              >
                Contact
              </button>
            </nav>
            <p className="text-[11px] text-blue-200/70">
              © {new Date().getFullYear()} The Happiness Tribe. All rights reserved.
            </p>
          </div>

          {/* Right: Social Icons + Golden Script */}
          <div className="flex flex-col items-start gap-6 md:items-end">
            <div className="flex items-center gap-3 text-blue-100">
              <a
                href="https://www.youtube.com/@thehappinesstribe-tht"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 hover:text-white"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="#linkedin"
                onClick={(e) => {
                  e.preventDefault();
                  go('about');
                }}
                aria-label="LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  go('community');
                }}
                aria-label="Instagram"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  go('community');
                }}
                aria-label="Facebook"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>

            <div className="text-right">
              <p className="font-script text-[26px] font-semibold leading-none text-[#F6B512]">
                Together for a Happier World
              </p>
              <svg aria-hidden="true" viewBox="0 0 100 10" className="ml-auto mt-1.5 h-2 w-24">
                <path
                  d="M4,6 Q50,1 96,5"
                  stroke="#F6B512"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
