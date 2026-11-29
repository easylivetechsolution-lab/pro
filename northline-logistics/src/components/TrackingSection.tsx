import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Clock, PackageCheck, Search, ShieldAlert } from 'lucide-react';
import { GENERATED_IMAGES, SAMPLE_SHIPMENTS, ShipmentRecord } from '../data/freightData';
import { ResilientImage } from './ResilientImage';

interface TrackingSectionProps {
  externalTrackingId: string | null;
}

export const TrackingSection: React.FC<TrackingSectionProps> = ({ externalTrackingId }) => {
  const [query, setQuery] = useState('NL-84920-TX');
  const [activeRecord, setActiveRecord] = useState<ShipmentRecord | null>(
    SAMPLE_SHIPMENTS['NL-84920-TX']
  );
  const [notFoundId, setNotFoundId] = useState<string | null>(null);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [notifySaved, setNotifySaved] = useState(false);

  const lookupShipment = (rawId: string) => {
    const normalized = rawId.trim().toUpperCase();
    setQuery(normalized);
    setNotifySaved(false);
    if (SAMPLE_SHIPMENTS[normalized]) {
      setActiveRecord(SAMPLE_SHIPMENTS[normalized]);
      setNotFoundId(null);
    } else {
      setActiveRecord(null);
      setNotFoundId(normalized);
    }
  };

  useEffect(() => {
    if (externalTrackingId) {
      lookupShipment(externalTrackingId);
    }
  }, [externalTrackingId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    lookupShipment(query);
  };

  const handleNotificationSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    setNotifySaved(true);
  };

  return (
    <section id="tracking" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-1.5">
              Shipment Tracking · Glass Dispatch Mezzanine
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Live Satellite Telemetry &amp; Chain-of-Custody
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-300 mr-1">Sample BOLs:</span>
            {Object.keys(SAMPLE_SHIPMENTS).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => lookupShipment(id)}
                className={`px-3 py-1.5 rounded-lg font-mono-tabular text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  activeRecord?.trackingId === id
                    ? 'bg-[#0047FF] border-cyan-400/60 text-white font-semibold'
                    : 'bg-[#080d14]/55 border-white/15 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Open Translucent Landscape Tracking Console */}
        <div className="bg-[#080d14]/48 border border-white/12 rounded-2xl p-5 sm:p-6 space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Enter tracking or BOL number"
                placeholder="Enter Northline Tracking ID (e.g. NL-84920-TX)"
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#070b11]/75 border border-white/15 font-mono-tabular text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-6 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Track Shipment
            </button>
          </form>

          {notFoundId && (
            <div className="p-4 rounded-xl bg-[#070b11]/65 border border-cyan-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-white">
                    No active load matched &ldquo;{notFoundId}&rdquo;
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Verify your Bill of Lading number or select one of the active sample shipments above.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => lookupShipment('NL-84920-TX')}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Load NL-84920-TX
              </button>
            </div>
          )}

          {activeRecord && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="pb-4 border-b border-white/12">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                    <div>
                      <div className="text-[11px] text-slate-400">Active Tracking ID</div>
                      <div className="font-mono-tabular text-lg font-bold text-white">
                        {activeRecord.trackingId}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">Current Status</div>
                      <div className="text-sm font-semibold text-cyan-400">
                        {activeRecord.status}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                    <span>{activeRecord.origin}</span>
                    <span className="font-mono-tabular text-white font-semibold">
                      {activeRecord.progressPct}% Complete
                    </span>
                    <span>{activeRecord.destination}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden mb-3.5">
                    <div
                      className="h-full bg-gradient-to-r from-[#0047FF] to-cyan-400 transition-all duration-300"
                      style={{ width: `${activeRecord.progressPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <div className="text-[11px] text-slate-400">Estimated Delivery</div>
                      <div className="font-mono-tabular text-xs font-semibold text-white mt-0.5">
                        {activeRecord.eta}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Cargo Weight</div>
                      <div className="font-mono-tabular text-xs font-semibold text-white mt-0.5">
                        {activeRecord.weightLbs}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Thermal Status</div>
                      <div className="font-mono-tabular text-xs font-semibold text-white mt-0.5">
                        {activeRecord.temperature}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Seal / Custody</div>
                      <div className="font-mono-tabular text-xs font-semibold text-white mt-0.5">
                        {activeRecord.sealNumber}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-white mb-2.5">
                    Shipment Scan History &amp; Checkpoints
                  </h3>
                  <div className="space-y-3 pr-1">
                    {activeRecord.checkpoints.map((cp, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {cp.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                          ) : (
                            <Clock className="w-4 h-4 text-slate-500" />
                          )}
                        </div>
                        <div className="flex-1 pb-2 border-b border-white/10 last:border-b-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">{cp.status}</span>
                            <span className="font-mono-tabular text-[11px] text-slate-400">
                              {cp.timestamp}
                            </span>
                          </div>
                          <div className="text-[11px] text-cyan-400/90">{cp.location}</div>
                          <p className="text-[11px] text-slate-300 mt-0.5">{cp.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl overflow-hidden border border-white/12">
                  <div className="relative aspect-[16/9]">
                    <ResilientImage
                      src={GENERATED_IMAGES.dispatchOffice}
                      alt="Northline Logistics 24/7 Dispatch Control Center overlooking loading docks"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080d14]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3.5 right-3.5">
                      <div className="text-xs font-semibold text-white">
                        Supervised by Dispatch Desk · {activeRecord.equipment}
                      </div>
                      <div className="text-[11px] text-slate-300">{activeRecord.driverUnit}</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#070b11]/60 border border-white/12">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                    <Bell className="w-4 h-4 text-cyan-400" />
                    <span>Customer Arrival Notifications</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mb-3">
                    Receive instant alerts for gate departure, geofence approach, and signed POD.
                  </p>

                  {notifySaved ? (
                    <div className="p-3 rounded-lg bg-emerald-500/12 border border-emerald-500/35 flex items-center gap-2.5 text-xs text-emerald-300">
                      <PackageCheck className="w-4 h-4 shrink-0" />
                      <span>
                        Alerts enabled for <strong className="text-white">{activeRecord.trackingId}</strong>{' '}
                        to <span className="font-mono-tabular">{notifyEmail}</span>.
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleNotificationSave} className="space-y-2.5">
                      <input
                        type="email"
                        required
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        placeholder="logistics@yourcompany.com"
                        className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={smsOptIn}
                          onChange={(e) => setSmsOptIn(e.target.checked)}
                          className="rounded border-white/20 bg-[#080c12] accent-cyan-400"
                        />
                        <span>Include 60-minute dock arrival ETA alert</span>
                      </label>
                      <button
                        type="submit"
                        className="w-full h-9 rounded-lg bg-white/12 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Subscribe to Load Alerts
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
