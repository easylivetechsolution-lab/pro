import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageId } from '../data/freightData';
import { NorthlineLogo } from './NorthlineLogo';

interface NavbarProps {
  onNavigate: (pageId: PageId) => void;
  activePage: PageId;
  scrollProgress?: number;
  unreadAlertCount?: number;
}

const NAV_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'fleet', label: 'Fleet' },
  { id: 'routes', label: 'Routes' },
  { id: 'tracking', label: 'Tracking' },
  { id: 'crm', label: 'Live CRM' },
  { id: 'ai-ops', label: 'AI Ops' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  activePage,
  scrollProgress = 0,
  unreadAlertCount = 0,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: PageId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0a1730]/78 backdrop-blur-md border-b border-sky-200/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Custom Northline Logistics Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="focus-visible:outline-2 focus-visible:outline-cyan-400 rounded shrink-0"
        >
          <NorthlineLogo size="sm" />
        </a>

        {/* Zone 2: Always-visible Top Navigation Links on Tablet-Landscape / Laptop / Desktop */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex flex-1 justify-center min-w-0 items-center gap-2 lg:gap-3 xl:gap-4 text-[11px] lg:text-[12px] xl:text-[13px] font-medium text-slate-300 overflow-x-auto no-scrollbar"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 inline-flex items-center gap-1 ${
                  isActive
                    ? 'text-white border-cyan-400'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-sky-300/60'
                }`}
              >
                <span>{link.label}</span>
                {link.id === 'ai-ops' && unreadAlertCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#0047FF] border border-cyan-400/50 text-white font-mono-tabular text-[10px] font-bold leading-tight">
                    {unreadAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Request a Quote CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('quote')}
            className={`hidden sm:inline-flex items-center justify-center px-3 lg:px-4 py-1.5 lg:py-2 text-[11px] lg:text-[13px] font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
              activePage === 'quote'
                ? 'bg-sky-100 text-slate-950'
                : 'text-white bg-[#0047FF] hover:bg-[#195EFF] shadow-[0_4px_16px_rgba(0,71,255,0.4)]'
            }`}
          >
            Request a Quote
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-[#081226] text-slate-200 hover:text-white hover:border-cyan-400/60 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Hairline Along Bottom Edge of Top Navbar (Home Tour) */}
      {activePage === 'home' && (
        <div className="w-full h-[2px] bg-white/5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#00D4FF] via-[#0066FF] to-[#BAE6FD] transition-[width] duration-75"
            style={{ width: `${Math.max(4, Math.min(100, scrollProgress * 100))}%` }}
          />
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#060c1a] border-t border-white/10 px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  activePage === link.id
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'text-slate-200 hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => handleLinkClick('quote')}
              className="w-full py-3 px-4 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm cursor-pointer"
            >
              Request a Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
