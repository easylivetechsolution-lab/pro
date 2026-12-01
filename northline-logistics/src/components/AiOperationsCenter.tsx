import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  Calendar,
  CheckCheck,
  Clock,
  Globe,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  Shield,
  Users,
} from 'lucide-react';
import type {
  AiOpsStateSnapshot,
  AppointmentBooking,
  BiReportResult,
} from '../data/aiOpsTypes';
import { ROUTE_HUBS } from '../data/freightData';
import { northlineApiFetch } from '../lib/northlineApi';

interface AiOperationsCenterProps {
  opsState: AiOpsStateSnapshot;
  onSyncSnapshot: (snapshot: AiOpsStateSnapshot) => void;
  onAskAiWithPrompt: (prompt: string) => void;
}

type OpsTab = 'leads' | 'appointments' | 'emails' | 'bi' | 'admin';

const STANDARD_SLOTS = ['08:00 AM', '10:30 AM', '01:30 PM', '04:00 PM'];

export const AiOperationsCenter: React.FC<AiOperationsCenterProps> = ({
  opsState,
  onSyncSnapshot,
  onAskAiWithPrompt,
}) => {
  const [activeTab, setActiveTab] = useState<OpsTab>('leads');
  const [biLoading, setBiLoading] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [emailDeliveryConfigured, setEmailDeliveryConfigured] = useState(false);
  const [smsDeliveryConfigured, setSmsDeliveryConfigured] = useState(false);
  const [emailSendingId, setEmailSendingId] = useState<string | null>(null);
  const [smsSendingId, setSmsSendingId] = useState<string | null>(null);
  const [actionBannerMsg, setActionBannerMsg] = useState<string | null>(null);
  const [errorBannerMsg, setErrorBannerMsg] = useState<string | null>(null);

  // Appointment Form State
  const [aptHubId, setAptHubId] = useState('dallas');
  const [aptDate, setAptDate] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [aptSlot, setAptSlot] = useState('10:30 AM');
  const [aptName, setAptName] = useState('');
  const [aptEmail, setAptEmail] = useState('');
  const [aptPickup, setAptPickup] = useState('Dallas, TX');
  const [aptDest, setAptDest] = useState('Los Angeles, CA');
  const [aptCargo, setAptCargo] = useState('Palletized Industrial Freight');

  // Site Content Admin Draft
  const [bannerDraft, setBannerDraft] = useState(opsState.siteContent.bannerHeadline);
  const [corridorDraft, setCorridorDraft] = useState(opsState.siteContent.featuredCorridor);

  useEffect(() => {
    let active = true;
    northlineApiFetch('/emails/status')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active) setEmailDeliveryConfigured(data?.configured === true);
      })
      .catch(() => {
        if (active) setEmailDeliveryConfigured(false);
      });
    northlineApiFetch('/sms/status')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active) setSmsDeliveryConfigured(data?.configured === true);
      })
      .catch(() => {
        if (active) setSmsDeliveryConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = opsState.notifications.filter((n) => !n.read).length;

  const bookedSlotsForSelectedDate = useMemo(() => {
    return new Set(
      opsState.appointments
        .filter((a) => a.hubId === aptHubId && a.date === aptDate && a.status !== 'Completed')
        .map((a) => a.timeSlot)
    );
  }, [opsState.appointments, aptHubId, aptDate]);

  const visitorTopicBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of opsState.visitorEvents) {
      counts.set(ev.interestTag, (counts.get(ev.interestTag) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }, [opsState.visitorEvents]);

  const visitorActionCounts = useMemo(() => ({
    pageViews: opsState.visitorEvents.filter((event) => event.action === 'Walkthrough View' || event.action === 'Opened Dedicated Page').length,
    quoteStarts: opsState.visitorEvents.filter((event) => event.action === 'Quote Started').length,
    quotesSubmitted: opsState.visitorEvents.filter((event) => event.action === 'Quote Submitted').length,
    dockSlots: opsState.visitorEvents.filter((event) => event.action === 'Dock Slot Reserved').length,
    accounts: opsState.visitorEvents.filter((event) => event.action === 'Commercial Account Requested').length,
    documents: opsState.visitorEvents.filter((event) => event.action === 'Shipment Document Analyzed').length,
  }), [opsState.visitorEvents]);

  const handleGenerateBiReport = async () => {
    setBiLoading(true);
    setErrorBannerMsg(null);
    setActionBannerMsg(null);
    try {
      const res = await northlineApiFetch('/ai/bi-report', { method: 'POST' });
      const data = (await res.json()) as {
        report?: BiReportResult;
        snapshot?: AiOpsStateSnapshot;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to generate BI report');
      if (data.snapshot) onSyncSnapshot(data.snapshot);
      setActionBannerMsg('Executive BI performance report updated from live visitor & CRM telemetry.');
    } catch (err) {
      setErrorBannerMsg(err instanceof Error ? err.message : 'Unable to generate BI report.');
    } finally {
      setBiLoading(false);
    }
  };

  const handleRunRecoverySweep = async () => {
    setRecoveryLoading(true);
    setErrorBannerMsg(null);
    setActionBannerMsg(null);
    try {
      const res = await northlineApiFetch('/ai/recover-enquiries', { method: 'POST' });
      const data = (await res.json()) as {
        message?: string;
        snapshot?: AiOpsStateSnapshot;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to run recovery sweep');
      if (data.snapshot) onSyncSnapshot(data.snapshot);
      setActionBannerMsg(data.message || 'Recovery emails generated and logged.');
    } catch (err) {
      setErrorBannerMsg(err instanceof Error ? err.message : 'Unable to prepare recovery email drafts.');
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptName.trim() || !aptEmail.trim()) return;
    setErrorBannerMsg(null);
    const res = await northlineApiFetch('/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hubId: aptHubId,
        date: aptDate,
        timeSlot: aptSlot,
        customerName: aptName.trim(),
        customerEmail: aptEmail.trim(),
        pickupLocation: aptPickup.trim(),
        destinationLocation: aptDest.trim(),
        cargoType: aptCargo.trim(),
        serviceType: 'Full Truckload (FTL)',
      }),
    });
    const data = (await res.json()) as {
      booking?: AppointmentBooking;
      snapshot?: AiOpsStateSnapshot;
      error?: string;
    };
    if (!res.ok || !data.booking) {
      setErrorBannerMsg(data.error || 'Unable to reserve that dock window. Refresh availability and try another slot.');
      return;
    }
    if (data.snapshot) onSyncSnapshot(data.snapshot);
    setAptName('');
    setAptEmail('');
    setActionBannerMsg(
      `Appointment ${data.booking?.id ?? ''} confirmed on ${aptDate} (${aptSlot}); the confirmation email is queued.`
    );
  };

  const handleSendReminder = async (id: string) => {
    const res = await northlineApiFetch(`/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remind' }),
    });
    const data = (await res.json()) as { snapshot?: AiOpsStateSnapshot; error?: string; emailStatus?: 'Sent' | 'Queued' };
    if (!res.ok || !data.snapshot) {
      setErrorBannerMsg(data.error || 'Unable to queue the appointment reminder.');
      return;
    }
    if (data.snapshot) onSyncSnapshot(data.snapshot);
    setActionBannerMsg(data.emailStatus === 'Sent'
      ? `Reminder email sent for appointment ${id}.`
      : `Reminder email queued for appointment ${id}; configure Resend to deliver it.`);
  };

  const handleSendQueuedEmail = async (id: string) => {
    setEmailSendingId(id);
    setErrorBannerMsg(null);
    try {
      const response = await northlineApiFetch(`/emails/${id}/send`, { method: 'POST' });
      const data = (await response.json()) as {
        email?: AiOpsStateSnapshot['emails'][number];
        snapshot?: AiOpsStateSnapshot;
        error?: string;
      };
      if (data.snapshot) onSyncSnapshot(data.snapshot);
      if (!response.ok || !data.email) throw new Error(data.error || 'Unable to send this email.');
      setActionBannerMsg(`Email ${id} delivered through Resend.`);
    } catch (error) {
      setErrorBannerMsg(error instanceof Error ? error.message : 'Unable to send this email.');
    } finally {
      setEmailSendingId(null);
    }
  };

  const handleSendQueuedSms = async (id: string) => {
    setSmsSendingId(id);
    setErrorBannerMsg(null);
    try {
      const response = await northlineApiFetch(`/sms/${id}/send`, { method: 'POST' });
      const data = await response.json() as { snapshot?: AiOpsStateSnapshot; error?: string };
      if (data.snapshot) onSyncSnapshot(data.snapshot);
      if (!response.ok) throw new Error(data.error || 'Unable to send this SMS.');
      setActionBannerMsg(`SMS ${id} accepted by Twilio; delivery status will update through the provider callback.`);
    } catch (error) {
      setErrorBannerMsg(error instanceof Error ? error.message : 'Unable to send this SMS.');
    } finally {
      setSmsSendingId(null);
    }
  };

  const handleRetrySms = async (id: string) => {
    setSmsSendingId(id);
    setErrorBannerMsg(null);
    try {
      const response = await northlineApiFetch(`/sms/${id}/retry`, { method: 'POST' });
      const data = await response.json() as { message?: { id: string }; snapshot?: AiOpsStateSnapshot; error?: string };
      if (data.snapshot) onSyncSnapshot(data.snapshot);
      if (!response.ok || !data.message) throw new Error(data.error || 'Unable to create a new SMS attempt.');
      setActionBannerMsg(`New SMS attempt ${data.message.id} created after checking current consent.`);
    } catch (error) {
      setErrorBannerMsg(error instanceof Error ? error.message : 'Unable to create a new SMS attempt.');
    } finally {
      setSmsSendingId(null);
    }
  };

  const handleRescheduleNextDay = async (apt: AppointmentBooking) => {
    const nextDate = new Date(new Date(apt.date).getTime() + 86400000).toISOString().slice(0, 10);
    const res = await northlineApiFetch(`/appointments/${apt.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: nextDate }),
    });
    const data = (await res.json()) as { snapshot?: AiOpsStateSnapshot; error?: string };
    if (!res.ok || !data.snapshot) {
      setErrorBannerMsg(data.error || 'Unable to reschedule this appointment. Refresh availability and try again.');
      return;
    }
    if (data.snapshot) onSyncSnapshot(data.snapshot);
    setActionBannerMsg(`Appointment ${apt.id} rescheduled to ${nextDate}.`);
  };

  const handleMarkAllRead = async () => {
    const res = await northlineApiFetch('/notifications/read-all', { method: 'POST' });
    const data = (await res.json()) as { snapshot?: AiOpsStateSnapshot };
    if (data.snapshot) onSyncSnapshot(data.snapshot);
  };

  const handleUpdatePolicy = async (patch: Record<string, unknown>) => {
    const res = await northlineApiFetch('/policy', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { snapshot?: AiOpsStateSnapshot };
    if (data.snapshot) onSyncSnapshot(data.snapshot);
    setActionBannerMsg('AI decision limits updated.');
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await northlineApiFetch('/site-content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bannerHeadline: bannerDraft,
        featuredCorridor: corridorDraft,
        lastUpdatedBy: 'Admin Operations',
      }),
    });
    const data = (await res.json()) as { snapshot?: AiOpsStateSnapshot };
    if (data.snapshot) onSyncSnapshot(data.snapshot);
    setActionBannerMsg('Live website operations banner updated immediately.');
  };

  return (
    <section id="ai-ops" className="relative w-full space-y-6 py-2">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-cyan-400 mb-1.5">
            Autonomous Operations Engine · Guardrails, Qualification, Scheduling &amp; BI
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            Business Operations &amp; Intelligence Center
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onAskAiWithPrompt('I want to transport goods from Texas to California')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs transition-colors cursor-pointer self-start lg:self-auto"
        >
          <Bot className="w-4 h-4" />
          <span>Test Texas → California AI Journey</span>
        </button>
      </div>

      {actionBannerMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-200 flex items-center justify-between gap-3">
          <span>{actionBannerMsg}</span>
          <button
            type="button"
            onClick={() => setActionBannerMsg(null)}
            className="text-emerald-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorBannerMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/12 border border-rose-500/35 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>{errorBannerMsg}</span>
          <button
            type="button"
            onClick={() => setErrorBannerMsg(null)}
            className="text-rose-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 5-Pillar Tab Selector */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#080d14]/70 border border-white/12">
        {(
          [
            { id: 'leads', label: 'Lead Qualification & CRM', icon: Users },
            { id: 'appointments', label: 'Appointments & Slots', icon: Calendar },
            { id: 'emails', label: 'Emails & Recovery', icon: Mail },
            { id: 'bi', label: 'BI & Visitor Analytics', icon: BarChart3 },
            {
              id: 'admin',
              label: `Admin, Alerts (${unreadCount}) & Limits`,
              icon: Shield,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0047FF] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/8'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LEAD QUALIFICATION & CRM SYNC */}
      {activeTab === 'leads' && (
        <div className="bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                AI Lead Scoring &amp; Sales Qualification Queue
              </h2>
              <p className="text-xs text-slate-300">
                Hot threshold locked at {opsState.policy.hotLeadThreshold}/100. Quote follow-up drafts use a 2-hour, 24-hour, and 3-day schedule; auto-recovery is {opsState.policy.autoRecoverQuotes ? 'enabled' : 'paused'}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleRunRecoverySweep()}
              disabled={recoveryLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-[#0047FF] hover:text-white text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {recoveryLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>Prepare Due Recovery Drafts</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/12 text-[11px] text-slate-400">
                  <th className="py-2 pr-3 font-medium">Account / Contact</th>
                  <th className="py-2 px-3 font-medium">Lane &amp; Cargo</th>
                  <th className="py-2 px-3 font-medium">AI Qualification</th>
                  <th className="py-2 px-3 font-medium">Stage &amp; Assignee</th>
                  <th className="py-2 pl-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-xs">
                {opsState.crmRecords.map((rec) => {
                  const meta = opsState.leadMeta[rec.id];
                  const score = meta?.leadScore ?? 72;
                  const tier = meta?.leadTier ?? 'Warm';
                  return (
                    <tr key={rec.id} className="hover:bg-white/5">
                      <td className="py-3 pr-3">
                        <div className="font-mono-tabular text-[11px] text-cyan-400">{rec.id}</div>
                        <div className="font-semibold text-white">{rec.accountName}</div>
                        {meta?.smsTransactionalOptIn && !meta.smsOptedOutAt && (
                          <div className="text-[10px] text-emerald-300">
                            SMS opted in{meta.smsConsentAt ? ` · ${new Date(meta.smsConsentAt).toLocaleDateString()}` : ''}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-400">
                          {rec.contactPerson} · {rec.contactEmail}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-200">
                        <div className="font-medium">{rec.lane}</div>
                        <div className="text-[11px] text-slate-400">
                          {meta?.cargoType ?? rec.equipment}
                          {meta?.pickupDate ? ` · Pickup ${meta.pickupDate}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular font-bold text-white">{score}/100</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tier === 'Hot'
                                ? 'bg-[#0047FF] text-white'
                                : tier === 'Warm'
                                  ? 'bg-cyan-500/20 text-cyan-300'
                                  : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {tier}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Via {meta?.qualifiedBy ?? 'AI Assistant'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">
                          {rec.stage} · ${rec.estimatedValue.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-400">{rec.assignedWorker}</div>
                        <div className="text-[10px] text-cyan-200/80">
                          {rec.stage !== 'Quoted'
                            ? 'Recovery inactive'
                            : meta?.nextRecoveryAt
                              ? `Next draft ${new Date(meta.nextRecoveryAt).toLocaleString()}`
                              : (meta?.recoveryCount ?? 0) >= 3
                                ? 'Recovery sequence complete'
                                : 'Recovery schedule unavailable'}
                        </div>
                      </td>
                      <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                        {rec.stage === 'Quoted' && opsState.appointments.some((apt) => apt.relatedCrmId === rec.id) && (
                          <button
                            type="button"
                            onClick={async () => {
                              const total = window.prompt('Staff-approved full freight amount in USD:', String(rec.estimatedValue));
                              if (total === null) return;
                              const deposit = window.prompt('Deposit percentage (1–100):', '25');
                              if (deposit === null) return;
                              setErrorBannerMsg(null);
                              try {
                                const response = await northlineApiFetch(`/crm/${rec.id}/payment-link`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approvedTotalCents: Math.round(Number(total) * 100), depositPercent: Number(deposit) }) });
                                const data = await response.json() as { checkoutUrl?: string; snapshot?: AiOpsStateSnapshot; error?: string };
                                if (!response.ok) throw new Error(data.error || 'Could not create payment checkout.');
                                if (data.snapshot) onSyncSnapshot(data.snapshot);
                                if (data.checkoutUrl) window.open(data.checkoutUrl, '_blank', 'noopener,noreferrer');
                                setActionBannerMsg(`Deposit checkout created for ${rec.accountName}; load status will update only after Stripe confirms payment.`);
                              } catch (error) { setErrorBannerMsg(error instanceof Error ? error.message : 'Could not create payment checkout.'); }
                            }}
                            className="px-2.5 py-1.5 rounded bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-[11px] cursor-pointer"
                          >
                            Deposit Link
                          </button>
                        )}
                        {opsState.payments?.filter((payment) => payment.crmLeadId === rec.id).map((payment) => (
                          <a key={payment.id} href={payment.checkoutUrl} target="_blank" rel="noreferrer" className="text-[10px] text-cyan-300 underline">
                            {payment.status} · ${(payment.depositCents / 100).toLocaleString()}
                          </a>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            onAskAiWithPrompt(
                              `Prepare and queue a personalized follow-up email draft for staff review for CRM ${rec.id} (${rec.accountName}, lane ${rec.lane}). Do not claim a rate or capacity is held.`
                            )
                          }
                          className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium cursor-pointer"
                        >
                          Draft Follow-Up
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENT MANAGEMENT */}
      {activeTab === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 sm:p-6">
          <form onSubmit={handleBookAppointment} className="lg:col-span-5 space-y-3.5">
            <h2 className="font-display text-2xl font-bold text-white">
              Check Slots &amp; Schedule Pickup
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Origin Terminal</label>
                <select
                  value={aptHubId}
                  onChange={(e) => setAptHubId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
                >
                  {ROUTE_HUBS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.city}, {h.state}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Date</label>
                <input
                  type="date"
                  value={aptDate}
                  onChange={(e) => setAptDate(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-300 mb-1.5">Available Time Slots</div>
              <div className="grid grid-cols-2 gap-2">
                {STANDARD_SLOTS.map((slot) => {
                  const taken = bookedSlotsForSelectedDate.has(slot);
                  const selected = aptSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => setAptSlot(slot)}
                      className={`py-2 px-3 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors ${
                        taken
                          ? 'bg-white/5 border-white/8 text-slate-500 line-through cursor-not-allowed'
                          : selected
                            ? 'bg-[#0047FF] border-cyan-400 text-white cursor-pointer'
                            : 'bg-[#070b11] border-white/15 text-slate-200 hover:border-cyan-400 cursor-pointer'
                      }`}
                    >
                      {slot} {taken ? '(Booked)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Customer Name"
                value={aptName}
                onChange={(e) => setAptName(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={aptEmail}
                onChange={(e) => setAptEmail(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={aptPickup}
                onChange={(e) => setAptPickup(e.target.value)}
                placeholder="Pickup Location"
                className="h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
              <input
                type="text"
                value={aptDest}
                onChange={(e) => setAptDest(e.target.value)}
                placeholder="Destination"
                className="h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
            </div>

            <input
              type="text"
              value={aptCargo}
              onChange={(e) => setAptCargo(e.target.value)}
              placeholder="Cargo Type & Weight"
              className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
            />

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
            >
              Confirm Slot &amp; Send Email Confirmation
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Confirmed Dock &amp; Pickup Appointments ({opsState.appointments.length})</span>
            </h3>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {opsState.appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 rounded-xl bg-[#070b11]/75 border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular text-cyan-400 font-bold">{apt.id}</span>
                      <span className="font-semibold text-white">{apt.companyName}</span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-slate-200">
                        {apt.status}
                      </span>
                      <span className="text-[10px] text-sky-300">By {apt.createdBy}</span>
                    </div>
                    <div className="text-xs text-slate-300">
                      {apt.date} at <strong className="text-white">{apt.timeSlot}</strong> ·{' '}
                      {apt.hubName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {apt.pickupLocation} → {apt.destinationLocation} · {apt.cargoType}
                    </div>
                  </div>
                    {apt.equipmentRecommendation && (
                      <div className="mt-2 rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-[11px]">
                        <div className="font-semibold text-cyan-200">Suggested equipment · {apt.equipmentRecommendation.model}</div>
                        <div className="mt-0.5 text-slate-400">{apt.equipmentRecommendation.reason}</div>
                      </div>
                    )}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleRescheduleNextDay(apt)}
                      className="px-2.5 py-1.5 rounded bg-white/8 hover:bg-white/15 text-[11px] text-slate-200 cursor-pointer"
                    >
                      +1 Day
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSendReminder(apt.id)}
                      className="px-2.5 py-1.5 rounded bg-[#0047FF]/22 hover:bg-[#0047FF] text-cyan-300 hover:text-white text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      Send Reminder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FOLLOW-UPS & EMAIL COMMUNICATION */}
      {activeTab === 'emails' && (
        <div className="bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Automated Follow-Ups &amp; Customer Messaging Outbox
              </h2>
              <p className="text-xs text-slate-300">
                Email: {emailDeliveryConfigured ? 'Resend connected' : 'not configured; messages stay queued'} Â· SMS: {smsDeliveryConfigured ? 'Twilio connected' : 'not configured; messages stay queued'}. SMS is sent only to opted-in contacts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleRunRecoverySweep()}
              disabled={recoveryLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
            >
              {recoveryLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Recover Stalled Enquiries Now</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {opsState.emails.map((eml) => (
              <div
                key={eml.id}
                className="p-4 rounded-xl bg-[#070b11]/75 border border-white/12 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/18 text-cyan-300 font-semibold text-[10px]">
                    {eml.category}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${eml.status === 'Sent' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-200'}`}>
                    {eml.status}
                  </span>
                </div>
                <div className="font-mono-tabular text-[10px] text-slate-500">
                  {eml.id} · {eml.sentAt ? new Date(eml.sentAt).toLocaleString() : eml.createdAt}
                </div>
                <div className="text-xs font-bold text-white">{eml.subject}</div>
                <div className="text-[11px] text-slate-400">
                  To: {eml.toName} ({eml.toEmail})
                </div>
                <p className="text-xs text-slate-200 leading-relaxed pt-1 border-t border-white/8">
                  {eml.body}
                </p>
                {eml.deliveryError && <p className="text-[11px] text-rose-300">Delivery issue: {eml.deliveryError}</p>}
                {eml.status === 'Queued' && (
                  <button
                    type="button"
                    onClick={() => void handleSendQueuedEmail(eml.id)}
                    disabled={!emailDeliveryConfigured || emailSendingId === eml.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0047FF] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#195EFF] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {emailSendingId === eml.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Send with Resend
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-3 border-t border-white/10 pt-5">
            <div>
              <h3 className="font-display text-xl font-bold text-white">Transactional SMS Outbox</h3>
              <p className="mt-1 text-xs text-slate-400">Messages are queued only after opt-in; consent and destination are checked again before delivery. Ambiguous or failed sends are not retried automatically; staff can create a new attempt after checking status and current consent.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(opsState.smsMessages ?? []).map((sms) => (
                <div key={sms.id} className="space-y-2 rounded-xl border border-white/12 bg-[#070b11]/75 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">{sms.category}</span>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${sms.status === 'Delivered' ? 'bg-emerald-500/15 text-emerald-300' : sms.status === 'Accepted' ? 'bg-cyan-500/15 text-cyan-200' : sms.status === 'Failed' || sms.status === 'Blocked' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-200'}`}>{sms.status}</span>
                  </div>
                  <div className="font-mono-tabular text-[10px] text-slate-500">{sms.id} Â· {sms.crmLeadId} Â· {sms.toNumber}</div>
                  <p className="text-xs leading-relaxed text-slate-200">{sms.body}</p>
                  {sms.deliveryError && <p className="text-[11px] text-rose-300">Delivery issue: {sms.deliveryError}</p>}
                  {sms.status === 'Queued' && (
                    <button type="button" onClick={() => void handleSendQueuedSms(sms.id)} disabled={!smsDeliveryConfigured || smsSendingId === sms.id} className="inline-flex items-center gap-2 rounded-lg bg-[#0047FF] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#195EFF] disabled:cursor-not-allowed disabled:opacity-50">
                      {smsSendingId === sms.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Send with Twilio
                    </button>
                  )}
                  {(sms.status === 'Failed' || sms.status === 'Blocked') && (
                    <button type="button" onClick={() => void handleRetrySms(sms.id)} disabled={smsSendingId === sms.id} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50">
                      Create new attempt
                    </button>
                  )}
                </div>
              ))}
              {(opsState.smsMessages ?? []).length === 0 && <p className="text-xs text-slate-400">No SMS messages queued. Messages are created only for contacts who opt in.</p>}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BUSINESS INTELLIGENCE & VISITOR ANALYTICS */}
      {activeTab === 'bi' && (
        <div className="bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Visitor Behavior &amp; Executive Business Intelligence
              </h2>
              <p className="text-xs text-slate-300">
                First-party event totals from the most recent 2,000 site actions. Counts can include repeat visits; no visitor identity or cross-site tracking is stored.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleGenerateBiReport()}
              disabled={biLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
            >
              {biLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>Generate AI BI Report</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              ['Page views', visitorActionCounts.pageViews],
              ['Quote starts', visitorActionCounts.quoteStarts],
              ['Quotes submitted', visitorActionCounts.quotesSubmitted],
              ['Dock slots reserved', visitorActionCounts.dockSlots],
              ['Account requests', visitorActionCounts.accounts],
              ['Documents analyzed', visitorActionCounts.documents],
            ].map(([label, count]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-[#070b11]/70 p-3">
                <div className="font-mono-tabular text-xl font-bold text-cyan-300">{count}</div>
                <div className="mt-1 text-[11px] text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          {opsState.latestBiReport && (
            <div className="p-5 rounded-xl bg-[#0a1320]/85 border border-cyan-400/35 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-cyan-300">
                  {opsState.latestBiReport.headline}
                </h3>
                <span className="font-mono-tabular text-xs text-slate-300">
                  Lead-to-load conversion: {opsState.latestBiReport.conversionRatePct}% ·{' '}
                  {opsState.latestBiReport.generatedAt}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {opsState.latestBiReport.executiveSummary}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-white/10 text-xs">
                <div>
                  <div className="font-bold text-emerald-300 mb-1.5">Opportunities</div>
                  <ul className="space-y-1 text-slate-300 list-disc pl-4">
                    {opsState.latestBiReport.topOpportunities.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-rose-300 mb-1.5">Potential Problems</div>
                  <ul className="space-y-1 text-slate-300 list-disc pl-4">
                    {opsState.latestBiReport.potentialProblems.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-cyan-300 mb-1.5">Recommended Next Steps</div>
                  <ul className="space-y-1 text-slate-300 list-disc pl-4">
                    {opsState.latestBiReport.recommendedActions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-[#070b11]/70 border border-white/10 space-y-3">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Visitor Interest Events</span>
              </div>
              <div className="space-y-2.5">
                {visitorTopicBreakdown.map((item) => {
                  const maxCount = visitorTopicBreakdown[0]?.count || 1;
                  const pct = Math.round((item.count / maxCount) * 100);
                  return (
                    <div key={item.tag} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-200">{item.tag}</span>
                        <span className="font-mono-tabular text-cyan-400">{item.count} events</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#0047FF] to-cyan-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#070b11]/70 border border-white/10 space-y-2.5">
              <div className="text-xs font-bold text-white">Recent Visitor Activity</div>
              <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                {opsState.visitorEvents.length === 0 && (
                  <p className="text-xs text-slate-400">No visitor events recorded yet. This stream fills as visitors browse and use the quote, account, and booking flows.</p>
                )}
                {opsState.visitorEvents.slice(0, 12).map((ev) => (
                  <div
                    key={ev.id}
                    className="py-1.5 border-b border-white/8 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="text-white font-medium">{ev.topic}</span>
                      <span className="text-slate-400"> · {ev.action}</span>
                    </div>
                    <span className="font-mono-tabular text-[10px] text-cyan-300 shrink-0">
                      #{ev.pageId}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ADMIN, TEAM NOTIFICATIONS, GUARDRAILS & SITE CONTENT */}
      {activeTab === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Team Notifications Feed */}
          <div className="lg:col-span-6 bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyan-400" />
                <span>Internal Staff Notifications</span>
              </h2>
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {opsState.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    n.read
                      ? 'bg-[#070b11]/45 border-white/8 opacity-75'
                      : 'bg-[#0a1320]/85 border-cyan-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-cyan-400">{n.targetTeam}</span>
                    <span className="text-[10px] text-slate-400">{n.createdAt}</span>
                  </div>
                  <div className="font-semibold text-white">{n.title}</div>
                  <p className="text-slate-300">{n.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Defined Guardrails & Site Content Management */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-cyan-400" />
                <span>Defined AI Decision Limits</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Max Auto-Quote ($)</label>
                  <input
                    type="number"
                    value={opsState.policy.maxAutoQuoteUsd}
                    onChange={(e) =>
                      void handleUpdatePolicy({ maxAutoQuoteUsd: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 font-mono-tabular text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Max Auto-Discount (%)</label>
                  <input
                    type="number"
                    value={opsState.policy.maxAutoDiscountPct}
                    onChange={(e) =>
                      void handleUpdatePolicy({ maxAutoDiscountPct: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 font-mono-tabular text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Hot Lead Score</label>
                  <input
                    type="number"
                    value={opsState.policy.hotLeadThreshold}
                    onChange={(e) =>
                      void handleUpdatePolicy({ hotLeadThreshold: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 font-mono-tabular text-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={opsState.policy.allowWebsiteNoticeUpdate}
                  onChange={(e) =>
                    void handleUpdatePolicy({ allowWebsiteNoticeUpdate: e.target.checked })
                  }
                  className="accent-cyan-400"
                />
                <span>Allow AI Assistant to update approved website dispatch banner</span>
              </label>
            </div>

            <form
              onSubmit={handleSaveSiteContent}
              className="bg-[#080d14]/55 border border-white/12 rounded-2xl p-5 space-y-3"
            >
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <span>Approved Website Content Notice</span>
              </h2>
              <div className="text-[11px] text-slate-400">
                Last updated by {opsState.siteContent.lastUpdatedBy} ({opsState.siteContent.updatedAt})
              </div>
              <input
                type="text"
                value={bannerDraft}
                onChange={(e) => setBannerDraft(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
              <input
                type="text"
                value={corridorDraft}
                onChange={(e) => setCorridorDraft(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#070b11] border border-white/15 text-xs text-white"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
                >
                  Save Site Notice
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskAiWithPrompt(
                      'Update the website dispatch banner to announce fast Texas to California I-10 express dry van and reefer capacity available today.'
                    )
                  }
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs cursor-pointer"
                >
                  Let AI Rewrite Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
