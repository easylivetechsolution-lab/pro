import fs from 'node:fs';
import path from 'node:path';
import type {
  AiOpsStateSnapshot,
  AiPolicyConfig,
  AppointmentBooking,
  BiReportResult,
  EmailLogEntry,
  LeadMetadata,
  LeadTier,
  QuoteCalculation,
  SiteOperationalContent,
  TeamNotification,
  VisitorEvent,
} from '../src/data/aiOpsTypes.ts';
import {
  INITIAL_CRM_RECORDS,
  ROUTE_HUBS,
  type CrmRecord,
  type CrmStage,
} from '../src/data/freightData.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STATE_FILE = path.resolve(DATA_DIR, 'northline-ops.json');

export const STANDARD_TIME_SLOTS = ['08:00 AM', '10:30 AM', '01:30 PM', '04:00 PM'] as const;

const STATE_CENTROIDS: Record<string, { label: string; lat: number; lon: number; hubId: string }> = {
  texas: { label: 'Dallas-Fort Worth, TX', lat: 32.78, lon: -96.8, hubId: 'dallas' },
  tx: { label: 'Dallas-Fort Worth, TX', lat: 32.78, lon: -96.8, hubId: 'dallas' },
  dallas: { label: 'Dallas, TX', lat: 32.78, lon: -96.8, hubId: 'dallas' },
  houston: { label: 'Houston, TX', lat: 29.76, lon: -95.37, hubId: 'dallas' },
  austin: { label: 'Austin, TX', lat: 30.27, lon: -97.74, hubId: 'dallas' },
  california: { label: 'Inland Empire / Los Angeles, CA', lat: 33.95, lon: -117.4, hubId: 'los-angeles' },
  ca: { label: 'Los Angeles, CA', lat: 33.95, lon: -117.4, hubId: 'los-angeles' },
  'los angeles': { label: 'Los Angeles, CA', lat: 34.05, lon: -118.24, hubId: 'los-angeles' },
  la: { label: 'Los Angeles, CA', lat: 34.05, lon: -118.24, hubId: 'los-angeles' },
  san: { label: 'San Francisco, CA', lat: 37.77, lon: -122.42, hubId: 'los-angeles' },
  illinois: { label: 'Chicago, IL', lat: 41.88, lon: -87.63, hubId: 'chicago' },
  il: { label: 'Chicago, IL', lat: 41.88, lon: -87.63, hubId: 'chicago' },
  chicago: { label: 'Chicago, IL', lat: 41.88, lon: -87.63, hubId: 'chicago' },
  georgia: { label: 'Atlanta, GA', lat: 33.75, lon: -84.39, hubId: 'atlanta' },
  ga: { label: 'Atlanta, GA', lat: 33.75, lon: -84.39, hubId: 'atlanta' },
  atlanta: { label: 'Atlanta, GA', lat: 33.75, lon: -84.39, hubId: 'atlanta' },
  washington: { label: 'Seattle-Tacoma, WA', lat: 47.61, lon: -122.33, hubId: 'seattle' },
  wa: { label: 'Seattle-Tacoma, WA', lat: 47.61, lon: -122.33, hubId: 'seattle' },
  seattle: { label: 'Seattle, WA', lat: 47.61, lon: -122.33, hubId: 'seattle' },
  'new jersey': { label: 'Newark / Port Elizabeth, NJ', lat: 40.74, lon: -74.17, hubId: 'newark' },
  nj: { label: 'Newark, NJ', lat: 40.74, lon: -74.17, hubId: 'newark' },
  'new york': { label: 'Newark / NY Metro', lat: 40.71, lon: -74.01, hubId: 'newark' },
  ny: { label: 'Newark / NY Metro', lat: 40.71, lon: -74.01, hubId: 'newark' },
  newark: { label: 'Newark, NJ', lat: 40.74, lon: -74.17, hubId: 'newark' },
  colorado: { label: 'Denver, CO', lat: 39.74, lon: -104.99, hubId: 'denver' },
  co: { label: 'Denver, CO', lat: 39.74, lon: -104.99, hubId: 'denver' },
  denver: { label: 'Denver, CO', lat: 39.74, lon: -104.99, hubId: 'denver' },
  florida: { label: 'Jacksonville / Miami, FL', lat: 28.54, lon: -81.38, hubId: 'atlanta' },
  fl: { label: 'Orlando, FL', lat: 28.54, lon: -81.38, hubId: 'atlanta' },
  michigan: { label: 'Detroit, MI', lat: 42.33, lon: -83.05, hubId: 'chicago' },
  mi: { label: 'Detroit, MI', lat: 42.33, lon: -83.05, hubId: 'chicago' },
  arizona: { label: 'Phoenix, AZ', lat: 33.45, lon: -112.07, hubId: 'los-angeles' },
  az: { label: 'Phoenix, AZ', lat: 33.45, lon: -112.07, hubId: 'los-angeles' },
  pennsylvania: { label: 'Allentown, PA', lat: 40.61, lon: -75.49, hubId: 'newark' },
  pa: { label: 'Allentown, PA', lat: 40.61, lon: -75.49, hubId: 'newark' },
  ohio: { label: 'Columbus, OH', lat: 39.96, lon: -82.99, hubId: 'chicago' },
  oh: { label: 'Columbus, OH', lat: 39.96, lon: -82.99, hubId: 'chicago' },
};

