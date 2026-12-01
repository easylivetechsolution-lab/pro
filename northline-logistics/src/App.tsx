import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TransportationScene } from './three/TransportationScene';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HomeOverviewChapters } from './components/HomeOverviewChapters';
import { DedicatedPageShell } from './components/LiveSectionFrame';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { FleetSection } from './components/FleetSection';
import { RoutesCoverageSection } from './components/RoutesCoverageSection';
import { TrackingSection } from './components/TrackingSection';
import { LiveCrmSection } from './components/LiveCrmSection';
import { QuoteAndAccountsSection } from './components/QuoteAndAccountsSection';
import { ReferralSection } from './components/ReferralSection';
import { CareersAndWhyUsSection } from './components/CareersAndWhyUsSection';
import { FooterSection } from './components/FooterSection';
import { AiConciergeDrawer } from './components/AiConciergeDrawer';
import { AiOperationsCenter } from './components/AiOperationsCenter';
import { StaffAccessBoundary } from './components/StaffAccessBoundary';
import type { AiOpsStateSnapshot } from './data/aiOpsTypes';
import { northlineApiFetch } from './lib/northlineApi';
import {
  CrmRecord,
  CrmStage,
  HOME_CHAPTERS,
  INITIAL_CRM_RECORDS,
  INITIAL_REFERRALS,
  PAGE_CAMERA_PROGRESS,
  PageId,
  ReferralEntry,
} from './data/freightData';

gsap.registerPlugin(ScrollTrigger);

const REF_STORAGE_KEY = 'northline_referrals_v1';

const VALID_PAGES: PageId[] = [
  'home',
  'about',
  'services',
  'fleet',
  'routes',
  'tracking',
  'crm',
  'ai-ops',
  'quote',
  'referrals',
  'careers',
  'contact',
];

const formatPageLabel = (page: PageId) =>
  page === 'ai-ops'
    ? 'AI Operations'
    : page.charAt(0).toUpperCase() + page.slice(1);

const INITIAL_OPS_SNAPSHOT: AiOpsStateSnapshot = {
  crmRecords: INITIAL_CRM_RECORDS,
  leadMeta: {},
  appointments: [],
  payments: [],
  emails: [],
  smsMessages: [],
  notifications: [],
  visitorEvents: [],
  policy: {
    maxAutoQuoteUsd: 12500,
    maxAutoDiscountPct: 5,
    hotLeadThreshold: 70,
    autoRecoverQuotes: true,
    allowWebsiteNoticeUpdate: true,
    activeCorridorHighlight: 'Texas → California I-10 / I-20 Express',
  },
  siteContent: {
    bannerEnabled: true,
    bannerBadge: 'AI Dispatch Live',
    bannerHeadline:
      'Texas → California & Midwest FTL capacity open today · Instant AI quotes, dock slots & live CRM sync',
    featuredCorridor: 'Dallas, TX → Los Angeles, CA (26 hrs Team / 2–3 Days Solo)',
    dispatchNote: 'Autonomous AI quoting active up to $12,500 per shipment.',
    lastUpdatedBy: 'Northline AI Operations',
    updatedAt: 'Active Now',
  },
  latestBiReport: null,
};

