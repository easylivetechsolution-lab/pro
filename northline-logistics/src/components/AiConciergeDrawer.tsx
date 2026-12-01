import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import type {
  AiChatTurnMessage,
  AiOpsStateSnapshot,
  QuoteCalculation,
} from '../data/aiOpsTypes';
import type { PageId } from '../data/freightData';
import { northlineApiFetch } from '../lib/northlineApi';

interface AiConciergeDrawerProps {
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
  currentContextLabel: string;
  activePage: PageId;
  prefillPrompt: string | null;
  onConsumePrefill: () => void;
  opsState: AiOpsStateSnapshot;
  onSyncSnapshot: (snapshot: AiOpsStateSnapshot) => void;
  onNavigate: (page: PageId) => void;
}

const CONTEXT_PROMPTS: Record<string, string[]> = {
  home: [
    'I want to transport goods from Texas to California',
    'Which truck holds 42,000 lbs of chilled produce?',
    'Check live status for shipment NL-84920-TX',
    'Generate an executive BI report on active enquiries',
  ],
  routes: [
    'I want to transport goods from Texas to California',
    'Check pickup slots in Dallas for tomorrow',
    'What is transit time from Dallas to Chicago?',
  ],
  quote: [
    'Quote 38,000 lbs dry goods Dallas TX to Los Angeles CA for Dec 2',
    'Can I get a 10% discount on a $4,000 FTL haul?',
    'Book pickup slot 10:30 AM at Dallas Terminal for tomorrow',
  ],
  crm: [
    'Run follow-up check on stalled Quoted enquiries',
    'Show me our hottest qualified leads and conversion rate',
    'Update the website dispatch banner to highlight TX → CA express capacity',
  ],
  tracking: [
    'Give me full status & ETA on NL-31044-IL',
    'Send a dispatch update email for NL-84920-TX',
  ],
};

function getQuickPrompts(page: string): string[] {
  return (
    CONTEXT_PROMPTS[page] ?? [
      'I want to transport goods from Texas to California',
      'Check available pickup slots at Dallas terminal',
      'What services and payload capacities do you offer?',
    ]
  );
}

const WELCOME_MESSAGE: AiChatTurnMessage = {
  role: 'assistant',
  text: 'Welcome to Northline Logistics 24/7 AI Dispatch. I can answer service or tracking questions, quote freight lanes within our $12,500 automated limit, qualify and save leads into our Live CRM, book terminal slots, notify staff, and send confirmations. How can we move your freight today?',
  timestamp: 'Online 24/7',
};

export const AiConciergeDrawer: React.FC<AiConciergeDrawerProps> = ({
  isOpen,
  onToggleOpen,
  currentContextLabel,
  activePage,
  prefillPrompt,
  onConsumePrefill,
  opsState,
  onSyncSnapshot,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<AiChatTurnMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = opsState.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (prefillPrompt) {
      onToggleOpen(true);
      setInput(prefillPrompt);
      onConsumePrefill();
    }
  }, [prefillPrompt, onToggleOpen, onConsumePrefill]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isSending]);

  const quickPrompts = useMemo(() => getQuickPrompts(activePage), [activePage]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isSending) return;

    setErrorMsg(null);
    const userMsg: AiChatTurnMessage = {
      role: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setIsSending(true);

    try {
      const res = await northlineApiFetch('/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPage: currentContextLabel,
          messages: nextHistory
            .filter((m, idx) => !(idx === 0 && m.role === 'assistant'))
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        actions?: AiChatTurnMessage['actions'];
        latestQuote?: QuoteCalculation | null;
        snapshot?: AiOpsStateSnapshot;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      if (data.snapshot) {
        onSyncSnapshot(data.snapshot);
      }

      const assistantMsg: AiChatTurnMessage = {
        role: 'assistant',
        text: data.reply || 'Processed in Northline Operations.',
        timestamp: 'Just now',
        actions: data.actions,
        quote: data.latestQuote ?? null,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Operations server.';
      setErrorMsg(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <>
      {/* Persistent Floating Launcher Button Across Entire Website */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label="Open Northline AI Dispatch Concierge"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#09101a]/92 hover:bg-[#0d1726] border border-cyan-400/45 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md text-white transition-all cursor-pointer group"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-[#0047FF] text-white shrink-0">
            <Bot className="w-4 h-4" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center">
                {unreadAlerts}
              </span>
            )}
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
              AI Dispatch Concierge
            </span>
            <span className="block text-[10px] text-slate-300">
              24/7 Quotes · CRM · Scheduling
            </span>
          </span>
        </button>
      )}

      {/* Slide-Over AI Assistant & Operations Drawer */}
      {isOpen && (
        <aside
          aria-label="Northline AI Dispatch & Operations Assistant"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[min(680px,calc(100vh-5.5rem))] flex flex-col rounded-2xl bg-[#070c14]/96 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.8)] backdrop-blur-xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#0b1320]/90 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0047FF] text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="truncate">Northline AI Operations</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Active on: {currentContextLabel} · Limit ${opsState.policy.maxAutoQuoteUsd.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onNavigate('ai-ops');
                  onToggleOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-[#0047FF] hover:text-white text-[11px] font-semibold text-cyan-300 transition-colors cursor-pointer"
              >
                <span>AI Ops</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                aria-label="Close AI assistant"
                onClick={() => onToggleOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Context-Aware Quick Journey Prompts */}
          <div className="px-3.5 py-2.5 bg-[#09101a]/80 border-b border-white/8 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isSending}
                onClick={() => void sendMessage(q)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-white/7 hover:bg-[#0047FF]/25 border border-white/10 hover:border-cyan-400/45 text-[11px] text-slate-200 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0047FF] text-white font-medium rounded-br-sm'
                      : 'bg-[#101927] border border-white/10 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Autonomous Actions Executed Badges */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 max-w-[92%] space-y-1.5">
                    {msg.actions.map((act, aIdx) => (
                      <div
                        key={aIdx}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                          act.status === 'escalated'
                            ? 'bg-rose-500/12 border-rose-500/35 text-rose-200'
                            : act.status === 'executed'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                              : 'bg-sky-500/10 border-sky-500/25 text-sky-200'
                        }`}
                      >
                        {act.status === 'escalated' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-semibold">{act.label}</div>
                          <div className="opacity-85 text-[10px]">{act.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Structured Inline Quote Breakdown if returned */}
                {msg.quote && (
                  <div className="mt-2 w-[92%] p-3 rounded-xl bg-[#0a1320] border border-cyan-400/35 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[11px] text-cyan-400 font-bold">
                        {msg.quote.quoteId}
                      </span>
                      <span className="font-mono-tabular font-bold text-white">
                        ${msg.quote.estimatedRateMin.toLocaleString()}–$
                        {msg.quote.estimatedRateMax.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {msg.quote.corridorName} · {msg.quote.distanceMiles.toLocaleString()} mi ·{' '}
                      {msg.quote.transitDays}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {msg.quote.equipment} · Hub: {msg.quote.matchedHubName}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-cyan-300 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Checking pricing rules, CRM &amp; dispatch slots...</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>{errorMsg}</div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#0b1320]/90 border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question, quote Texas → CA, or book pickup..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#060a11] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send message to AI assistant"
              className="h-10 px-3.5 rounded-xl bg-[#0047FF] hover:bg-[#195EFF] disabled:opacity-50 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
};