function resolveGeo(input: string): { label: string; lat: number; lon: number; hubId: string } {
  const clean = input.trim().toLowerCase();
  for (const [key, geo] of Object.entries(STATE_CENTROIDS)) {
    const regex = new RegExp(`\\b${key}\\b`, 'i');
    if (regex.test(clean)) {
      return geo;
    }
  }
  return { label: input.trim() || 'Dallas, TX', lat: 32.78, lon: -96.8, hubId: 'dallas' };
}

function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(180, Math.round(R * c * 1.18)); // road-routing factor
}

function createSeedState(): AiOpsStateSnapshot {
  const nowIso = new Date().toISOString();
  const leadMeta: Record<string, LeadMetadata> = {
    'CRM-4012': {
      crmId: 'CRM-4012',
      leadScore: 94,
      leadTier: 'Hot',
      cargoType: 'Automotive Tier-1 Stamping Parts',
      pickupDate: '2026-11-28',
      qualifiedBy: 'Staff',
      recoveryCount: 0,
    },
    'CRM-4015': {
      crmId: 'CRM-4015',
      leadScore: 91,
      leadTier: 'Hot',
      cargoType: 'Chilled Produce & Protein (34°F)',
      pickupDate: '2026-11-29',
      qualifiedBy: 'AI Assistant',
      recoveryCount: 0,
    },
    'CRM-4019': {
      crmId: 'CRM-4019',
      leadScore: 78,
      leadTier: 'Hot',
      cargoType: 'Industrial Turbine Housing (Over-Dimensional)',
      pickupDate: '2026-12-02',
      qualifiedBy: 'AI Assistant',
      recoveryCount: 1,
      lastFollowUpAt: '2 hours ago',
    },
    'CRM-4024': {
      crmId: 'CRM-4024',
      leadScore: 64,
      leadTier: 'Warm',
      cargoType: '8 Pallets Packaging Film & Cartons',
      pickupDate: '2026-12-03',
      qualifiedBy: 'Web Form',
      recoveryCount: 0,
    },
  };

  const appointments: AppointmentBooking[] = [
    {
      id: 'APT-2081',
      hubId: 'dallas',
      hubName: 'Dallas-Fort Worth, TX',
      customerName: 'Elena Rostova',
      customerEmail: 'erostova@kestrelauto.example',
      companyName: 'Kestrel Automotive Components',
      pickupLocation: 'Dallas, TX',
      destinationLocation: 'Chicago, IL',
      cargoType: 'Tier-1 Automotive Stampings',
      serviceType: 'Full Truckload (FTL)',
      date: '2026-12-01',
      timeSlot: '08:00 AM',
      status: 'Confirmed',
      notes: 'Receiving Bay 14 pre-assigned · ELD seal ready.',
      createdBy: 'Staff Dispatch',
      createdAt: 'Today · 09:40 CST',
    },
    {
      id: 'APT-2084',
      hubId: 'los-angeles',
      hubName: 'Inland Empire / LA, CA',
      customerName: 'Jordan Hayes',
      customerEmail: 'jhayes@pacificcold.example',
      companyName: 'Pacific Cold Foods',
      pickupLocation: 'Dallas, TX',
      destinationLocation: 'Los Angeles, CA',
      cargoType: 'Temperature-Controlled Produce (36°F)',
      serviceType: 'Cold Chain & Refrigerated',
      date: '2026-12-01',
      timeSlot: '10:30 AM',
      status: 'Reminder Sent',
      notes: 'Pre-cooled ThermoGuard 53ft unit staged on Dock 9.',
      createdBy: 'AI Assistant',
      reminderSentAt: 'Today · 10:15 CST',
      createdAt: 'Today · 08:20 CST',
    },
  ];

  const emails: EmailLogEntry[] = [
    {
      id: 'EML-9012',
      toEmail: 'mvance@heartlandfoods.example',
      toName: 'Marcus Vance',
      subject: 'Booking Confirmed: Chicago → Newark Smart Reefer (#APT-2079)',
      body: 'Hi Marcus, your 53ft Dual-Temp Reefer pickup from Chicago Terminal #02 is confirmed with continuous 34.0°F telemetry and sealed dock priority.',
      category: 'Booking Confirmation',
      status: 'Sent',
      relatedCrmId: 'CRM-4015',
      createdAt: 'Today · 09:16 CST',
    },
    {
      id: 'EML-9015',
      toEmail: 'hcho@cascadeindustrial.example',
      toName: 'Hannah Cho',
      subject: 'Follow-Up: Seattle → Denver Step-Deck Rate Hold ($4,650)',
      body: 'Hi Hannah, checking in on your Seattle to Denver turbine housing quote (#CRM-4019). We still have a 48ft Hydraulic Step-Deck available for Dec 2 pickup—reply to lock your permit slot.',
      category: 'Quote Follow-Up',
      status: 'Sent',
      relatedCrmId: 'CRM-4019',
      createdAt: 'Today · 10:05 CST',
    },
  ];

  const notifications: TeamNotification[] = [
    {
      id: 'NTF-301',
      targetTeam: 'Sales Desk',
      severity: 'Hot Lead',
      title: 'High-Intent Inquiry Scored 78/100 (Cascade Industrial)',
      summary: 'AI qualified Seattle → Denver heavy-haul turbine load ($4,650) and queued follow-up.',
      relatedId: 'CRM-4019',
      read: false,
      createdAt: '18 mins ago',
    },
    {
      id: 'NTF-302',
      targetTeam: 'Cold Chain Team',
      severity: 'Info',
      title: 'AI Scheduled Pre-Cool Reefer Slot in LA Terminal',
      summary: 'APT-2084 confirmed for Dec 1 · 10:30 AM (Texas → California produce lane).',
      relatedId: 'APT-2084',
      read: false,
      createdAt: '42 mins ago',
    },
  ];

  const visitorEvents: VisitorEvent[] = [
    {
      id: 'VIS-101',
      pageId: 'routes',
      action: 'Corridor Inspection',
      topic: 'Texas → California (I-10 / I-20)',
      interestTag: 'Long-Haul FTL',
      timestamp: nowIso,
    },
    {
      id: 'VIS-102',
      pageId: 'fleet',
      action: 'Equipment Specification',
      topic: "ThermoGuard 53' Dual-Temp Reefer",
      interestTag: 'Cold Chain',
      timestamp: nowIso,
    },
    {
      id: 'VIS-103',
      pageId: 'quote',
      action: 'Started Rate Estimate',
      topic: 'Dallas, TX → Los Angeles, CA',
      interestTag: 'FTL Quote',
      timestamp: nowIso,
    },
    {
      id: 'VIS-104',
      pageId: 'services',
      action: 'Service Comparison',
      topic: 'Less-Than-Truckload (LTL)',
      interestTag: 'LTL Consolidation',
      timestamp: nowIso,
    },
  ];

  const policy: AiPolicyConfig = {
    maxAutoQuoteUsd: 12500,
    maxAutoDiscountPct: 5,
    hotLeadThreshold: 70,
    autoRecoverQuotes: true,
    allowWebsiteNoticeUpdate: true,
    activeCorridorHighlight: 'Texas → California I-10 / I-20 Express',
  };

  const siteContent: SiteOperationalContent = {
    bannerEnabled: true,
    bannerBadge: 'AI Dispatch Live',
    bannerHeadline:
      'Texas → California & Midwest FTL capacity open today · Instant AI quotes, dock slots & live CRM sync',
    featuredCorridor: 'Dallas, TX → Los Angeles, CA (26 hrs Team / 2–3 Days Solo)',
    dispatchNote: 'Autonomous AI quoting active up to $12,500 per shipment.',
    lastUpdatedBy: 'Northline AI Operations',
    updatedAt: 'Active Now',
  };

  return {
    crmRecords: [...INITIAL_CRM_RECORDS],
    leadMeta,
    appointments,
    emails,
    notifications,
    visitorEvents,
    policy,
    siteContent,
    latestBiReport: null,
  };
}

