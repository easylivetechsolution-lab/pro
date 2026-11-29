import React, { useState } from 'react';
import { Award, Check, Copy, DollarSign, Gift, UserPlus } from 'lucide-react';
import { ReferralEntry } from '../data/freightData';

interface ReferralSectionProps {
  referrals: ReferralEntry[];
  onSubmitReferral: (entry: ReferralEntry) => void;
}

export const ReferralSection: React.FC<ReferralSectionProps> = ({
  referrals,
  onSubmitReferral,
}) => {
  const [track, setTrack] = useState<'Commercial Shipper' | 'Class A Driver'>(
    'Commercial Shipper'
  );
  const [referrerName, setReferrerName] = useState('');
  const [referrerEmail, setReferrerEmail] = useState('');
  const [referredParty, setReferredParty] = useState('');
  const [monthlyLoadsCount, setMonthlyLoadsCount] = useState(8);
  const [generatedCode, setGeneratedCode] = useState('NL-PARTNER-2026');
  const [copied, setCopied] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const projectedAnnualReward =
    track === 'Commercial Shipper'
      ? Math.round(monthlyLoadsCount * 2850 * 0.03 * 12) + 1500
      : monthlyLoadsCount * 2500;

  const handleGenerateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referrerName.trim() || !referredParty.trim()) return;
    const prefix = track === 'Commercial Shipper' ? 'NL-SHIP' : 'NL-DRV';
    const code = `${prefix}-${Math.floor(1000 + Math.random() * 8999)}`;
    setGeneratedCode(code);

    const newEntry: ReferralEntry = {
      id: `REF-${Math.floor(910 + Math.random() * 89)}`,
      referrerName: referrerName.trim(),
      referrerEmail: referrerEmail.trim() || 'partner@northline.example',
      track,
      referredParty: referredParty.trim(),
      code,
      status: 'Pending Verification',
      rewardAmount:
        track === 'Commercial Shipper'
          ? '$1,500 Dock Credit + 3% Comm.'
          : '$2,500 Driver Bonus',
      createdAt: 'Just now',
    };
    onSubmitReferral(newEntry);
    setSubmittedRef(code);
    setReferredParty('');
  };

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(`https://northlinelogistics.example/r/${generatedCode}`);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="referrals" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-1.5">
              Northline Referral Program · Partner &amp; Driver Rewards
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Earn Recurring Freight Commissions &amp; Driver Bonuses
            </h1>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#080d14]/65 border border-white/15 rounded-xl self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setTrack('Commercial Shipper')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                track === 'Commercial Shipper'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Refer a Shipper (3% + $1,500)
            </button>
            <button
              type="button"
              onClick={() => setTrack('Class A Driver')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                track === 'Class A Driver'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Refer a CDL-A Driver ($2,500)
            </button>
          </div>
        </div>

        {/* Open Translucent Landscape Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-[#080d14]/48 border border-white/12 rounded-2xl p-5 sm:p-6">
          {/* Left: Program Rewards + Payout Calculator + Live Ledger */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-[#070b11]/55 border border-white/10">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-1">
                  <Gift className="w-4 h-4" />
                  <span>Commercial Freight Referral</span>
                </div>
                <div className="font-mono-tabular text-xl font-bold text-white mb-1">
                  3% + $1,500
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Earn 3% recurring linehaul commission for 12 months plus a $1,500 dock credit
                  once your referred shipper completes 5 FTL loads.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#070b11]/55 border border-white/10">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-1">
                  <Award className="w-4 h-4" />
                  <span>Class A CDL Driver Referral</span>
                </div>
                <div className="font-mono-tabular text-xl font-bold text-white mb-1">
                  $2,500 Cash
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Paid $1,000 at 30 days active dispatch and $1,500 at 90 days. Unlimited
                  driver referrals for Northline workers &amp; external partners.
                </p>
              </div>
            </div>

            {/* Interactive Payout Estimator */}
            <div className="pt-3 border-t border-white/12">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label htmlFor="ref-slider" className="text-xs font-semibold text-white">
                  {track === 'Commercial Shipper'
                    ? `Referred Shipper Volume: ${monthlyLoadsCount} FTL loads / month`
                    : `Qualified Drivers Referred This Year: ${monthlyLoadsCount} drivers`}
                </label>
                <span className="font-mono-tabular text-base font-bold text-cyan-400 flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  {projectedAnnualReward.toLocaleString()} Projected Annual Reward
                </span>
              </div>
              <input
                id="ref-slider"
                type="range"
                min={1}
                max={track === 'Commercial Shipper' ? 30 : 12}
                value={monthlyLoadsCount}
                onChange={(e) => setMonthlyLoadsCount(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Live Referral Activity Ledger */}
            <div className="pt-3 border-t border-white/12">
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Recent Verified Referrals (Synced with Live CRM)
              </div>
              <div className="divide-y divide-white/8">
                {referrals.slice(0, 3).map((ref) => (
                  <div
                    key={ref.id}
                    className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-mono-tabular text-cyan-400 mr-2">{ref.code}</span>
                      <span className="font-semibold text-white">{ref.referredParty}</span>
                      <span className="text-slate-400 ml-2">by {ref.referrerName}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-slate-300">{ref.status}</span>
                      <span className="font-mono-tabular text-cyan-400 font-semibold">
                        {ref.rewardAmount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Submit Referral & Generate Share Link */}
          <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#070b11]/65 border border-white/12 space-y-3.5">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-white mb-0.5">
                <UserPlus className="w-4 h-4 text-cyan-400" />
                <span>Register a Referral &amp; Get Tracking Link</span>
              </div>
              <p className="text-xs text-slate-400">
                Submissions log immediately into the Northline Live CRM for partner payout tracking.
              </p>
            </div>

            {/* Instant Share Link */}
            <div className="flex items-center gap-2 p-2 rounded-lg bg-[#080c12] border border-white/15">
              <span className="font-mono-tabular text-xs text-cyan-300 truncate flex-1">
                northlinelogistics.example/r/{generatedCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs text-white font-medium cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {submittedRef && (
              <div className="p-2.5 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-300">
                Referral logged under <strong className="font-mono-tabular text-white">{submittedRef}</strong> and routed to our Live CRM desk.
              </div>
            )}

            <form onSubmit={handleGenerateAndSubmit} className="space-y-3">
              <div>
                <label htmlFor="ref-your-name" className="block text-xs text-slate-300 mb-1">
                  Your Name (Worker or Partner)
                </label>
                <input
                  id="ref-your-name"
                  type="text"
                  required
                  value={referrerName}
                  onChange={(e) => setReferrerName(e.target.value)}
                  placeholder="Jordan Miller"
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label htmlFor="ref-your-email" className="block text-xs text-slate-300 mb-1">
                  Your Payout Email
                </label>
                <input
                  id="ref-your-email"
                  type="email"
                  required
                  value={referrerEmail}
                  onChange={(e) => setReferrerEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label htmlFor="ref-party" className="block text-xs text-slate-300 mb-1">
                  {track === 'Commercial Shipper'
                    ? 'Referred Company / Supply Chain Lead'
                    : 'Referred Class A Driver Name & City'}
                </label>
                <input
                  id="ref-party"
                  type="text"
                  required
                  value={referredParty}
                  onChange={(e) => setReferredParty(e.target.value)}
                  placeholder={
                    track === 'Commercial Shipper'
                      ? 'Apex Building Supply (Chicago, IL)'
                      : 'Devon Brooks (CDL-A · Dallas, TX)'
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Submit Referral &amp; Sync to CRM
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
