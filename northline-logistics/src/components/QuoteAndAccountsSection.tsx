import React, { useEffect, useState } from 'react';
import { AlertTriangle, Building2, CalendarCheck2, CheckCircle2, FileCheck2, FileText, FileUp, Loader2, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RECURRING_LANES } from '../data/freightData';
import type { QuoteCalculation, ShippingDocumentAnalysis } from '../data/aiOpsTypes';
import { northlineApiFetch } from '../lib/northlineApi';
import { trackNorthlineEvent } from '../lib/analytics';

interface QuoteAndAccountsSectionProps {
  preselectedEquipment: string | null;
}

export const QuoteAndAccountsSection: React.FC<QuoteAndAccountsSectionProps> = ({
  preselectedEquipment,
}) => {
  const [activeTab, setActiveTab] = useState<'quote' | 'commercial'>('quote');

  // Quote Form State
  const [pickup, setPickup] = useState('Dallas, TX');
  const [destination, setDestination] = useState('Chicago, IL');
  const [cargoInfo, setCargoInfo] = useState('Palletized Industrial Components · 38,500 lbs');
  const [truckType, setTruckType] = useState("53' Air-Ride Dry Van (FTL)");
  const [pickupDate, setPickupDate] = useState(() => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 1);
    return defaultDate.toISOString().slice(0, 10);
  });
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [smsTransactionalOptIn, setSmsTransactionalOptIn] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState<{
    refId: string;
    crmLeadId: string;
    hubId: string;
    estimatedRate: string;
    transitDays: string;
    requiresEscalation: boolean;
  } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingConfirmation, setBookingConfirmation] = useState<string | null>(null);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentAnalysis, setDocumentAnalysis] = useState<ShippingDocumentAnalysis | null>(null);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [documentError, setDocumentError] = useState<string | null>(null);

  useEffect(() => {
    if (!quoteSubmitted || quoteSubmitted.requiresEscalation) {
      setAvailableSlots([]);
      return;
    }
    let active = true;
    setSlotsLoading(true);
    setBookingError(null);
    setSelectedSlot('');
    northlineApiFetch(`/appointments/slots?hubId=${encodeURIComponent(quoteSubmitted.hubId)}&date=${encodeURIComponent(pickupDate)}`)
      .then(async (response) => {
        const data = (await response.json()) as { availableSlots?: string[]; error?: string };
        if (!response.ok) throw new Error(data.error || 'Unable to load pickup slots.');
        if (active) setAvailableSlots(data.availableSlots ?? []);
      })
      .catch((error: unknown) => {
        if (active) setBookingError(error instanceof Error ? error.message : 'Unable to load pickup slots.');
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pickupDate, quoteSubmitted]);

  // Commercial Account Form State
  const [companyName, setCompanyName] = useState('');
  const [monthlyLoads, setMonthlyLoads] = useState('20-50');
  const [businessEmail, setBusinessEmail] = useState('');
  const [accountSubmitted, setAccountSubmitted] = useState(false);
  const [accountRequestId, setAccountRequestId] = useState('');
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedEquipment) {
      setTruckType(preselectedEquipment);
      setActiveTab('quote');
      setQuoteSubmitted(null);
    }
  }, [preselectedEquipment]);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    trackNorthlineEvent('Quote Started', 'Freight Quote');
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const weightMatch = cargoInfo.match(/([\d,]+)\s*lbs?/i);
      const weightLbs = weightMatch ? Number(weightMatch[1].replace(/,/g, '')) : undefined;
      const response = await northlineApiFetch('/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickupLocation: pickup,
          destinationLocation: destination,
          cargoType: cargoInfo,
          equipmentType: truckType,
          pickupDate,
          weightLbs,
          companyName,
          contactPerson: contactName,
          contactEmail,
          contactPhone,
          smsTransactionalOptIn,
        }),
      });
      const data = (await response.json()) as {
        quote?: QuoteCalculation;
        crmLeadId?: string;
        error?: string;
      };
      if (!response.ok || !data.quote || !data.crmLeadId) {
        throw new Error(data.error || 'The quote service could not calculate this lane. Please try again.');
      }

      const quote = data.quote;
      const refId = quote.quoteId;
      setQuoteSubmitted({
        refId,
        crmLeadId: data.crmLeadId,
        hubId: quote.matchedHubId,
        estimatedRate: `$${quote.estimatedRateMin.toLocaleString()}–$${quote.estimatedRateMax.toLocaleString()}`,
        transitDays: quote.transitDays,
        requiresEscalation: quote.requiresEscalation,
      });
      trackNorthlineEvent('Quote Submitted', 'Freight Quote');
      setBookingConfirmation(null);
      setBookingError(null);

    } catch (error) {
      setQuoteError(error instanceof Error ? error.message : 'Unable to reach Northline quoting. Please try again.');
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleDocumentAnalyze = async () => {
    if (!documentFile) return;
    setDocumentLoading(true);
    setDocumentError(null);
    setDocumentAnalysis(null);
    const extension = documentFile.name.split('.').pop()?.toLowerCase();
    const mimeType = documentFile.type || ({ pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[extension ?? ''] ?? '');
    try {
      const response = await northlineApiFetch('/documents/analyze', {
        method: 'POST',
        headers: { 'Content-Type': mimeType },
        body: documentFile,
      });
      const data = (await response.json()) as {
        analysis?: ShippingDocumentAnalysis;
        error?: string;
      };
      if (!response.ok || !data.analysis) throw new Error(data.error || 'Unable to extract shipment details.');
      setDocumentAnalysis(data.analysis);
      trackNorthlineEvent('Shipment Document Analyzed', 'Shipment Documents');
    } catch (error) {
      setDocumentError(error instanceof Error ? error.message : 'Unable to read this document.');
    } finally {
      setDocumentLoading(false);
    }
  };

  const applyDocumentAnalysis = () => {
    if (!documentAnalysis) return;
    if (documentAnalysis.shipperName) setCompanyName(documentAnalysis.shipperName);
    if (documentAnalysis.pickupLocation) setPickup(documentAnalysis.pickupLocation);
    if (documentAnalysis.destinationLocation) setDestination(documentAnalysis.destinationLocation);
    const description = documentAnalysis.cargoDescription.trim();
    const weight = documentAnalysis.weightLbs > 0 ? `${documentAnalysis.weightLbs.toLocaleString()} lbs` : '';
    if (description || weight) setCargoInfo([description, weight].filter(Boolean).join(' · '));
    if (/^\d{4}-\d{2}-\d{2}$/.test(documentAnalysis.requestedPickupDate)) {
      setPickupDate(documentAnalysis.requestedPickupDate);
    }
  };

  const handleReserveDockSlot = async () => {
    if (!quoteSubmitted || !selectedSlot) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const response = await northlineApiFetch('/appointments/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crmLeadId: quoteSubmitted.crmLeadId,
          contactName,
          contactEmail,
          companyName,
          date: pickupDate,
          timeSlot: selectedSlot,
        }),
      });
      const data = (await response.json()) as {
        appointment?: { id: string; hubName: string; date: string; timeSlot: string };
        error?: string;
      };
      if (!response.ok || !data.appointment) throw new Error(data.error || 'Unable to reserve this slot.');
      setBookingConfirmation(`${data.appointment.id} · ${data.appointment.hubName} · ${data.appointment.date} at ${data.appointment.timeSlot}`);
      trackNorthlineEvent('Dock Slot Reserved', 'Dock Scheduling');
      setAvailableSlots((slots) => slots.filter((slot) => slot !== selectedSlot));
      setSelectedSlot('');
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : 'Unable to reserve this slot.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !businessEmail.trim()) return;
    setAccountLoading(true);
    setAccountError(null);
    try {
      const response = await northlineApiFetch('/accounts/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, contactEmail: businessEmail, monthlyVolume: monthlyLoads }),
      });
      const data = (await response.json()) as { requestId?: string; error?: string };
      if (!response.ok || !data.requestId) throw new Error(data.error || 'Unable to submit account request.');
      setAccountRequestId(data.requestId);
      setAccountSubmitted(true);
      trackNorthlineEvent('Commercial Account Requested', 'Commercial Account');
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Unable to submit account request.');
    } finally {
      setAccountLoading(false);
    }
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
              <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-5 rounded-xl border border-cyan-400/25 bg-[#070b11]/70 p-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <FileUp className="h-4 w-4 text-cyan-300" />
                    Read a shipping document
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Upload a BOL, packing list, weight ticket, or customs document. Gemini extracts shipment details and flags items for review.
                  </p>
                  <label htmlFor="shipping-document" className="block text-[11px] font-medium text-slate-200">PDF, JPG, PNG, or WEBP · up to 8 MB</label>
                  <input
                    id="shipping-document"
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0] ?? null;
                      setDocumentError(file && file.size > 8 * 1024 * 1024 ? 'Choose a file under 8 MB.' : null);
                      setDocumentAnalysis(null);
                      setDocumentFile(file && file.size <= 8 * 1024 * 1024 ? file : null);
                    }}
                    className="block w-full text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-white/15"
                  />
                  {documentFile && <p className="truncate text-[11px] text-cyan-200">{documentFile.name} · {(documentFile.size / (1024 * 1024)).toFixed(2)} MB</p>}
                  <button
                    type="button"
                    disabled={!documentFile || documentLoading}
                    onClick={() => void handleDocumentAnalyze()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0047FF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#195EFF] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {documentLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                    {documentLoading ? 'Reading document…' : 'Extract shipment details'}
                  </button>
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    The file is sent to Gemini for analysis and is not stored by Northline. Review extracted values; CRM is updated only when you submit the quote.
                  </p>
                  {documentError && <p role="alert" className="text-xs text-rose-300">{documentError}</p>}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {documentAnalysis ? (
                    <motion.div
                      key="document-analysis"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3 rounded-lg border border-white/10 bg-black/20 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-semibold text-white">{documentAnalysis.documentType || 'Document'} · Extracted details</div>
                        <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-[10px] font-semibold text-cyan-200">Model confidence {documentAnalysis.confidenceScore}%</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                        {[
                          ['Shipper', documentAnalysis.shipperName],
                          ['Consignee', documentAnalysis.consigneeName],
                          ['Pickup', documentAnalysis.pickupLocation],
                          ['Delivery', documentAnalysis.destinationLocation],
                          ['Cargo', documentAnalysis.cargoDescription],
                          ['Weight', documentAnalysis.weightLbs > 0 ? `${documentAnalysis.weightLbs.toLocaleString()} lbs` : 'Not found'],
                          ['Pallets', documentAnalysis.palletCount > 0 ? String(documentAnalysis.palletCount) : 'Not found'],
                          ['Pickup date', documentAnalysis.requestedPickupDate || 'Not found'],
                          ['BOL', documentAnalysis.bolNumber || 'Not found'],
                          ['PO', documentAnalysis.poNumber || 'Not found'],
                          ['Equipment', documentAnalysis.equipmentRequirement || 'Not found'],
                          ['Temperature', documentAnalysis.temperatureRequirement || 'Not found'],
                          ['Hazmat class', documentAnalysis.hazmatClass || 'Not found'],
                        ].map(([label, value]) => (
                          <div key={label} className="min-w-0">
                            <div className="text-slate-500">{label}</div>
                            <div className="truncate text-slate-100" title={value}>{value}</div>
                          </div>
                        ))}
                      </div>
                      {(documentAnalysis.missingFields.length > 0 || documentAnalysis.complianceFlags.length > 0) && (
                        <div className="space-y-2 border-t border-white/10 pt-3">
                          {documentAnalysis.missingFields.length > 0 && (
                            <div className="text-[11px] text-amber-200">Missing: {documentAnalysis.missingFields.join(' · ')}</div>
                          )}
                          {documentAnalysis.complianceFlags.map((flag, index) => (
                            <div key={`${flag}-${index}`} className="flex items-start gap-2 text-[11px] text-rose-200">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>{flag}</span>
                            </div>
                          ))}
                          <p className="text-[10px] text-slate-500">Flags are prompts for dispatch review, not compliance determinations.</p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={applyDocumentAnalysis}
                        className="rounded-lg border border-cyan-300/35 bg-cyan-400/10 px-3 py-2 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-400/20"
                      >
                        Apply extracted shipment fields
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="document-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-white/12 px-5 text-center text-xs text-slate-500"
                    >
                      Shipment details and review flags will appear here.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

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
                      min={new Date().toISOString().slice(0, 10)}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
                    <label htmlFor="quote-company" className="block text-xs font-medium text-slate-200 mb-1">
                      Company (optional)
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      placeholder="Company name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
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
                      placeholder="+1 214 555 0194"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      pattern="[+][1-9][0-9 ]{7,18}"
                      title="Use international format, for example +12145550194."
                      className="w-full h-10 px-3.5 rounded-lg bg-[#070b11]/75 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-start gap-2.5 rounded-lg border border-white/10 bg-black/15 p-3 text-[11px] leading-relaxed text-slate-300">
                    <input
                      type="checkbox"
                      checked={smsTransactionalOptIn}
                      onChange={(event) => setSmsTransactionalOptIn(event.target.checked)}
                      className="mt-0.5 accent-cyan-400"
                    />
                    <span>Text me transactional quote, dock reservation, and load status updates from Northline Logistics. Message frequency varies; message and data rates may apply. Reply STOP to opt out. Consent is optional and not required to request a quote.</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={quoteLoading}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] disabled:opacity-70 text-white font-semibold text-sm transition-colors cursor-pointer disabled:cursor-wait"
                >
                  {quoteLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {quoteLoading ? 'Calculating protected estimate…' : 'Calculate Rate & Add to CRM'}
                </button>
                {quoteError && (
                  <p role="alert" className="text-sm text-rose-300" aria-live="polite">
                    {quoteError}
                  </p>
                )}
              </form>

              <div className="lg:col-span-4 space-y-4">
                <AnimatePresence mode="wait" initial={false}>
                {quoteSubmitted ? (
                  <motion.div
                    key={quoteSubmitted.refId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: 'easeOut' }}
                    className="p-6 rounded-xl bg-[#070b11]/75 border border-cyan-400/45"
                  >
                    <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{quoteSubmitted.requiresEscalation ? 'Review Required · Saved to CRM' : 'Estimate Generated · Saved to CRM'}</span>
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
                        <span className="text-slate-400">Estimated Linehaul</span>
                        <span className="font-mono-tabular text-cyan-400 font-bold">
                          {quoteSubmitted.estimatedRate}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 mt-4">
                      {quoteSubmitted.requiresEscalation
                        ? 'A Northline specialist must approve this estimate before it can be offered.'
                        : 'Planning estimate only. Final price and capacity require Northline confirmation.'}{' '}
                      The request is logged for <span className="text-white">{contactEmail}</span>.
                    </p>
                    {!quoteSubmitted.requiresEscalation && (
                      <div className="mt-5 border-t border-white/10 pt-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <CalendarCheck2 className="w-4 h-4 text-cyan-400" />
                          Reserve a pickup dock window
                        </div>
                        {bookingConfirmation ? (
                          <div role="status" className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs text-emerald-200">
                            Dock window reserved: {bookingConfirmation}. Final freight price and load capacity still need Northline confirmation.
                          </div>
                        ) : (
                          <>
                            {slotsLoading ? (
                              <p className="text-xs text-slate-300">Checking live dock availability…</p>
                            ) : availableSlots.length ? (
                              <div className="grid grid-cols-2 gap-2">
                                {availableSlots.map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setSelectedSlot(slot)}
                                    aria-pressed={selectedSlot === slot}
                                    className={`rounded-lg border px-3 py-2 text-xs transition-colors ${selectedSlot === slot ? 'border-cyan-300 bg-cyan-400/15 text-white' : 'border-white/15 bg-[#070b11]/70 text-slate-200 hover:border-cyan-400/60'}`}
                                  >
                                    {slot}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-300">No dock windows are available for this date. Choose another pickup date.</p>
                            )}
                            <button
                              type="button"
                              disabled={!selectedSlot || bookingLoading || slotsLoading}
                              onClick={() => void handleReserveDockSlot()}
                              className="w-full rounded-lg bg-[#0047FF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#195EFF] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {bookingLoading ? 'Reserving dock window…' : 'Reserve Selected Pickup Window'}
                            </button>
                          </>
                        )}
                        {bookingError && <p role="alert" className="text-xs text-rose-300">{bookingError}</p>}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="quote-guidance"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="p-6 rounded-xl bg-[#070b11]/60 border border-white/12 space-y-4"
                  >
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
                  </motion.div>
                )}
                </AnimatePresence>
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
                  Request review for Net-30 terms, contracted lanes, and Northline customer portal access.
                </p>

                {accountSubmitted ? (
                  <div className="p-4 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-300 space-y-2">
                    <div className="font-semibold text-white">
                      Commercial Application Received for {companyName}
                    </div>
                    <p>Request {accountRequestId} is in the Northline sales review queue. No billing terms or portal credentials are issued automatically.</p>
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
                        <option value="5-20">5–20 loads / month</option>
                        <option value="20-50">20–50 loads / month</option>
                        <option value="50-150">50–150 loads / month (Dedicated Fleet)</option>
                        <option value="150+">150+ loads / month (Enterprise Contract)</option>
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
                      disabled={accountLoading}
                      className="w-full h-11 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer disabled:cursor-wait"
                    >
                      {accountLoading ? 'Submitting request…' : 'Request Commercial Account Review'}
                    </button>
                    {accountError && <p role="alert" className="text-sm text-rose-300">{accountError}</p>}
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