class OpsStore {
  private state: AiOpsStateSnapshot;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): AiOpsStateSnapshot {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, 'utf8');
        const parsed = JSON.parse(raw) as AiOpsStateSnapshot;
        if (parsed && Array.isArray(parsed.crmRecords) && parsed.policy && parsed.siteContent) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed if corrupted
    }
    const seeded = createSeedState();
    this.persistState(seeded);
    return seeded;
  }

  private persistState(nextState: AiOpsStateSnapshot = this.state): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STATE_FILE, JSON.stringify(nextState, null, 2), 'utf8');
    } catch {
      // Non-fatal in read-only environments
    }
  }

  getSnapshot(): AiOpsStateSnapshot {
    return this.state;
  }

  calculateQuote(params: {
    pickupLocation: string;
    destinationLocation: string;
    cargoType: string;
    equipmentType?: string;
    weightLbs?: number;
    requestedDiscountPct?: number;
  }): QuoteCalculation {
    const originGeo = resolveGeo(params.pickupLocation);
    const destGeo = resolveGeo(params.destinationLocation);
    const distanceMiles = haversineMiles(originGeo.lat, originGeo.lon, destGeo.lat, destGeo.lon);

    const equipLower = `${params.equipmentType ?? ''} ${params.cargoType}`.toLowerCase();
    let equipment = "53' Air-Ride Dry Van (FTL)";
    let ratePerMile = 2.48;
    let fixedFee = 140;

    if (equipLower.includes('lowboy') || equipLower.includes('machinery') || equipLower.includes('heavy') || equipLower.includes('oversize')) {
      equipment = 'TitanRGN 55-Ton Detachable Lowboy';
      ratePerMile = 4.45;
      fixedFee = 480;
    } else if (equipLower.includes('reefer') || equipLower.includes('cold') || equipLower.includes('frozen') || equipLower.includes('produce') || equipLower.includes('pharma') || equipLower.includes('food')) {
      equipment = "ThermoGuard 53' Dual-Temp Reefer";
      ratePerMile = 2.92;
      fixedFee = 220;
    } else if (equipLower.includes('flatbed') || equipLower.includes('step') || equipLower.includes('steel') || equipLower.includes('lumber')) {
      equipment = "SteelHaul 48' Hydraulic Step-Deck";
      ratePerMile = 3.15;
      fixedFee = 240;
    } else if (equipLower.includes('box') || equipLower.includes('ltl') || (params.weightLbs && params.weightLbs > 0 && params.weightLbs <= 12500)) {
      equipment = "MetroHaul 26' Liftgate Box Truck (LTL)";
      ratePerMile = 1.68;
      fixedFee = 185;
    }

    const weightLbs = Math.max(500, Math.min(110000, Number(params.weightLbs) || 34000));
    const heavySurcharge = weightLbs > 44000 ? 380 : 0;

    const discountCap = this.state.policy.maxAutoDiscountPct;
    const requestedDiscount = Math.max(0, Number(params.requestedDiscountPct) || 0);
    const appliedDiscountPct = Math.min(requestedDiscount, discountCap);

    const rawBase = Math.round(distanceMiles * ratePerMile + fixedFee + heavySurcharge);
    const discountedMid = Math.round(rawBase * (1 - appliedDiscountPct / 100));
    const estimatedRateMin = Math.round(discountedMid * 0.96);
    const estimatedRateMax = Math.round(discountedMid * 1.07);

    const overMaxCap = discountedMid > this.state.policy.maxAutoQuoteUsd;
    const discountOverCap = requestedDiscount > discountCap;
    const hazmatFlag = equipLower.includes('hazmat') || equipLower.includes('explosive');
    const requiresEscalation = overMaxCap || discountOverCap || hazmatFlag;

    let escalationReason: string | undefined;
    if (hazmatFlag) {
      escalationReason = 'Hazmat / restricted freight requires manual DOT compliance desk approval.';
    } else if (overMaxCap) {
      escalationReason = `Quote ($${discountedMid.toLocaleString()}) exceeds autonomous AI cap ($${this.state.policy.maxAutoQuoteUsd.toLocaleString()}).`;
    } else if (discountOverCap) {
      escalationReason = `Requested discount (${requestedDiscount}%) exceeds max ${discountCap}% autonomous threshold.`;
    }

    const hub = ROUTE_HUBS.find((h) => h.id === originGeo.hubId) ?? ROUTE_HUBS[0];
    const transitDays =
      distanceMiles <= 550
        ? '1 Business Day'
        : distanceMiles <= 1150
          ? '1–2 Days Direct'
          : distanceMiles <= 1850
            ? '2–3 Days Team / 3 Days Solo'
            : '3–4 Days Coast-to-Coast';

    const corridorName = `${originGeo.label} → ${destGeo.label}`;
    const todaySlots = this.getAvailableSlots(hub.id, new Date().toISOString().slice(0, 10));

    return {
      quoteId: `NL-QTE-${Math.floor(10000 + Math.random() * 89999)}`,
      origin: params.pickupLocation.trim() || originGeo.label,
      destination: params.destinationLocation.trim() || destGeo.label,
      corridorName,
      distanceMiles,
      equipment,
      weightLbs,
      estimatedRateMin,
      estimatedRateMax,
      midpointRate: discountedMid,
      transitDays,
      withinAutoLimit: !requiresEscalation,
      requiresEscalation,
      escalationReason,
      matchedHubId: hub.id,
      matchedHubName: `${hub.city}, ${hub.state}`,
      availableSlotsToday: todaySlots,
    };
  }

  scoreLead(input: {
    pickupLocation?: string;
    destinationLocation?: string;
    cargoType?: string;
    pickupDate?: string;
    contactName?: string;
    contactEmail?: string;
    companyName?: string;
    estimatedValue?: number;
  }): { score: number; tier: LeadTier } {
    let score = 20; // base web intent
    if (input.pickupLocation && input.destinationLocation) score += 25;
    if (input.cargoType && input.cargoType.trim().length > 2) score += 15;
    if (input.pickupDate && input.pickupDate.trim().length >= 4) score += 12;
    if (input.contactEmail && input.contactEmail.includes('@')) score += 18;
    if (input.contactName || input.companyName) score += 5;
    if ((input.estimatedValue ?? 0) >= 2500) score += 5;

    const clamped = Math.min(99, score);
    const tier: LeadTier =
      clamped >= this.state.policy.hotLeadThreshold ? 'Hot' : clamped >= 48 ? 'Warm' : 'Nurture';
    return { score: clamped, tier };
  }

  upsertCrmLead(input: {
    crmId?: string;
    accountName: string;
    contactPerson: string;
    contactEmail: string;
    pickupLocation: string;
    destinationLocation: string;
    equipment: string;
    cargoType: string;
    estimatedValue: number;
    stage: CrmStage;
    priority?: 'Standard' | 'Priority' | 'Expedited';
    pickupDate?: string;
    notes: string;
    qualifiedBy?: 'AI Assistant' | 'Web Form' | 'Staff';
  }): { record: CrmRecord; meta: LeadMetadata; isNew: boolean } {
    const existingIdx = input.crmId
      ? this.state.crmRecords.findIndex((r) => r.id === input.crmId)
      : this.state.crmRecords.findIndex(
          (r) =>
            input.contactEmail &&
            r.contactEmail.toLowerCase() === input.contactEmail.toLowerCase() &&
            r.lane.toLowerCase().includes(input.destinationLocation.toLowerCase().split(',')[0])
        );

    const { score, tier } = this.scoreLead({
      pickupLocation: input.pickupLocation,
      destinationLocation: input.destinationLocation,
      cargoType: input.cargoType,
      pickupDate: input.pickupDate,
      contactName: input.contactPerson,
      contactEmail: input.contactEmail,
      companyName: input.accountName,
      estimatedValue: input.estimatedValue,
    });

    const assignedWorker =
      input.equipment.toLowerCase().includes('reefer')
        ? 'R. Alvarez (Cold Chain)'
        : input.equipment.toLowerCase().includes('lowboy') ||
            input.equipment.toLowerCase().includes('step')
          ? 'T. Brooks (Heavy Haul)'
          : tier === 'Hot'
            ? 'D. Mercer (Sr. Sales Desk)'
            : 'A. Patel (Account Rep)';

    const lane = `${input.pickupLocation} → ${input.destinationLocation}`;

    if (existingIdx >= 0) {
      const prev = this.state.crmRecords[existingIdx];
      const updated: CrmRecord = {
        ...prev,
        accountName: input.accountName || prev.accountName,
        contactPerson: input.contactPerson || prev.contactPerson,
        contactEmail: input.contactEmail || prev.contactEmail,
        lane: lane || prev.lane,
        equipment: input.equipment || prev.equipment,
        estimatedValue: input.estimatedValue || prev.estimatedValue,
        stage: input.stage,
        priority: input.priority ?? (tier === 'Hot' ? 'Priority' : prev.priority),
        unitAssigned:
          input.stage === 'Booked' && prev.unitAssigned.includes('Pending')
            ? `Unit #T-${Math.floor(410 + Math.random() * 180)}`
            : prev.unitAssigned,
        updatedAt: 'Just now',
        notes: input.notes,
      };
      this.state.crmRecords[existingIdx] = updated;
      const meta: LeadMetadata = {
        crmId: updated.id,
        leadScore: Math.max(score, this.state.leadMeta[updated.id]?.leadScore ?? score),
        leadTier: tier,
        cargoType: input.cargoType || this.state.leadMeta[updated.id]?.cargoType || 'General Freight',
        pickupDate: input.pickupDate ?? this.state.leadMeta[updated.id]?.pickupDate,
        qualifiedBy: input.qualifiedBy ?? 'AI Assistant',
        recoveryCount: this.state.leadMeta[updated.id]?.recoveryCount ?? 0,
        lastFollowUpAt: this.state.leadMeta[updated.id]?.lastFollowUpAt,
      };
      this.state.leadMeta[updated.id] = meta;
      this.persistState();
      return { record: updated, meta, isNew: false };
    }

    const id = input.crmId || `CRM-${Math.floor(4300 + Math.random() * 699)}`;
    const record: CrmRecord = {
      id,
      accountName: input.accountName || `${input.contactPerson || 'Inbound'} Logistics`,
      contactPerson: input.contactPerson || 'Web Visitor',
      contactEmail: input.contactEmail || 'pending-email@shipper.example',
      lane,
      equipment: input.equipment,
      estimatedValue: input.estimatedValue,
      stage: input.stage,
      assignedWorker,
      unitAssigned:
        input.stage === 'Booked'
          ? `Unit #T-${Math.floor(410 + Math.random() * 180)}`
          : 'Pending Dispatch',
      priority: input.priority ?? (tier === 'Hot' ? 'Priority' : 'Standard'),
      updatedAt: 'Just now',
      notes: input.notes,
    };

    const meta: LeadMetadata = {
      crmId: id,
      leadScore: score,
      leadTier: tier,
      cargoType: input.cargoType || 'Commercial Freight',
      pickupDate: input.pickupDate,
      qualifiedBy: input.qualifiedBy ?? 'AI Assistant',
      recoveryCount: 0,
    };

    this.state.crmRecords = [record, ...this.state.crmRecords];
    this.state.leadMeta[id] = meta;
    this.persistState();
    return { record, meta, isNew: true };
  }

  updateCrmStageOrNotes(id: string, patch: { stage?: CrmStage; notes?: string; unitAssigned?: string }): CrmRecord | null {
    const idx = this.state.crmRecords.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const prev = this.state.crmRecords[idx];
    const nextStage = patch.stage ?? prev.stage;
    const updated: CrmRecord = {
      ...prev,
      stage: nextStage,
      notes: patch.notes?.trim() ? patch.notes.trim() : prev.notes,
      unitAssigned:
        patch.unitAssigned?.trim()
          ? patch.unitAssigned.trim()
          : nextStage === 'Booked' && prev.unitAssigned.toLowerCase().includes('pending')
            ? `Unit #T-${Math.floor(410 + Math.random() * 180)} (Assigned)`
            : prev.unitAssigned,
      updatedAt: 'Updated just now',
    };
    this.state.crmRecords[idx] = updated;
    this.persistState();
    return updated;
  }

  getAvailableSlots(hubId: string, date: string): string[] {
    const taken = new Set(
      this.state.appointments
        .filter((a) => a.hubId === hubId && a.date === date)
        .map((a) => a.timeSlot)
    );
    return STANDARD_TIME_SLOTS.filter((slot) => !taken.has(slot));
  }

  bookOrRescheduleAppointment(input: {
    appointmentId?: string;
    hubId?: string;
    customerName: string;
    customerEmail: string;
    companyName?: string;
    pickupLocation: string;
    destinationLocation: string;
    cargoType: string;
    serviceType: string;
    date: string;
    timeSlot?: string;
    notes?: string;
    createdBy?: 'AI Assistant' | 'Staff Dispatch';
  }): { booking: AppointmentBooking; rescheduled: boolean } {
    const geo = resolveGeo(input.pickupLocation);
    const resolvedHub =
      ROUTE_HUBS.find((h) => h.id === (input.hubId || geo.hubId)) ?? ROUTE_HUBS[0];

    const available = this.getAvailableSlots(resolvedHub.id, input.date);
    const chosenSlot =
      input.timeSlot && available.includes(input.timeSlot)
        ? input.timeSlot
        : available[0] ?? STANDARD_TIME_SLOTS[0];

    if (input.appointmentId) {
      const idx = this.state.appointments.findIndex((a) => a.id === input.appointmentId);
      if (idx >= 0) {
        const existing = this.state.appointments[idx];
        const updated: AppointmentBooking = {
          ...existing,
          date: input.date || existing.date,
          timeSlot: input.timeSlot || chosenSlot,
          status: 'Rescheduled',
          notes: input.notes || `Rescheduled slot to ${input.date} at ${input.timeSlot || chosenSlot}.`,
        };
        this.state.appointments[idx] = updated;
        this.persistState();
        return { booking: updated, rescheduled: true };
      }
    }

    const booking: AppointmentBooking = {
      id: `APT-${Math.floor(2100 + Math.random() * 899)}`,
      hubId: resolvedHub.id,
      hubName: `${resolvedHub.city}, ${resolvedHub.state}`,
      customerName: input.customerName || 'Web Shipper',
      customerEmail: input.customerEmail || 'shipper@client.example',
      companyName: input.companyName || `${input.customerName || 'Commercial'} Freight`,
      pickupLocation: input.pickupLocation,
      destinationLocation: input.destinationLocation,
      cargoType: input.cargoType || 'Palletized Freight',
      serviceType: input.serviceType || 'Full Truckload (FTL)',
      date: input.date,
      timeSlot: chosenSlot,
      status: 'Confirmed',
      notes: input.notes || 'Dock window & tractor staged automatically.',
      createdBy: input.createdBy ?? 'AI Assistant',
      createdAt: 'Just now',
    };

    this.state.appointments = [booking, ...this.state.appointments];
    this.persistState();
    return { booking, rescheduled: false };
  }

  sendAppointmentReminder(appointmentId: string): { booking: AppointmentBooking; email: EmailLogEntry } | null {
    const idx = this.state.appointments.findIndex((a) => a.id === appointmentId);
    if (idx === -1) return null;
    const apt = this.state.appointments[idx];
    const updated: AppointmentBooking = {
      ...apt,
      status: 'Reminder Sent',
      reminderSentAt: 'Sent just now',
    };
    this.state.appointments[idx] = updated;

    const email = this.logEmail({
      toEmail: apt.customerEmail,
      toName: apt.customerName,
      subject: `Pickup Reminder (${apt.id}): ${apt.date} at ${apt.timeSlot} — ${apt.hubName}`,
      body: `Hello ${apt.customerName}, this is an automated reminder for your Northline Logistics pickup slot (${apt.id}) at ${apt.hubName} on ${apt.date} at ${apt.timeSlot} for ${apt.pickupLocation} → ${apt.destinationLocation} (${apt.cargoType}).`,
      category: 'Appointment Reminder',
    });

    this.persistState();
    return { booking: updated, email };
  }

  logEmail(input: {
    toEmail: string;
    toName: string;
    subject: string;
    body: string;
    category: EmailLogEntry['category'];
    relatedCrmId?: string;
    status?: 'Sent' | 'Queued';
  }): EmailLogEntry {
    const entry: EmailLogEntry = {
      id: `EML-${Math.floor(9100 + Math.random() * 899)}`,
      toEmail: input.toEmail || 'customer@shipper.example',
      toName: input.toName || 'Valued Shipper',
      subject: input.subject,
      body: input.body,
      category: input.category,
      status: input.status ?? 'Sent',
      relatedCrmId: input.relatedCrmId,
      createdAt: 'Just now',
    };

    this.state.emails = [entry, ...this.state.emails].slice(0, 60);

    if (input.relatedCrmId && this.state.leadMeta[input.relatedCrmId]) {
      this.state.leadMeta[input.relatedCrmId] = {
        ...this.state.leadMeta[input.relatedCrmId],
        recoveryCount:
          this.state.leadMeta[input.relatedCrmId].recoveryCount +
          (input.category === 'Abandoned Recovery' || input.category === 'Quote Follow-Up' ? 1 : 0),
        lastFollowUpAt: 'Just now',
      };
    }

    this.persistState();
    return entry;
  }

  addNotification(input: {
    targetTeam: TeamNotification['targetTeam'];
    severity: TeamNotification['severity'];
    title: string;
    summary: string;
    relatedId?: string;
  }): TeamNotification {
    const note: TeamNotification = {
      id: `NTF-${Math.floor(310 + Math.random() * 689)}`,
      targetTeam: input.targetTeam,
      severity: input.severity,
      title: input.title,
      summary: input.summary,
      relatedId: input.relatedId,
      read: false,
      createdAt: 'Just now',
    };
    this.state.notifications = [note, ...this.state.notifications].slice(0, 50);
    this.persistState();
    return note;
  }

  markNotificationRead(id: string): boolean {
    const item = this.state.notifications.find((n) => n.id === id);
    if (!item) return false;
    item.read = true;
    this.persistState();
    return true;
  }

  markAllNotificationsRead(): void {
    this.state.notifications = this.state.notifications.map((n) => ({ ...n, read: true }));
    this.persistState();
  }

  trackVisitorEvent(input: { pageId: string; action: string; topic: string; interestTag: string }): VisitorEvent {
    const ev: VisitorEvent = {
      id: `VIS-${Math.floor(110 + Math.random() * 889)}`,
      pageId: input.pageId,
      action: input.action,
      topic: input.topic,
      interestTag: input.interestTag,
      timestamp: new Date().toISOString(),
    };
    this.state.visitorEvents = [ev, ...this.state.visitorEvents].slice(0, 80);
    this.persistState();
    return ev;
  }

  updatePolicy(patch: Partial<AiPolicyConfig>): AiPolicyConfig {
    const next: AiPolicyConfig = {
      ...this.state.policy,
      maxAutoQuoteUsd:
        typeof patch.maxAutoQuoteUsd === 'number'
          ? Math.max(2500, Math.min(50000, patch.maxAutoQuoteUsd))
          : this.state.policy.maxAutoQuoteUsd,
      maxAutoDiscountPct:
        typeof patch.maxAutoDiscountPct === 'number'
          ? Math.max(0, Math.min(15, patch.maxAutoDiscountPct))
          : this.state.policy.maxAutoDiscountPct,
      hotLeadThreshold:
        typeof patch.hotLeadThreshold === 'number'
          ? Math.max(40, Math.min(95, patch.hotLeadThreshold))
          : this.state.policy.hotLeadThreshold,
      autoRecoverQuotes:
        typeof patch.autoRecoverQuotes === 'boolean'
          ? patch.autoRecoverQuotes
          : this.state.policy.autoRecoverQuotes,
      allowWebsiteNoticeUpdate:
        typeof patch.allowWebsiteNoticeUpdate === 'boolean'
          ? patch.allowWebsiteNoticeUpdate
          : this.state.policy.allowWebsiteNoticeUpdate,
      activeCorridorHighlight:
        typeof patch.activeCorridorHighlight === 'string' && patch.activeCorridorHighlight.trim()
          ? patch.activeCorridorHighlight.trim().slice(0, 80)
          : this.state.policy.activeCorridorHighlight,
    };
    this.state.policy = next;
    this.persistState();
    return next;
  }

  updateSiteContent(patch: Partial<SiteOperationalContent>): SiteOperationalContent | null {
    if (!this.state.policy.allowWebsiteNoticeUpdate && patch.lastUpdatedBy === 'AI Assistant') {
      return null;
    }
    const next: SiteOperationalContent = {
      bannerEnabled:
        typeof patch.bannerEnabled === 'boolean'
          ? patch.bannerEnabled
          : this.state.siteContent.bannerEnabled,
      bannerBadge:
        typeof patch.bannerBadge === 'string' && patch.bannerBadge.trim()
          ? patch.bannerBadge.trim().slice(0, 32)
          : this.state.siteContent.bannerBadge,
      bannerHeadline:
        typeof patch.bannerHeadline === 'string' && patch.bannerHeadline.trim()
          ? patch.bannerHeadline.trim().slice(0, 140)
          : this.state.siteContent.bannerHeadline,
      featuredCorridor:
        typeof patch.featuredCorridor === 'string' && patch.featuredCorridor.trim()
          ? patch.featuredCorridor.trim().slice(0, 90)
          : this.state.siteContent.featuredCorridor,
      dispatchNote:
        typeof patch.dispatchNote === 'string' && patch.dispatchNote.trim()
          ? patch.dispatchNote.trim().slice(0, 120)
          : this.state.siteContent.dispatchNote,
      lastUpdatedBy: patch.lastUpdatedBy || 'Northline Staff',
      updatedAt: 'Updated just now',
    };
    this.state.siteContent = next;
    this.persistState();
    return next;
  }

  saveBiReport(report: BiReportResult): BiReportResult {
    this.state.latestBiReport = report;
    this.persistState();
    return report;
  }
}

export const opsStore = new OpsStore();
