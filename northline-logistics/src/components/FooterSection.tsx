import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone, X } from 'lucide-react';
import { FREIGHT_SERVICES } from '../data/freightData';
import { NorthlineLogo } from './NorthlineLogo';

interface FooterSectionProps {
  onNavigate: (sectionId: string) => void;
}

type LegalDocKey = 'privacy' | 'terms' | 'dot' | null;

export const FooterSection: React.FC<FooterSectionProps> = ({ onNavigate }) => {
  const [legalDoc, setLegalDoc] = useState<LegalDocKey>(null);
  const [msgName, setMsgName] = useState('');
  const [msgEmail, setMsgEmail] = useState('');
  const [msgTopic, setMsgTopic] = useState('Dedicated Capacity / Contract Rates');
  const [msgBody, setMsgBody] = useState('');
  const [msgSent, setMsgSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgName.trim() || !msgEmail.trim()) return;
    setMsgSent(true);
  };

  return (
    <footer id="contact" className="relative w-full space-y-12 py-2">
      <div className="w-full space-y-12">
        {/* === OPEN SPLIT CTA & MINIMAL UNDERLINE DISPATCH INQUIRY === */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-6">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-cyan-400 mb-2">
                24/7 Capacity &amp; Dispatch Desk · Full Facility Overview
              </p>
              <h1 className="font-display text-4xl sm:text-6xl font-bold text-white tracking-tight [text-wrap:balance] mb-4 drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                Ready to Move Your Freight?
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                Lock in dedicated truckload capacity, request an instant lane rate, or speak
                directly with a Northline Logistics operations planner in Dallas, Chicago, or
                Los Angeles.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('quote')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_18px_rgba(0,71,255,0.4)]"
              >
                <span>Request a Transportation Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="tel:+18005550199"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/20 text-white font-medium text-sm transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-cyan-400" />
                <span>Call (800) 555-0199</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 lg:pl-6">
            <h2 className="text-base font-semibold text-white mb-1">
              Message Northline Dispatch
            </h2>
            <p className="text-xs text-slate-300 mb-5">
              Direct line to operations planning, safety verification, or commercial billing.
            </p>
            {msgSent ? (
              <div className="py-4 border-y border-cyan-500/40 text-xs text-cyan-300 space-y-2">
                <div className="font-semibold text-white">
                  Message Sent — Thank You, {msgName}
                </div>
                <p>
                  Our Dallas dispatch desk has logged your inquiry on{' '}
                  <strong className="text-white">{msgTopic}</strong> and will reply to{' '}
                  <span className="font-mono-tabular">{msgEmail}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMsgSent(false);
                    setMsgBody('');
                  }}
                  className="mt-2 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={msgName}
                    onChange={(e) => setMsgName(e.target.value)}
                    className="w-full h-10 px-1 bg-transparent border-b border-white/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work Email"
                    value={msgEmail}
                    onChange={(e) => setMsgEmail(e.target.value)}
                    className="w-full h-10 px-1 bg-transparent border-b border-white/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <select
                  value={msgTopic}
                  onChange={(e) => setMsgTopic(e.target.value)}
                  className="w-full h-10 px-1 bg-[#060d1c]/85 border-b border-white/25 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option>Dedicated Capacity / Contract Rates</option>
                  <option>Active Shipment Status &amp; POD</option>
                  <option>Driver Recruiting &amp; Safety</option>
                  <option>Partner &amp; Referral Payouts</option>
                </select>
                <textarea
                  rows={2}
                  required
                  placeholder="How can our dispatch team assist?"
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  className="w-full py-2 px-1 bg-transparent border-b border-white/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs transition-colors cursor-pointer shadow-[0_4px_14px_rgba(0,71,255,0.38)]"
                >
                  Send Message to Dispatch Desk
                </button>
              </form>
            )}
          </div>
        </div>

        {/* === QUIET BORDERLESS FOOTER === */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 pb-4">
            <div className="lg:col-span-4 space-y-2.5">
              <NorthlineLogo size="md" />
              <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
                Asset-based North American freight carrier operating 420 Class 8 power units and
                1.8M sq ft of cross-dock warehousing across 7 strategic regional hubs.
              </p>
              <div className="text-xs font-mono-tabular text-slate-400">
                US-DOT 3849201 · MC-918402
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold text-white mb-2.5">Navigation</h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {[
                  ['home', 'Home'],
                  ['about', 'About Us'],
                  ['fleet', 'Our Fleet'],
                  ['routes', 'Routes & Coverage'],
                  ['tracking', 'Shipment Tracking'],
                  ['crm', 'Live CRM'],
                  ['referrals', 'Referral Program'],
                  ['careers', 'Careers'],
                ].map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(id);
                      }}
                      className="hover:text-cyan-400 transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-xs font-semibold text-white mb-2.5">Transportation Services</h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {FREIGHT_SERVICES.map((s) => (
                  <li key={s.id}>
                    <a
                      href="#services"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('services');
                      }}
                      className="hover:text-cyan-400 transition-colors"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <h3 className="text-xs font-semibold text-white mb-2.5">Headquarters &amp; Dispatch</h3>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>4800 Intermodal Parkway, Suite 200, Dallas, TX 75241</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="font-mono-tabular">+1 (800) 555-0199 (24/7 Dispatch)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>dispatch@northlinelogistics.example</span>
                </div>
              </div>
              <div className="pt-1.5 flex items-center gap-4 text-xs font-medium text-slate-300">
                <a
                  href="#crm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('crm');
                  }}
                  className="hover:text-cyan-400 transition-colors"
                >
                  Live CRM
                </a>
                <a
                  href="#referrals"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('referrals');
                  }}
                  className="hover:text-cyan-400 transition-colors"
                >
                  Partner Program
                </a>
                <a
                  href="#tracking"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('tracking');
                  }}
                  className="hover:text-cyan-400 transition-colors"
                >
                  EDI Portal
                </a>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div>&copy; {new Date().getFullYear()} Northline Logistics Inc. All rights reserved.</div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms of Carriage
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('dot')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                FMCSA &amp; DOT Authority
              </button>
            </div>
          </div>
        </div>
      </div>

      {legalDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-lg w-full bg-[#0a0f17] border border-white/15 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-bold text-white">
                {legalDoc === 'privacy' && 'Privacy Policy'}
                {legalDoc === 'terms' && 'Uniform Terms of Carriage'}
                {legalDoc === 'dot' && 'FMCSA & DOT Operating Authority'}
              </h3>
              <button
                type="button"
                aria-label="Close legal dialog"
                onClick={() => setLegalDoc(null)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
              {legalDoc === 'privacy' && (
                <p>
                  Northline Logistics collects shipment booking, BOL tracking, referral program, and
                  CRM dispatch details strictly to execute contracted freight transportation and
                  regulatory ELD compliance. We do not sell customer lane data.
                </p>
              )}
              {legalDoc === 'terms' && (
                <p>
                  All interstate shipments tendered to Northline Logistics are governed by the
                  Carmack Amendment (49 U.S.C. &sect; 14706) and our standard $250,000 per-trailer
                  cargo liability coverage unless excess valuation is declared prior to dispatch.
                </p>
              )}
              {legalDoc === 'dot' && (
                <p>
                  Operating Authority: US-DOT 3849201 · MC-918402. Safety Rating: Satisfactory
                  (0.32 CSA). Cold-chain operations adhere to FDA FSMA Sanitary Transportation
                  standards.
                </p>
              )}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="px-4 py-2 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
