import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, FileCheck2, Truck } from 'lucide-react';
import { CrmRecord, RECURRING_LANES } from '../data/freightData';

interface QuoteAndAccountsSectionProps {
  preselectedEquipment: string | null;
  onQuoteCreated: (record: CrmRecord) => void;
}

export const QuoteAndAccountsSection: React.FC<QuoteAndAccountsSectionProps> = ({
  preselectedEquipment,
  onQuoteCreated,
}) => {
  const [activeTab, setActiveTab] = useState<'quote' | 'commercial'>('quote');

  // Quote Form State
  const [pickup, setPickup] = useState('Dallas, TX');
  const [destination, setDestination] = useState('Chicago, IL');
  const [cargoInfo, setCargoInfo] = useState('Palletized Industrial Components · 38,500 lbs');
  const [truckType, setTruckType] = useState("53' Air-Ride Dry Van (FTL)");
  const [pickupDate, setPickupDate] = useState('2026-11-28');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [quoteSubmitted, setQuoteSubmitted] = useState<{
    refId: string;
    estimatedRate: string;
    transitDays: string;
  } | null>(null);

  // Commercial Account Form State
  const [companyName, setCompanyName] = useState('');
  const [monthlyLoads, setMonthlyLoads] = useState('20–50 loads / month');
  const [businessEmail, setBusinessEmail] = useState('');
  const [accountSubmitted, setAccountSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedEquipment) {
      setTruckType(preselectedEquipment);
      setActiveTab('quote');
      setQuoteSubmitted(null);
    }
  }, [preselectedEquipment]);

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const baseRate = truckType.toLowerCase().includes('lowboy')
      ? 4850
      : truckType.toLowerCase().includes('reefer')
      ? 3290
      : truckType.toLowerCase().includes('flatbed') || truckType.toLowerCase().includes('step')
      ? 3150
      : truckType.toLowerCase().includes('box') || truckType.toLowerCase().includes('ltl')
      ? 1480
      : 2740;
    const refNum = Math.floor(10000 + Math.random() * 89999);
    const refId = `NL-QTE-${refNum}`;
    setQuoteSubmitted({
      refId,
      estimatedRate: `$${baseRate.toLocaleString()} – $${(baseRate + 340).toLocaleString()}`,
      transitDays: truckType.toLowerCase().includes('box') ? '2–3 Business Days' : '1–2 Days Direct',
    });

    // Sync directly into the live CRM pipeline
    onQuoteCreated({
      id: `CRM-${Math.floor(4200 + Math.random() * 799)}`,
      accountName: contactName ? `${contactName} Freight` : 'Direct Web Shipper',
      contactPerson: contactName || 'Web Shipper',
      contactEmail: contactEmail || 'dispatch@client.example',
      lane: `${pickup} → ${destination}`,
      equipment: truckType,
      estimatedValue: baseRate,
      stage: 'Quoted',
      assignedWorker: 'D. Mercer (Auto-Routed)',
      unitAssigned: 'Pending Dispatch',
      priority: 'Priority',
      updatedAt: 'Just now',
      notes: `Quote ${refId} generated for ${cargoInfo} (pickup ${pickupDate}, tel ${contactPhone}).`,
    });
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !businessEmail.trim()) return;
    setAccountSubmitted(true);
  };

  return (
    <section id="quote" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-1.5">
              Dispatch Booking &amp; Commercial Accounts · Weighbridge Lane
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Book Freight Capacity or Open a Commercial Account
            </h1>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#080d14]/65 border border-white/15 rounded-xl self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('quote')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'quote'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Request a Quote / Book
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('commercial')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'commercial'
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Commercial Accounts
            </button>
          </div>
        </div>

        <div className="bg-[#080d14]/48 border border-white/12 rounded-2xl p-5 sm:p-6">
          {activeTab === 'quote' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleQuoteSubmit} className="lg:col-span-8 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="quote-pickup" className="block text-xs font-medium text-slate-200 mb-1">
                      Pickup Location (City, State or ZIP)
                    </label>
                    <input
                      id="quote-pickup"
                      type="text"
                      required
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-dest" className="block text-xs font-medium text-slate-200 mb-1">
                      Delivery Destination (City, State or ZIP)
                    </label>
                    <input
                      id="quote-dest"
                      type="text"
                      required
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label htmlFor="quote-truck" className="block text-xs font-medium text-slate-200 mb-1">
                      Truck &amp; Trailer Requirement
                    </label>
                    <select
                      id="quote-truck"
                      value={truckType}
                      onChange={(e) => setTruckType(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="53' Air-Ride Dry Van (FTL)">53&apos; Air-Ride Dry Van (FTL)</option>
                      <option value="ThermoGuard 53' Dual-Temp Reefer">ThermoGuard 53&apos; Dual-Temp Reefer</option>
                      <option value="SteelHaul 48' Hydraulic Step-Deck">SteelHaul 48&apos; Hydraulic Step-Deck</option>
                      <option value="MetroHaul 26' Liftgate Box Truck">MetroHaul 26&apos; Liftgate Box Truck (LTL)</option>
                      <option value="TitanRGN 55-Ton Detachable Lowboy">TitanRGN 55-Ton Detachable Lowboy</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="quote-date" className="block text-xs font-medium text-slate-200 mb-1">
                      Preferred Pickup Date
                    </label>
                    <input
                      id="quote-date"
                      type="date"
                      required
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-cargo" className="block text-xs font-medium text-slate-200 mb-1">
                    Cargo Description, Pallet Count &amp; Weight
                  </label>
                  <input
                    id="quote-cargo"
                    type="text"
                    required
                    value={cargoInfo}
                    onChange={(e) => setCargoInfo(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label htmlFor="quote-name" className="block text-xs font-medium text-slate-200 mb-1">
                      Contact Name
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      placeholder="Jordan Miller"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-email" className="block text-xs font-medium text-slate-200 mb-1">
                      Work Email
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      placeholder="dispatch@company.com"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-medium text-slate-200 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      placeholder="(214) 555-0194"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Generate Instant Rate &amp; Sync to Live CRM
                </button>
              </form>

              <div className="lg:col-span-4 space-y-4">
                {quoteSubmitted ? (
                  <div className="p-6 rounded-xl bg-[#070b11]/75 border border-cyan-400/45">
                    <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Quote Confirmed &amp; Logged in CRM</span>
                    </div>
                    <div className="font-mono-tabular text-2xl font-bold text-white mb-4">
                      {quoteSubmitted.refId}
                    </div>
                    <div className="space-y-3 text-xs border-t border-white/10 pt-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Lane</span>
                        <span className="text-white font-medium">
                          {pickup} → {destination}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Estimated Transit</span>
                        <span className="font-mono-tabular text-white font-semibold">
                          {quoteSubmitted.transitDays}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Projected Linehaul Rate</span>
                        <span className="font-mono-tabular text-cyan-400 font-bold">
                          {quoteSubmitted.estimatedRate}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 mt-4">
                      Synced directly to our Worker Operations CRM and sent to{' '}
                      <span className="text-white">{contactEmail}</span>.
                    </p>
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-[#070b11]/60 border border-white/12 space-y-4">
                    <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                      <Truck className="w-5 h-5 text-cyan-400" />
                      <span>Direct Asset-Carrier Guarantee</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Quotes are backed directly by Northline-owned power units and company drivers—no
                      double-brokering or surprise spot-market cancellations.
                    </p>
                    <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-slate-300">
                      <div>· 15-minute live dispatch response</div>
                      <div>· $250,000 standard cargo liability included</div>
                      <div>· Automatic sync into Customer &amp; Worker CRM</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 p-6 rounded-xl bg-[#070b11]/60 border border-white/12">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white mb-2">
                  <Building2 className="w-5 h-5 text-cyan-400" />
                  <span>Commercial Account Registration</span>
                </div>
                <p className="text-xs text-slate-300 mb-5">
                  Unlock Net-30 billing terms, locked quarterly contract lanes, and full Northline
                  Customer Portal access.
                </p>

                {accountSubmitted ? (
                  <div className="p-4 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-300 space-y-2">
                    <div className="font-semibold text-white">
                      Commercial Application Received for {companyName}
                    </div>
                    <p>
                      Enterprise onboarding credentials have been dispatched to{' '}
                      <span className="font-mono-tabular">{businessEmail}</span>.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleAccountSubmit} className="space-y-3.5">
                    <div>
                      <label htmlFor="biz-name" className="block text-xs text-slate-200 mb-1">
                        Company Legal Name
                      </label>
                      <input
                        id="biz-name"
                        type="text"
                        required
                        placeholder="Kestrel Manufacturing Corp."
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-[#080c12] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label htmlFor="biz-volume" className="block text-xs text-slate-200 mb-1">
                        Projected Monthly Volume
                      </label>
                      <select
                        id="biz-volume"
                        value={monthlyLoads}
                        onChange={(e) => setMonthlyLoads(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-[#080c12] border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option>5–20 loads / month</option>
                        <option>20–50 loads / month</option>
                        <option>50–150 loads / month (Dedicated Fleet)</option>
                        <option>150+ loads / month (Enterprise Contract)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="biz-email" className="block text-xs text-slate-200 mb-1">
                        Corporate Billing / Logistics Email
                      </label>
                      <input
                        id="biz-email"
                        type="email"
                        required
                        placeholder="procurement@company.com"
                        value={businessEmail}
                        onChange={(e) => setBusinessEmail(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-[#080c12] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full h-11 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer"
                    >
                      Register Commercial Account
                    </button>
                  </form>
                )}
              </div>

              <div className="lg:col-span-7 p-6 rounded-xl bg-[#070b11]/60 border border-white/12">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <FileCheck2 className="w-4 h-4 text-cyan-400" />
                    <span>Customer Portal · Recurring Contract Lanes</span>
                  </div>
                  <span className="text-xs text-slate-300">Dedicated EDI &amp; Digital BOLs</span>
                </div>

                <div className="divide-y divide-white/10">
                  {RECURRING_LANES.map((lane) => (
                    <div
                      key={lane.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs text-cyan-400">
                            {lane.id}
                          </span>
                          <span className="text-sm font-semibold text-white">
                            {lane.laneName}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">
                          {lane.origin} → {lane.destination} · {lane.equipment}
                        </div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <div className="font-mono-tabular text-xs font-semibold text-white">
                          {lane.cadence}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Next: {lane.nextDispatch}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
