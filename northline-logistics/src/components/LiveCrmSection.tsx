import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  Plus,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LeadMetadata, PaymentCheckout } from '../data/aiOpsTypes';
import { CrmRecord, CrmStage } from '../data/freightData';

interface LiveCrmSectionProps {
  records: CrmRecord[];
  leadMeta?: Record<string, LeadMetadata>;
  payments?: PaymentCheckout[];
  onAddRecord: (record: CrmRecord) => void;
  onUpdateStage: (id: string, nextStage: CrmStage) => void;
  onUpdateNotes: (id: string, notes: string, unitAssigned?: string) => void;
  onSimulateLiveTick: () => void;
  onOpenAiOps?: () => void;
}

const STAGES: CrmStage[] = ['New Lead', 'Quoted', 'Booked', 'In Transit', 'Delivered'];

const NEXT_STAGE: Record<CrmStage, CrmStage> = {
  'New Lead': 'Quoted',
  Quoted: 'Booked',
  Booked: 'In Transit',
  'In Transit': 'Delivered',
  Delivered: 'Delivered',
};

export const LiveCrmSection: React.FC<LiveCrmSectionProps> = ({
  records,
  leadMeta,
  payments = [],
  onAddRecord,
  onUpdateStage,
  onUpdateNotes,
  onSimulateLiveTick,
  onOpenAiOps,
}) => {
  const [roleView, setRoleView] = useState<'worker' | 'user'>('worker');
  const [stageFilter, setStageFilter] = useState<'All' | CrmStage>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<string>(records[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState('');
  const [unitDraft, setUnitDraft] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  // New CRM Record Form
  const [newAccount, setNewAccount] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newLane, setNewLane] = useState('Dallas, TX → Atlanta, GA');
  const [newEquip, setNewEquip] = useState("53' Air-Ride Dry Van");
  const [newVal, setNewVal] = useState('2950');

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchesStage = stageFilter === 'All' || r.stage === stageFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.accountName.toLowerCase().includes(q) ||
        r.lane.toLowerCase().includes(q) ||
        r.contactPerson.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [records, stageFilter, searchTerm]);

  const activeRecord =
    records.find((r) => r.id === selectedId) ?? filteredRecords[0] ?? records[0];
  const activeHasPaidDeposit = activeRecord ? payments.some((payment) => payment.crmLeadId === activeRecord.id && payment.status === 'Paid') : false;
  const activeHasConfirmedUnit = Boolean(activeRecord && activeRecord.unitAssigned && !/pending|unassigned/i.test(activeRecord.unitAssigned));
  const canAdvanceActive = Boolean(activeRecord && (
    activeRecord.stage === 'New Lead' ||
    (activeRecord.stage === 'Booked' && activeHasPaidDeposit && activeHasConfirmedUnit) ||
    activeRecord.stage === 'In Transit'
  ));

  const pipelineValue = useMemo(
    () => records.reduce((sum, r) => sum + r.estimatedValue, 0),
    [records]
  );

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccount.trim() || !newContact.trim()) return;
    const id = `CRM-${Math.floor(4100 + Math.random() * 899)}`;
    const created: CrmRecord = {
      id,
      accountName: newAccount.trim(),
      contactPerson: newContact.trim(),
      contactEmail: newEmail.trim() || 'dispatch@client.example',
      lane: newLane.trim(),
      equipment: newEquip,
      estimatedValue: Number(newVal) || 2600,
      stage: roleView === 'user' ? 'New Lead' : 'Quoted',
      assignedWorker: 'D. Mercer (Live Desk)',
      unitAssigned: 'Pending Assignment',
      priority: 'Priority',
      updatedAt: 'Just now',
      notes:
        roleView === 'user'
          ? 'Submitted from Customer CRM Portal for immediate rate confirmation.'
          : 'Logged directly by Northline Operations Coordinator.',
    };
    onAddRecord(created);
    setSelectedId(id);
    setNewAccount('');
    setNewContact('');
    setNewEmail('');
    setShowNewForm(false);
  };

  const handleSaveWorkerEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord) return;
    onUpdateNotes(
      activeRecord.id,
      noteDraft.trim() || activeRecord.notes,
      unitDraft.trim() || activeRecord.unitAssigned
    );
    setNoteDraft('');
    setUnitDraft('');
  };

  return (
    <section id="crm" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        {/* Open Header + Dual-Role Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-1.5">
              Operations &amp; Customer CRM · Dispatch &amp; Client Sync
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Freight CRM for Workers &amp; Shipper
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#080d14]/65 border border-white/15 rounded-xl">
              <button
                type="button"
                onClick={() => setRoleView('worker')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  roleView === 'worker'
                    ? 'bg-[#0047FF] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Worker Operations CRM</span>
              </button>
              <button
                type="button"
                onClick={() => setRoleView('user')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  roleView === 'user'
                    ? 'bg-[#0047FF] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Customer / User CRM</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onSimulateLiveTick}
              className="px-3.5 py-2 rounded-xl bg-[#080d14]/65 hover:bg-white/15 border border-white/15 text-xs font-medium text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              Sync Live Dispatch
            </button>
            {onOpenAiOps && (
              <button
                type="button"
                onClick={onOpenAiOps}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0047FF]/22 hover:bg-[#0047FF] border border-cyan-400/45 text-xs font-semibold text-cyan-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AI Ops &amp; BI Center</span>
              </button>
            )}
          </div>
        </div>

        {/* Open Translucent Landscape CRM Workspace */}
        <div className="bg-[#080d14]/52 border border-white/14 rounded-2xl p-4 sm:p-6 space-y-4">
          {/* Pipeline KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-3.5 border-b border-white/12">
            <div>
              <div className="text-[11px] text-slate-400">Active CRM Records</div>
              <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {records.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Pipeline Freight Value</div>
              <div className="font-mono-tabular text-xl font-bold text-cyan-400 mt-0.5">
                ${pipelineValue.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Booked &amp; In Transit</div>
              <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {records.filter((r) => r.stage === 'Booked' || r.stage === 'In Transit').length}
              </div>
            </div>
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowNewForm((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>{roleView === 'worker' ? 'Add CRM Lead' : 'New Freight Request'}</span>
              </button>
            </div>
          </div>

          {/* Inline Create Record Form */}
          {showNewForm && (
            <form
              onSubmit={handleCreateRecord}
              className="p-3.5 rounded-xl bg-[#0b121c]/80 border border-cyan-400/35 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end"
            >
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Company / Account</label>
                <input
                  type="text"
                  required
                  value={newAccount}
                  onChange={(e) => setNewAccount(e.target.value)}
                  placeholder="Summit Steel Co."
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Contact Name</label>
                <input
                  type="text"
                  required
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Lane</label>
                <input
                  type="text"
                  required
                  value={newLane}
                  onChange={(e) => setNewLane(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Equipment</label>
                <select
                  value={newEquip}
                  onChange={(e) => setNewEquip(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option>53&apos; Air-Ride Dry Van</option>
                  <option>53&apos; Dual-Temp Reefer</option>
                  <option>48&apos; Hydraulic Step-Deck</option>
                  <option>26&apos; Liftgate Box Truck (LTL)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Est. Rate ($)</label>
                <input
                  type="number"
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 font-mono-tabular text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
              >
                Save to CRM
              </button>
            </form>
          )}

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...STAGES] as const).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setStageFilter(stage)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stageFilter === stage
                      ? 'bg-[#0047FF] text-white font-semibold'
                      : 'bg-white/8 text-slate-300 hover:bg-white/14'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by ID, company, or lane..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070b11]/70 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Landscape Split: Live Table (Left 7 cols) + Interactive Action Inspector (Right 5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 overflow-x-auto max-h-[480px] overflow-y-auto pr-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/12 text-[11px] text-slate-400">
                    <th className="py-2 pr-3 font-medium">ID / Account</th>
                    <th className="py-2 px-3 font-medium">Freight Lane</th>
                    <th className="py-2 px-3 font-medium">Stage</th>
                    <th className="py-2 pl-3 text-right font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-xs">
                  {filteredRecords.map((rec) => {
                    const isSelected = activeRecord?.id === rec.id;
                    return (
                      <tr
                        key={rec.id}
                        onClick={() => setSelectedId(rec.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#0047FF]/18' : 'hover:bg-white/5'
                        }`}
                      >
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-[11px] text-cyan-400">
                              {rec.id}
                            </span>
                            {leadMeta?.[rec.id] && (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono-tabular text-[10px] font-bold">
                                {leadMeta[rec.id].leadScore}/100 · {leadMeta[rec.id].leadTier}
                              </span>
                            )}
                          </div>
                          <div className="font-semibold text-white">{rec.accountName}</div>
                          <div className="text-[11px] text-slate-400">{rec.contactPerson}</div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">
                          <div>{rec.lane}</div>
                          <div className="text-[11px] text-slate-400">{rec.equipment}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-semibold text-white">{rec.stage}</span>
                          <div className="text-[11px] text-slate-400">{rec.unitAssigned}</div>
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-tabular font-semibold text-white">
                          ${rec.estimatedValue.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                        No CRM records match your current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Right Interactive Role Inspector */}
            {activeRecord && (
              <div className="lg:col-span-5 p-5 rounded-xl bg-[#070b11]/65 border border-white/12 space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="font-mono-tabular text-xs text-cyan-400 font-semibold">
                      {activeRecord.id} · {activeRecord.updatedAt}
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {activeRecord.accountName}
                    </h3>
                    <div className="text-xs text-slate-400">
                      {activeRecord.contactPerson} · {activeRecord.contactEmail}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-cyan-400">
                    {activeRecord.stage}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-slate-400">Assigned Coordinator</div>
                    <div className="text-white font-medium mt-0.5">
                      {activeRecord.assignedWorker}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Tractor / Unit</div>
                    <div className="font-mono-tabular text-white font-medium mt-0.5">
                      {activeRecord.unitAssigned}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white/5 text-xs text-slate-200 leading-relaxed">
                  <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Latest Dispatch &amp; Account Note</span>
                  </div>
                  {activeRecord.notes}
                </div>

                {roleView === 'worker' ? (
                  /* Worker Controls: Advance Pipeline Stage & Assign Truck/Notes */
                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-300">
                        Worker Actions
                      </span>
                      {canAdvanceActive && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStage(activeRecord.id, NEXT_STAGE[activeRecord.stage])
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0047FF] hover:bg-[#195EFF] text-white font-semibold text-xs cursor-pointer"
                        >
                          <span>Advance to {NEXT_STAGE[activeRecord.stage]}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!canAdvanceActive && activeRecord.stage === 'Quoted' && (
                        <button type="button" onClick={onOpenAiOps} className="rounded-lg border border-cyan-300/25 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/20">
                          Manage deposit checkout
                        </button>
                      )}
                      {!canAdvanceActive && activeRecord.stage === 'Booked' && (
                        <span className="text-[11px] text-amber-200">Confirm deposit and actual unit before dispatch.</span>
                      )}
                    </div>

                    <form onSubmit={handleSaveWorkerEdit} className="space-y-2.5">
                      <input
                        type="text"
                        value={unitDraft}
                        onChange={(e) => setUnitDraft(e.target.value)}
                        placeholder={`Assign Unit (current: ${activeRecord.unitAssigned})`}
                        className="w-full h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add live dispatch or call note..."
                          className="flex-1 h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="submit"
                          className="px-3.5 h-9 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                        >
                          Update
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* Customer / User Controls: Approve Quote or Send Message to Dispatch */
                  <div className="space-y-3 pt-2 border-t border-white/10">
                    {activeRecord.stage === 'Quoted' ? (
                      <div className="space-y-2 rounded-lg border border-cyan-300/20 bg-cyan-400/5 p-3">
                        <p className="text-xs leading-relaxed text-slate-200">A quote is not booked until a dock window is reserved and Northline confirms the approved deposit is paid.</p>
                        <button type="button" onClick={onOpenAiOps} className="w-full rounded-lg bg-[#0047FF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#195EFF]">Open AI Operations</button>
                      </div>
                    ) : activeRecord.stage === 'New Lead' ? (
                      <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">This lead still needs a planning quote and Northline review before any booking can be confirmed.</div>
                    ) : (
                      <div className="text-xs text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Load confirmed in active Northline dispatch queue.</span>
                      </div>
                    )}

                    <form onSubmit={handleSaveWorkerEdit} className="flex gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Send dock instruction or note to dispatcher..."
                        className="flex-1 h-9 px-3 rounded-lg bg-[#080c12] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="submit"
                        className="px-3.5 h-9 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