function readInitialPageFromHash(): PageId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '').toLowerCase() as PageId;
  return VALID_PAGES.includes(raw) ? raw : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(readInitialPageFromHash);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [externalTrackingId, setExternalTrackingId] = useState<string | null>(null);
  const [preselectedEquipment, setPreselectedEquipment] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [opsState, setOpsState] = useState<AiOpsStateSnapshot>(INITIAL_OPS_SNAPSHOT);
  const [staffAuthChecking, setStaffAuthChecking] = useState(true);
  const [staffAuthenticated, setStaffAuthenticated] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<string | null>(null);
  const lastTrackedKeyRef = useRef<string>('');

  const [crmRecords, setCrmRecords] = useState<CrmRecord[]>(INITIAL_CRM_RECORDS);
  const [crmActionError, setCrmActionError] = useState<string | null>(null);

  const [referrals, setReferrals] = useState<ReferralEntry[]>(() => {
    try {
      const saved = localStorage.getItem(REF_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReferralEntry[]) : INITIAL_REFERRALS;
    } catch {
      return INITIAL_REFERRALS;
    }
  });

  const syncOpsSnapshot = useCallback((snapshot: AiOpsStateSnapshot) => {
    setOpsState(snapshot);
    if (Array.isArray(snapshot.crmRecords)) setCrmRecords(snapshot.crmRecords);
  }, []);

  useEffect(() => {
    let mounted = true;
    northlineApiFetch('/auth/session')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { authenticated?: boolean } | null) => {
        if (mounted) setStaffAuthenticated(data?.authenticated === true);
      })
      .catch(() => {
        if (mounted) setStaffAuthenticated(false);
      })
      .finally(() => {
        if (mounted) setStaffAuthChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Load operational CRM and dispatch data only into an authenticated staff session.
  useEffect(() => {
    if (!staffAuthenticated || (activePage !== 'crm' && activePage !== 'ai-ops')) return;
    let mounted = true;
    northlineApiFetch('/ops/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AiOpsStateSnapshot | null) => {
        if (mounted && data) {
          syncOpsSnapshot(data);
        }
      })
      .catch(() => {
        // Keep local fallback state silently if offline
      });
    return () => {
      mounted = false;
    };
  }, [activePage, staffAuthenticated, syncOpsSnapshot]);

  useEffect(() => {
    try {
      localStorage.setItem(REF_STORAGE_KEY, JSON.stringify(referrals));
    } catch {
      // Ignore storage quota errors
    }
  }, [referrals]);

  // Sync browser hash navigation (back/forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      setActivePage(readInitialPageFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sticky 11-Section Sideways Landscape ScrollTrigger (No DOM pin-spacer reparenting)
  useEffect(() => {
    if (activePage !== 'home') {
      scrollTriggerRef.current = null;
      return;
    }

    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    if (window.matchMedia('(max-width: 767px)').matches) {
      const updateMobileProgress = () => {
        const stageTop = window.scrollY + stage.getBoundingClientRect().top;
        const scrollRange = Math.max(stage.scrollHeight - window.innerHeight, 1);
        const progress = Math.min(1, Math.max(0, (window.scrollY - stageTop) / scrollRange));
        scrollProgressRef.current = progress;
        setScrollProgress(progress);
      };

      updateMobileProgress();
      window.addEventListener('scroll', updateMobileProgress, { passive: true });
      window.addEventListener('resize', updateMobileProgress);
      return () => {
        window.removeEventListener('scroll', updateMobileProgress);
        window.removeEventListener('resize', updateMobileProgress);
      };
    }

    const syncStageHeight = () => {
      const maxX = Math.max(track.scrollWidth - window.innerWidth, window.innerWidth);
      const scrollRunway = Math.round(maxX * 0.72);
      stage.style.height = `${scrollRunway + window.innerHeight}px`;
    };

    syncStageHeight();

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        x: () => -Math.max(track.scrollWidth - window.innerWidth, 0),
        ease: 'none',
      });

      const snapStep = 1 / Math.max(HOME_CHAPTERS.length - 1, 1);

      const st = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.55,
        invalidateOnRefresh: true,
        animation: tween,
        snap: {
          snapTo: snapStep,
          duration: { min: 0.16, max: 0.42 },
          delay: 0.1,
          ease: 'power2.out',
          inertia: false,
        },
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          setScrollProgress(self.progress);
        },
      });

      scrollTriggerRef.current = st;
    }, stage);

    const handleResize = () => {
      syncStageHeight();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [activePage]);

  const activeChapterIndex = useMemo(() => {
    return Math.min(
      HOME_CHAPTERS.length - 1,
      Math.max(0, Math.round(scrollProgress * (HOME_CHAPTERS.length - 1)))
    );
  }, [scrollProgress]);

  // Real Visitor Analytics Telemetry synced to backend BI engine
  useEffect(() => {
    const key =
      activePage === 'home'
        ? `home:${HOME_CHAPTERS[activeChapterIndex]?.pageId ?? 'home'}`
        : `page:${activePage}`;
    if (lastTrackedKeyRef.current === key) return;
    lastTrackedKeyRef.current = key;

    const chapter = HOME_CHAPTERS[activeChapterIndex];
    const topic =
      activePage === 'home'
        ? chapter?.title || 'Main Reception'
        : formatPageLabel(activePage);
    const interestMap: Record<string, string> = {
      routes: 'Interstate Corridors',
      fleet: 'Equipment Specs',
      services: 'Freight Modes',
      quote: 'Rate Quote Intent',
      tracking: 'Shipment Tracking',
      crm: 'CRM Operations',
      'ai-ops': 'AI Automation',
      careers: 'Driver Careers',
    };
    const interestPage = activePage === 'home' ? chapter?.pageId ?? 'home' : activePage;

    northlineApiFetch('/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pageId: interestPage,
        action: activePage === 'home' ? 'Walkthrough View' : 'Opened Dedicated Page',
        topic,
        interestTag: interestMap[interestPage] ?? 'General Overview',
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { snapshot?: AiOpsStateSnapshot } | null) => {
        if (data?.snapshot) {
          setOpsState(data.snapshot);
        }
      })
      .catch(() => {
        // Ignore analytics network error
      });
  }, [activePage, activeChapterIndex]);

  const handleOpenAiAssistant = useCallback((prompt?: string) => {
    if (prompt) {
      setAiPrefillPrompt(prompt);
    }
    setAiDrawerOpen(true);
  }, []);

  const scrollToChapterIndex = useCallback((index: number) => {
    const clamped = Math.min(HOME_CHAPTERS.length - 1, Math.max(0, index));
    const st = scrollTriggerRef.current;
    if (!st) return;
    const targetY =
      st.start + (clamped / Math.max(HOME_CHAPTERS.length - 1, 1)) * (st.end - st.start);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const navigateToPage = useCallback((pageId: string) => {
    const resolved = (VALID_PAGES.includes(pageId as PageId) ? pageId : 'home') as PageId;
    setActivePage(resolved);
    if (typeof window !== 'undefined') {
      const targetHash = `#${resolved}`;
      try {
        if (window.location.hash !== targetHash) {
          window.history.pushState(null, '', targetHash);
        }
      } catch {
        // Ignore history restriction in sandboxed environments
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (resolved === 'home') {
      scrollProgressRef.current = 0;
      setScrollProgress(0);
    }
  }, []);

  // Keyboard ArrowLeft / ArrowRight navigation across the 11 sideways Homepage sections
  useEffect(() => {
    if (activePage !== 'home') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToChapterIndex(activeChapterIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToChapterIndex(activeChapterIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, activeChapterIndex, scrollToChapterIndex]);

  const handleQuickTrack = useCallback(
    (trackingId: string) => {
      setExternalTrackingId(trackingId);
      navigateToPage('tracking');
    },
    [navigateToPage]
  );

  const handleSelectEquipmentOrService = useCallback(
    (equipmentName: string) => {
      setPreselectedEquipment(equipmentName);
      navigateToPage('quote');
    },
    [navigateToPage]
  );

  const handleAddCrmRecord = useCallback(
    async (record: CrmRecord) => {
      const parts = record.lane.split('→').map((s) => s.trim());
      const response = await northlineApiFetch('/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: record.id,
          accountName: record.accountName,
          contactPerson: record.contactPerson,
          contactEmail: record.contactEmail,
          contactPhone: record.contactPhone,
          pickupDate: record.pickupDate,
          pickupLocation: parts[0] || record.lane,
          destinationLocation: parts[1] || 'Los Angeles, CA',
          equipment: record.equipment,
          cargoType: record.equipment,
          estimatedValue: record.estimatedValue,
          stage: record.stage,
          notes: record.notes,
        }),
      });
      const data = (await response.json()) as { snapshot?: AiOpsStateSnapshot; error?: string };
      if (!response.ok) throw new Error(data.error || 'Unable to save this quote request to the CRM.');
      if (data.snapshot) syncOpsSnapshot(data.snapshot);
    },
    [syncOpsSnapshot]
  );

  const handleStaffSignOut = useCallback(() => {
    void northlineApiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    setStaffAuthenticated(false);
    setOpsState(INITIAL_OPS_SNAPSHOT);
    setCrmRecords(INITIAL_CRM_RECORDS);
  }, []);

  const handleUpdateCrmStage = useCallback(
    async (id: string, nextStage: CrmStage) => {
      setCrmActionError(null);
      try {
        const response = await northlineApiFetch(`/crm/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: nextStage }),
        });
        const data = await response.json() as { snapshot?: AiOpsStateSnapshot; error?: string };
        if (!response.ok) throw new Error(data.error || 'That stage change is not allowed yet.');
        if (data.snapshot) syncOpsSnapshot(data.snapshot);
      } catch (error) {
        setCrmActionError(error instanceof Error ? error.message : 'Could not update the CRM stage.');
      }
    },
    [syncOpsSnapshot]
  );

  const handleUpdateCrmNotes = useCallback(
    (id: string, notes: string, unitAssigned?: string) => {
      setCrmRecords((prev) =>
        prev.map((rec) =>
          rec.id === id
            ? {
                ...rec,
                notes,
                unitAssigned: unitAssigned ?? rec.unitAssigned,
                updatedAt: 'Updated just now',
              }
            : rec
        )
      );
      northlineApiFetch(`/crm/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, unitAssigned }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { snapshot?: AiOpsStateSnapshot } | null) => {
          if (d?.snapshot) syncOpsSnapshot(d.snapshot);
        })
        .catch(() => {});
    },
    [syncOpsSnapshot]
  );

  const handleSimulateLiveTick = useCallback(() => {
    const order: CrmStage[] = ['New Lead', 'Quoted', 'Booked', 'In Transit', 'Delivered'];
    setCrmRecords((prev) => {
      const idx = prev.findIndex((r) => r.stage !== 'Delivered');
      if (idx === -1) return prev;
      const target = prev[idx];
      const nextStage = order[Math.min(order.indexOf(target.stage) + 1, order.length - 1)];
      const updated = [...prev];
      updated[idx] = {
        ...target,
        stage: nextStage,
        updatedAt: 'Live Dispatch Sync',
        notes: `Live telemetry confirmed transition to ${nextStage}.`,
      };
      return updated;
    });
  }, []);

  const handleSubmitReferral = useCallback((entry: ReferralEntry) => {
    setReferrals((prev) => [entry, ...prev]);
    setCrmRecords((prev) => [
      {
        id: `CRM-${Math.floor(4300 + Math.random() * 699)}`,
        accountName: entry.referredParty,
        contactPerson: `Referred by ${entry.referrerName}`,
        contactEmail: entry.referrerEmail,
        lane: entry.track === 'Commercial Shipper' ? 'National FTL Inquiry' : 'CDL-A Onboarding',
        equipment: entry.track === 'Commercial Shipper' ? "53' Air-Ride Dry Van" : 'Fleet Tractor',
        estimatedValue: entry.track === 'Commercial Shipper' ? 3200 : 2500,
        stage: 'New Lead',
        assignedWorker: 'A. Patel (Referral Desk)',
        unitAssigned: 'Pending Assignment',
        priority: 'Priority',
        updatedAt: 'Just now',
        notes: `Referral code ${entry.code} (${entry.track}). Reward: ${entry.rewardAmount}.`,
        referralCode: entry.code,
      },
      ...prev,
    ]);
  }, []);

  const targetPageProgress = PAGE_CAMERA_PROGRESS[activePage];
  const unreadAlerts = opsState.notifications.filter((n) => !n.read).length;
  const currentContextLabel =
    activePage === 'home'
      ? HOME_CHAPTERS[activeChapterIndex]?.title ?? 'Main Reception'
      : formatPageLabel(activePage);

  return (
    <div id="northline-root" className="northline-app-root relative min-h-screen w-full bg-[#081328] text-slate-100 overflow-x-clip">
      {/* Continuous 3D Northline Logistics Campus Environment */}
      <TransportationScene
        scrollProgressRef={scrollProgressRef}
        targetPageProgress={targetPageProgress}
      />

      {/* Top Navigation Bar (Always at Top with Embedded Tour Progress Hairline) */}
      <Navbar
        onNavigate={navigateToPage}
        activePage={activePage}
        scrollProgress={scrollProgress}
        unreadAlertCount={unreadAlerts}
      />

      {activePage === 'home' ? (
        /* Complete 11-Section Sideways Landscape Homepage using Sticky Viewport + GSAP Scrub */
        <main key="home-tour-main" id="scroll-story-root" className="relative z-10 w-full">
          <div ref={stageRef} className="relative w-full">
            <div className="sticky top-0 w-full h-screen overflow-hidden">
              <div
                ref={trackRef}
                id="horizontal-track"
                className="flex flex-row flex-nowrap w-max h-screen will-change-transform"
              >
                <HeroSection
                  onNavigate={navigateToPage}
                  onQuickTrack={handleQuickTrack}
                />

                <HomeOverviewChapters
                  scrollProgress={scrollProgress}
                  activeChapterIndex={activeChapterIndex}
                  crmRecords={INITIAL_CRM_RECORDS}
                  referrals={INITIAL_REFERRALS}
                  opsState={INITIAL_OPS_SNAPSHOT}
                  onOpenPage={navigateToPage}
                  onQuickTrack={handleQuickTrack}
                  onOpenAiAssistant={handleOpenAiAssistant}
                />
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* Dedicated Full Interactive Page Opened from Top Navbar or Section References */
        <main key={`dedicated-${activePage}`} className="relative z-10 w-full">
          <DedicatedPageShell
            pageKey={activePage}
          >
            {activePage === 'about' && (
              <AboutSection onOpenRoutes={() => navigateToPage('routes')} />
            )}
            {activePage === 'services' && (
              <ServicesSection onSelectServiceForQuote={handleSelectEquipmentOrService} />
            )}
            {activePage === 'fleet' && (
              <FleetSection onReserveEquipment={handleSelectEquipmentOrService} />
            )}
            {activePage === 'routes' && <RoutesCoverageSection />}
            {activePage === 'tracking' && (
              <TrackingSection externalTrackingId={externalTrackingId} />
            )}
            {activePage === 'crm' && (
              <StaffAccessBoundary
                checking={staffAuthChecking}
                authenticated={staffAuthenticated}
                onAuthenticated={() => setStaffAuthenticated(true)}
                onSignOut={handleStaffSignOut}
              >
                {crmActionError && <p role="alert" className="mb-4 rounded-lg border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{crmActionError}</p>}
                <LiveCrmSection
                  records={crmRecords}
                  leadMeta={opsState.leadMeta}
                  payments={opsState.payments}
                  onAddRecord={handleAddCrmRecord}
                  onUpdateStage={handleUpdateCrmStage}
                  onUpdateNotes={handleUpdateCrmNotes}
                  onSimulateLiveTick={handleSimulateLiveTick}
                  onOpenAiOps={() => navigateToPage('ai-ops')}
                />
              </StaffAccessBoundary>
            )}
            {activePage === 'ai-ops' && (
              <StaffAccessBoundary
                checking={staffAuthChecking}
                authenticated={staffAuthenticated}
                onAuthenticated={() => setStaffAuthenticated(true)}
                onSignOut={handleStaffSignOut}
              >
                <AiOperationsCenter
                  opsState={opsState}
                  onSyncSnapshot={syncOpsSnapshot}
                  onAskAiWithPrompt={handleOpenAiAssistant}
                />
              </StaffAccessBoundary>
            )}
            {activePage === 'quote' && (
              <QuoteAndAccountsSection
                preselectedEquipment={preselectedEquipment}
              />
            )}
            {activePage === 'referrals' && (
              <ReferralSection
                referrals={referrals}
                onSubmitReferral={handleSubmitReferral}
              />
            )}
            {activePage === 'careers' && <CareersAndWhyUsSection />}
            {activePage === 'contact' && <FooterSection onNavigate={navigateToPage} />}
          </DedicatedPageShell>
        </main>
      )}

      {/* Persistent 24/7 AI Dispatch & Operations Concierge Accessible Everywhere */}
      <AiConciergeDrawer
        isOpen={aiDrawerOpen}
        onToggleOpen={setAiDrawerOpen}
        currentContextLabel={currentContextLabel}
        activePage={activePage}
        prefillPrompt={aiPrefillPrompt}
        onConsumePrefill={() => setAiPrefillPrompt(null)}
        opsState={opsState}
        onSyncSnapshot={syncOpsSnapshot}
        onNavigate={navigateToPage}
      />
    </div>
  );
}
