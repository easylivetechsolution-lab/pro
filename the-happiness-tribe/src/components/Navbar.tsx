import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react-tribe';

export type AppRoute =
  | 'home'
  | 'about'
  | 'podcast'
  | 'resources'
  | 'events'
  | 'community'
  | 'publisher';

export interface NavbarSearchItem {
  type: 'Podcast' | 'Resource' | 'Event' | 'Opportunity';
  title: string;
  subtitle: string;
  route: AppRoute;
}

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onJoinClick: () => void;
  searchItems?: NavbarSearchItem[];
}

export function Navbar({ activeRoute, onNavigate, onJoinClick, searchItems = [] }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'resources' | 'community' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setOpenMenu(null);
      }
    };
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const filteredSearch = searchQuery.trim()
    ? searchItems
        .filter((item) => {
          const q = searchQuery.trim().toLowerCase();
          return (
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.type.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const go = (route: AppRoute, sectionId?: string) => {
    onNavigate(route, sectionId);
    setMobileOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  };

  const isHome = activeRoute === 'home';

  return (
    <header
      ref={navRef}
      className={
        isHome
          ? scrolled
            ? 'fixed left-0 right-0 top-0 z-40 border-b border-blue-200/70 bg-gradient-to-r from-[#DCEBFF]/95 via-[#EEF6FF]/95 to-[#CFE6FF]/95 shadow-[0_6px_24px_rgba(8,28,68,0.08)] backdrop-blur-md transition-all duration-200'
            : 'fixed left-2 right-2 top-2 z-40 rounded-t-[24px] border-b border-white/65 bg-[linear-gradient(90deg,rgba(220,237,255,0.92)_0%,rgba(238,246,255,0.82)_36%,rgba(238,246,255,0.22)_58%,rgba(255,255,255,0)_76%)] transition-all duration-200 sm:left-4 sm:right-4 sm:top-3'
          : 'sticky top-0 z-40 border-b border-blue-200/70 bg-gradient-to-r from-[#DCEBFF] via-[#EEF6FF] to-[#BEE0FF] shadow-[0_4px_16px_rgba(8,28,68,0.06)] backdrop-blur-md'
      }
    >
      <div className="mx-auto flex w-full max-w-[1640px] items-center justify-between gap-4 px-3 py-2 sm:px-6 sm:py-2.5 lg:px-8">
        {/* Uploaded full Happiness Tribe logo */}
        <button
          type="button"
          onClick={() => go('home')}
          aria-label="The Happiness Tribe Home"
          className="flex shrink-0 items-center text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          <img
            src="/assets/The%20Happiness%20Tribe%20Globe%20Emblem.png"
            alt="The Happiness Tribe Globe Emblem"
            referrerPolicy="no-referrer"
            className="h-[72px] w-[72px] shrink-0 object-contain transition-transform duration-150 hover:scale-[1.03] sm:h-[88px] sm:w-[88px]"
          />
        </button>

        {/* Center: Crisp Nav Links matching screenshot spacing */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8">
          <button
            type="button"
            onClick={() => go('home')}
            className={`whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
              activeRoute === 'home'
                ? 'border-[#0B5CF5] text-[#081C44]'
                : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => go('about')}
            className={`whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
              activeRoute === 'about'
                ? 'border-[#0B5CF5] text-[#081C44]'
                : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
            }`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => go('podcast')}
            className={`whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
              activeRoute === 'podcast'
                ? 'border-[#0B5CF5] text-[#081C44]'
                : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
            }`}
          >
            Podcast
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')}
              className={`inline-flex items-center gap-1 whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
                activeRoute === 'resources'
                  ? 'border-[#0B5CF5] text-[#081C44]'
                  : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
              }`}
            >
              Resources
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>
            {openMenu === 'resources' && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => go('resources')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  Resource Library
                </button>
                <button
                  type="button"
                  onClick={() => go('resources', 'articles-section')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  Articles &amp; Toolkits
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('events')}
            className={`whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
              activeRoute === 'events'
                ? 'border-[#0B5CF5] text-[#081C44]'
                : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
            }`}
          >
            Events
          </button>

          <a
            href="/happiness-tribe/dashboard"
            className="whitespace-nowrap border-b-2 border-transparent pb-1 text-[13.5px] font-bold text-[#081C44]/85 transition-colors hover:border-[#0B5CF5] hover:text-[#0B5CF5]"
          >
            Dashboard
          </a>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'community' ? null : 'community')}
              className={`inline-flex items-center gap-1 whitespace-nowrap border-b-2 pb-1 text-[13.5px] font-bold transition-colors ${
                activeRoute === 'community'
                  ? 'border-[#0B5CF5] text-[#081C44]'
                  : 'border-transparent text-[#081C44]/85 hover:text-[#0B5CF5]'
              }`}
            >
              Community
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>
            {openMenu === 'community' && (
              <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => go('community', 'kindness-tracker')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  Acts of Kindness Tracker
                </button>
                <button
                  type="button"
                  onClick={() => go('community', 'opportunities-board')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  Opportunities Board
                </button>
                <button
                  type="button"
                  onClick={() => go('about', 'dei-hub')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  DEI Commitment &amp; Pledge
                </button>
                <button
                  type="button"
                  onClick={() => go('community', 'newsletter-archive')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#0B5CF5]"
                >
                  Newsletter Archive
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right: Left-Opening Inline Search + Join the Tribe Pill */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="relative h-10 w-10">
            {searchOpen ? (
              <div className="absolute right-0 top-0 z-50 flex w-[235px] items-center gap-2 rounded-full bg-white py-1.5 pl-3.5 pr-1.5 shadow-[0_8px_24px_rgba(8,28,68,0.16)] ring-1 ring-blue-200/80 sm:w-[310px] md:w-[350px]">
                <Search className="h-4 w-4 shrink-0 text-[#0B5CF5]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search podcasts, toolkits, events..."
                  aria-label="Search The Happiness Tribe"
                  className="min-w-0 flex-1 bg-transparent text-xs text-[#081C44] placeholder:text-slate-400 focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  aria-label="Close search"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {searchQuery.trim() && (
                  <div className="absolute right-0 top-full mt-2 w-[270px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl sm:w-[350px]">
                    {filteredSearch.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-slate-500">
                        No matches found for “{searchQuery}”.
                      </p>
                    ) : (
                      <div className="max-h-72 space-y-1 overflow-y-auto">
                        {filteredSearch.map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              go(item.route);
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-blue-50/70"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold uppercase tracking-wide text-[#0B5CF5]">
                                {item.type}
                              </p>
                              <p className="truncate text-xs font-bold text-[#081C44]">
                                {item.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">{item.subtitle}</p>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#0B5CF5]">
                              Open →
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setSearchOpen(true);
                }}
                aria-label="Search The Happiness Tribe"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#081C44] shadow-[0_2px_10px_rgba(8,28,68,0.14)] transition-transform duration-150 hover:scale-105"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onJoinClick}
            className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-full bg-[#0B5CF5] px-6 py-2.5 text-[14px] font-bold text-white shadow-[0_4px_14px_rgba(11,92,245,0.38)] transition-colors duration-150 hover:bg-[#094BD0]"
          >
            Join the Tribe
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#081C44] shadow-sm lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="mx-4 mt-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {(
              [
                ['home', 'Home'],
                ['about', 'About & Team'],
                ['podcast', 'Podcast & Sunday Sessions'],
                ['resources', 'Resource Library'],
                ['events', 'Events & Be a Guest'],
                ['community', 'Community, Kindness & Opportunities'],
              ] as [AppRoute, string][]
            ).map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => go(r)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                  activeRoute === r
                    ? 'bg-blue-50 text-[#0B5CF5]'
                    : 'text-[#081C44] hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
            <a
              href="/happiness-tribe/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#081C44] hover:bg-slate-50"
            >
              Admin Dashboard
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onJoinClick();
              }}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0B5CF5] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Join the Tribe
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
