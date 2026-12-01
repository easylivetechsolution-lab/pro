import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type {
  AiOpsStateSnapshot,
  AiPolicyConfig,
  AppointmentBooking,
  PaymentCheckout,
  BiReportResult,
  EmailLogEntry,
  LeadMetadata,
  LeadTier,
  QuoteCalculation,
  SiteOperationalContent,
  SmsLogEntry,
  TeamNotification,
  VisitorEvent,
} from '../src/data/aiOpsTypes.ts';
import {
  INITIAL_CRM_RECORDS,
  FLEET_VEHICLES,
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

  const visitorEvents: VisitorEvent[] = [];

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
    payments: [],
    emails,
    smsMessages: [],
    notifications,
    visitorEvents,
    policy,
    siteContent,
    latestBiReport: null,
  };
}

class OpsStore {
  private state: AiOpsStateSnapshot;
  private remotePersistenceReady = false;
  private remoteWriteQueue: Promise<void> = Promise.resolve();
  private remotePersistenceError: string | null = null;

  constructor() {
    this.state = this.loadState();
  }

  private getRemoteConfig(): { url: string; serviceKey: string } | null {
    const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url && !serviceKey) return null;
    if (!url || !serviceKey) {
      throw new Error('Set both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to enable durable storage.');
    }
    return { url, serviceKey };
  }

  async initialize(): Promise<void> {
    const config = this.getRemoteConfig();
    if (!config) return;

    const response = await fetch(
      `${config.url}/rest/v1/northline_ops_state?id=eq.singleton&select=snapshot&limit=1`,
      {
        headers: {
          apikey: config.serviceKey,
          Authorization: `Bearer ${config.serviceKey}`,
        },
      }
    );
    if (!response.ok) {
      throw new Error(`Could not load Northline state from Supabase (${response.status}).`);
    }

    const rows = (await response.json()) as Array<{ snapshot?: AiOpsStateSnapshot }>;
    const persisted = rows[0]?.snapshot;
    if (persisted && Array.isArray(persisted.crmRecords) && persisted.policy && persisted.siteContent) {
      this.state = persisted;
      this.state.payments ??= [];
      this.state.appointments ??= [];
      this.state.smsMessages ??= [];
      this.state.pendingSmsProviderStatuses ??= {};
      const previousEventCount = this.state.visitorEvents?.length ?? 0;
      this.state.visitorEvents = (this.state.visitorEvents ?? []).filter((event) => !['VIS-101', 'VIS-102', 'VIS-103', 'VIS-104'].includes(event.id));
      this.persistLocalState(persisted);
      if (this.state.visitorEvents.length !== previousEventCount) {
        this.remotePersistenceReady = true;
        this.persistState();
        await this.flush();
      }
    } else {
      await this.writeRemoteSnapshot(this.state);
    }
    this.remotePersistenceReady = true;
  }

  getPersistenceStatus(): { mode: 'supabase' | 'local-file'; error: string | null } {
    return {
      mode: this.remotePersistenceReady ? 'supabase' : 'local-file',
      error: this.remotePersistenceError,
    };
  }

  async flush(): Promise<void> {
    await this.remoteWriteQueue;
    if (this.remotePersistenceError) {
      throw new Error(this.remotePersistenceError);
    }
  }

  private loadState(): AiOpsStateSnapshot {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, 'utf8');
        const parsed = JSON.parse(raw) as AiOpsStateSnapshot;
        if (parsed && Array.isArray(parsed.crmRecords) && parsed.policy && parsed.siteContent) {
          parsed.payments ??= [];
          parsed.appointments ??= [];
          parsed.smsMessages ??= [];
          parsed.pendingSmsProviderStatuses ??= {};
          parsed.visitorEvents = (parsed.visitorEvents ?? []).filter((event) => !['VIS-101', 'VIS-102', 'VIS-103', 'VIS-104'].includes(event.id));
          this.persistLocalState(parsed);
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
    this.persistLocalState(nextState);
    if (!this.remotePersistenceReady) return;

    const snapshot = structuredClone(nextState);
    this.remoteWriteQueue = this.remoteWriteQueue
      .then(() => this.writeRemoteSnapshot(snapshot))
      .then(() => {
        this.remotePersistenceError = null;
      })
      .catch((error: unknown) => {
        this.remotePersistenceError =
          error instanceof Error ? error.message : 'Could not persist Northline state.';
        console.error('[northline] durable state write failed:', this.remotePersistenceError);
      });
  }

  private persistLocalState(nextState: AiOpsStateSnapshot): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STATE_FILE, JSON.stringify(nextState, null, 2), 'utf8');
    } catch {
      // Non-fatal in read-only environments
    }
  }

  private async writeRemoteSnapshot(snapshot: AiOpsStateSnapshot): Promise<void> {
    const config = this.getRemoteConfig();
    if (!config) return;
    const response = await fetch(`${config.url}/rest/v1/rpc/northline_save_ops_snapshot`, {
      method: 'POST',
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_snapshot: snapshot }),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 240);
      throw new Error(`Supabase state write failed (${response.status}): ${detail}`);
    }
  }

  getSnapshot(): AiOpsStateSnapshot {
    return this.state;
  }

  addPaymentCheckout(payment: PaymentCheckout): void {
    this.state.payments ??= [];
    this.state.payments.unshift(payment);
    this.persistState();
  }

  updatePaymentStatus(sessionId: string, status: PaymentCheckout['status']): PaymentCheckout | null {
    this.state.payments ??= [];
    const payment = this.state.payments.find((item) => item.stripeSessionId === sessionId);
    if (!payment) return null;
    if (payment.status === 'Paid') return payment;
    payment.status = status;
    if (status === 'Paid') {
      payment.paidAt = new Date().toISOString();
      this.updateCrmStageOrNotes(payment.crmLeadId, { stage: 'Booked' });
      this.recommendEquipmentForAppointment(payment.appointmentId);
    }
    this.persistState();
    return payment;
  }

  private recommendEquipmentForAppointment(appointmentId: string): void {
    const appointment = this.state.appointments.find((item) => item.id === appointmentId);
    if (!appointment || appointment.equipmentRecommendation) return;
    const equipment = `${appointment.serviceType} ${appointment.cargoType}`.toLowerCase();
    const vehicle = equipment.includes('reefer') || equipment.includes('cold') || equipment.includes('temperature')
      ? FLEET_VEHICLES.find((item) => item.id === 'smart-reefer')
      : equipment.includes('lowboy') || equipment.includes('rg n') || equipment.includes('rgn') || equipment.includes('oversize')
        ? FLEET_VEHICLES.find((item) => item.id === 'heavy-lowboy')
        : equipment.includes('step') || equipment.includes('flatbed') || equipment.includes('heavy haul')
          ? FLEET_VEHICLES.find((item) => item.id === 'step-deck')
          : equipment.includes('box') || equipment.includes('ltl') || equipment.includes('liftgate')
            ? FLEET_VEHICLES.find((item) => item.id === 'urban-box')
            : FLEET_VEHICLES.find((item) => item.id === 'class8-sleeper');
    if (!vehicle) return;
    appointment.equipmentRecommendation = {
      fleetVehicleId: vehicle.id,
      model: vehicle.model,
      reason: `Catalogue capability match for ${appointment.serviceType}; dispatch must confirm actual unit, driver, HOS, and live availability.`,
      source: 'Fleet catalogue',
      confirmationRequired: true,
      createdAt: new Date().toISOString(),
    };
    this.state.notifications.unshift({
      id: `NTF-${randomUUID()}`,
      targetTeam: appointment.serviceType.toLowerCase().includes('cold') ? 'Cold Chain Team' : 'Dallas Dispatch',
      severity: 'Action Needed',
      title: `Equipment Match Suggested for ${appointment.id}`,
      summary: `${vehicle.model} matches the catalogue profile. Confirm a real unit, qualified driver, HOS, and live availability before dispatch.`,
      relatedId: appointment.id,
      read: false,
      createdAt: new Date().toISOString(),
    });
    this.persistState();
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
      quoteId: `NL-QTE-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`,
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
    forceNew?: boolean;
    accountName: string;
    contactPerson: string;
    contactEmail: string;
    contactPhone?: string;
    smsTransactionalOptIn?: boolean;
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
    const isNewWebQuote = input.notes.startsWith('Web quote ');
    const existingIdx = input.crmId && !input.forceNew
      ? this.state.crmRecords.findIndex((r) => r.id === input.crmId)
      : input.forceNew || isNewWebQuote
        ? -1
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
      const nextStage = this.canTransitionCrmStage(prev.id, input.stage) ? input.stage : prev.stage;
      const previousMeta = this.state.leadMeta[prev.id];
      const now = new Date();
      const recoveryStartedAt = isNewWebQuote
        ? now.toISOString()
        : previousMeta?.recoveryStartedAt ?? (nextStage === 'Quoted' ? now.toISOString() : undefined);
      const recoveryCount = isNewWebQuote ? 0 : previousMeta?.recoveryCount ?? 0;
      const smsPhoneChanged = Boolean(input.contactPhone && input.contactPhone.replace(/\D/g, '') !== (prev.contactPhone ?? '').replace(/\D/g, ''));
      const updated: CrmRecord = {
        ...prev,
        accountName: input.accountName || prev.accountName,
        contactPerson: input.contactPerson || prev.contactPerson,
        contactEmail: input.contactEmail || prev.contactEmail,
        contactPhone: input.contactPhone || prev.contactPhone,
        pickupDate: input.pickupDate || prev.pickupDate,
        lane: lane || prev.lane,
        equipment: input.equipment || prev.equipment,
        estimatedValue: input.estimatedValue || prev.estimatedValue,
        stage: nextStage,
        priority: input.priority ?? (tier === 'Hot' ? 'Priority' : prev.priority),
        unitAssigned:
          nextStage === 'Booked' && prev.unitAssigned.includes('Pending')
            ? 'Pending Dispatch'
            : prev.unitAssigned,
        updatedAt: 'Just now',
        notes: input.notes,
      };
      this.state.crmRecords[existingIdx] = updated;
      const meta: LeadMetadata = {
        crmId: updated.id,
        leadScore: Math.max(score, previousMeta?.leadScore ?? score),
        leadTier: tier,
        cargoType: input.cargoType || previousMeta?.cargoType || 'General Freight',
        pickupDate: input.pickupDate ?? previousMeta?.pickupDate,
        qualifiedBy: input.qualifiedBy ?? 'AI Assistant',
        recoveryCount,
        lastFollowUpAt: isNewWebQuote ? undefined : previousMeta?.lastFollowUpAt,
        recoveryStartedAt,
        nextRecoveryAt: nextStage === 'Quoted'
          ? isNewWebQuote || !previousMeta?.nextRecoveryAt
            ? new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString()
            : previousMeta.nextRecoveryAt
          : undefined,
        smsTransactionalOptIn: input.smsTransactionalOptIn ? true : smsPhoneChanged ? false : previousMeta?.smsTransactionalOptIn ?? false,
        smsConsentAt: input.smsTransactionalOptIn ? now.toISOString() : smsPhoneChanged ? undefined : previousMeta?.smsConsentAt,
        smsConsentVersion: input.smsTransactionalOptIn ? 'quote-form-v1' : smsPhoneChanged ? undefined : previousMeta?.smsConsentVersion,
        smsOptedOutAt: input.smsTransactionalOptIn || smsPhoneChanged ? undefined : previousMeta?.smsOptedOutAt,
      };
      this.state.leadMeta[updated.id] = meta;
      this.persistState();
      return { record: updated, meta, isNew: false };
    }

    const id = input.forceNew ? `CRM-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}` : input.crmId || `CRM-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
    const newStage: CrmStage = input.stage === 'Quoted' ? 'Quoted' : 'New Lead';
    const record: CrmRecord = {
      id,
      accountName: input.accountName || `${input.contactPerson || 'Inbound'} Logistics`,
      contactPerson: input.contactPerson || 'Web Visitor',
      contactEmail: input.contactEmail || 'pending-email@shipper.example',
      contactPhone: input.contactPhone,
      pickupDate: input.pickupDate,
      lane,
      equipment: input.equipment,
      estimatedValue: input.estimatedValue,
      stage: newStage,
      assignedWorker,
      unitAssigned: 'Pending Dispatch',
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
      recoveryStartedAt: newStage === 'Quoted' ? new Date().toISOString() : undefined,
      nextRecoveryAt: newStage === 'Quoted'
        ? new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
        : undefined,
      smsTransactionalOptIn: input.smsTransactionalOptIn === true,
      smsConsentAt: input.smsTransactionalOptIn ? new Date().toISOString() : undefined,
      smsConsentVersion: input.smsTransactionalOptIn ? 'quote-form-v1' : undefined,
    };

    this.state.crmRecords = [record, ...this.state.crmRecords];
    this.state.leadMeta[id] = meta;
    this.persistState();
    return { record, meta, isNew: true };
  }

  canTransitionCrmStage(id: string, nextStage: CrmStage): boolean {
    const current = this.state.crmRecords.find((record) => record.id === id);
    if (!current) return false;
    if (current.stage === nextStage) return true;
    const hasPaidDeposit = this.state.payments?.some((payment) => payment.crmLeadId === id && payment.status === 'Paid') ?? false;
    if (current.stage === 'New Lead' && nextStage === 'Quoted') return true;
    if (current.stage === 'Quoted' && nextStage === 'Booked') return hasPaidDeposit;
    if (current.stage === 'Booked' && nextStage === 'In Transit') {
      return hasPaidDeposit && !current.unitAssigned.toLowerCase().includes('pending') && current.unitAssigned.toLowerCase() !== 'unassigned';
    }
    if (current.stage === 'In Transit' && nextStage === 'Delivered') return true;
    return false;
  }

  updateCrmStageOrNotes(id: string, patch: { stage?: CrmStage; notes?: string; unitAssigned?: string }): CrmRecord | null {
    const idx = this.state.crmRecords.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const prev = this.state.crmRecords[idx];
    const nextStage = patch.stage ?? prev.stage;
    if (patch.stage && !this.canTransitionCrmStage(id, patch.stage)) return null;
    const updated: CrmRecord = {
      ...prev,
      stage: nextStage,
      notes: patch.notes?.trim() ? patch.notes.trim() : prev.notes,
      unitAssigned:
        patch.unitAssigned?.trim()
          ? patch.unitAssigned.trim()
          : nextStage === 'Booked' && prev.unitAssigned.toLowerCase().includes('pending')
            ? 'Pending Dispatch'
            : prev.unitAssigned,
      updatedAt: 'Updated just now',
    };
    this.state.crmRecords[idx] = updated;
    const meta = this.state.leadMeta[id];
    if (meta) {
      if (nextStage === 'Quoted' && prev.stage !== 'Quoted') {
        const now = new Date();
        meta.recoveryCount = 0;
        meta.lastFollowUpAt = undefined;
        meta.recoveryStartedAt = now.toISOString();
        meta.nextRecoveryAt = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
      } else if (nextStage !== 'Quoted') {
        delete meta.nextRecoveryAt;
      }
    }
    this.persistState();
    return updated;
  }

  getAvailableSlots(hubId: string, date: string, excludeAppointmentId?: string): string[] {
    const taken = new Set(
      this.state.appointments
        .filter((a) => a.hubId === hubId && a.date === date && a.status !== 'Completed' && a.id !== excludeAppointmentId)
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
    relatedCrmId?: string;
  }): { booking: AppointmentBooking; rescheduled: boolean } {
    const existingIndex = input.appointmentId
      ? this.state.appointments.findIndex((a) => a.id === input.appointmentId)
      : -1;
    if (input.appointmentId && existingIndex < 0) throw new Error('Appointment not found.');
    const existingAppointment = existingIndex >= 0 ? this.state.appointments[existingIndex] : undefined;
    const geo = resolveGeo(input.pickupLocation || existingAppointment?.pickupLocation || '');
    const resolvedHub =
      ROUTE_HUBS.find((h) => h.id === (input.hubId || existingAppointment?.hubId || geo.hubId)) ?? ROUTE_HUBS[0];
    const available = this.getAvailableSlots(resolvedHub.id, input.date, input.appointmentId);
    if (available.length === 0) throw new Error('No dock slots are available for this terminal and date.');
    if (input.timeSlot && !available.includes(input.timeSlot)) {
      throw new Error('That dock slot is no longer available. Refresh availability and choose another time.');
    }
    const chosenSlot = input.timeSlot || available[0];
    if (input.appointmentId) {
      const existing = existingAppointment!;
      const updated: AppointmentBooking = {
        ...existing,
        date: input.date || existing.date,
        timeSlot: chosenSlot,
        status: 'Rescheduled',
        notes: input.notes || `Rescheduled slot to ${input.date} at ${chosenSlot}.`,
      };
      this.state.appointments[existingIndex] = updated;
      this.persistState();
      return { booking: updated, rescheduled: true };
    }

    const booking: AppointmentBooking = {
      id: `APT-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`,
      relatedCrmId: input.relatedCrmId,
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
    const pendingReminder = this.state.emails.find((email) =>
      email.relatedAppointmentId === appointmentId && email.category === 'Appointment Reminder' && email.status === 'Queued'
    );
    if (pendingReminder) return { booking: apt, email: pendingReminder };
    const email = this.logEmail({
      toEmail: apt.customerEmail,
      toName: apt.customerName,
      subject: `Pickup Reminder (${apt.id}): ${apt.date} at ${apt.timeSlot} — ${apt.hubName}`,
      body: `Hello ${apt.customerName}, this is an automated reminder for your Northline Logistics pickup slot (${apt.id}) at ${apt.hubName} on ${apt.date} at ${apt.timeSlot} for ${apt.pickupLocation} → ${apt.destinationLocation} (${apt.cargoType}).`,
      category: 'Appointment Reminder',
      relatedAppointmentId: apt.id,
    });

    return { booking: apt, email };
  }

  markAppointmentReminderSent(appointmentId: string): AppointmentBooking | null {
    const idx = this.state.appointments.findIndex((appointment) => appointment.id === appointmentId);
    if (idx < 0) return null;
    const updated: AppointmentBooking = {
      ...this.state.appointments[idx],
      status: 'Reminder Sent',
      reminderSentAt: new Date().toISOString(),
    };
    this.state.appointments[idx] = updated;
    this.persistState();
    return updated;
  }

  logEmail(input: {
    toEmail: string;
    toName: string;
    subject: string;
    body: string;
    category: EmailLogEntry['category'];
    relatedCrmId?: string;
    relatedAppointmentId?: string;
    status?: 'Sent' | 'Queued';
  }): EmailLogEntry {
    const entry: EmailLogEntry = {
      id: `EML-${randomUUID()}`,
      toEmail: input.toEmail || 'customer@shipper.example',
      toName: input.toName || 'Valued Shipper',
      subject: input.subject,
      body: input.body,
      category: input.category,
      status: input.status ?? 'Queued',
      relatedCrmId: input.relatedCrmId,
      relatedAppointmentId: input.relatedAppointmentId,
      createdAt: 'Just now',
    };

    this.state.emails = [entry, ...this.state.emails].slice(0, 60);

    const followUp = input.category === 'Abandoned Recovery' || input.category === 'Quote Follow-Up';
    if (followUp && input.relatedCrmId && this.state.leadMeta[input.relatedCrmId]) {
      const current = this.state.leadMeta[input.relatedCrmId];
      const recoveryCount = current.recoveryCount + 1;
      const recoveryStartedAt = current.recoveryStartedAt ?? new Date().toISOString();
      const targetHour = recoveryCount === 1 ? 24 : recoveryCount === 2 ? 72 : null;
      this.state.leadMeta[input.relatedCrmId] = {
        ...current,
        recoveryCount,
        lastFollowUpAt: 'Just now',
        recoveryStartedAt,
        nextRecoveryAt: targetHour === null
          ? undefined
          : new Date(new Date(recoveryStartedAt).getTime() + targetHour * 60 * 60 * 1000).toISOString(),
      };
    }

    this.persistState();
    return entry;
  }

  getEmail(id: string): EmailLogEntry | null {
    return this.state.emails.find((entry) => entry.id === id) ?? null;
  }

  markEmailSent(id: string, providerMessageId: string): EmailLogEntry | null {
    const email = this.state.emails.find((entry) => entry.id === id);
    if (!email) return null;
    email.status = 'Sent';
    email.sentAt = new Date().toISOString();
    email.providerMessageId = providerMessageId;
    delete email.deliveryError;
    this.persistState();
    return email;
  }

  markEmailDeliveryFailed(id: string, error: string): EmailLogEntry | null {
    const email = this.state.emails.find((entry) => entry.id === id);
    if (!email) return null;
    email.deliveryError = error.slice(0, 300);
    this.persistState();
    return email;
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
      id: `VIS-${randomUUID()}`,
      pageId: input.pageId,
      action: input.action,
      topic: input.topic,
      interestTag: input.interestTag,
      timestamp: new Date().toISOString(),
    };
    this.state.visitorEvents = [ev, ...this.state.visitorEvents].slice(0, 2000);
    this.persistState();
    return ev;
  }

  logSms(input: Omit<SmsLogEntry, 'id' | 'status' | 'createdAt'>): SmsLogEntry {
    const entry: SmsLogEntry = { ...input, id: `SMS-${randomUUID()}`, status: 'Queued', createdAt: new Date().toISOString() };
    this.state.smsMessages ??= [];
    this.state.smsMessages = [entry, ...this.state.smsMessages].slice(0, 1000);
    this.persistState();
    return entry;
  }

  getSms(id: string): SmsLogEntry | null {
    return (this.state.smsMessages ?? []).find((entry) => entry.id === id) ?? null;
  }

  getLeadSmsConsent(crmId: string): boolean {
    const meta = this.state.leadMeta[crmId];
    return meta?.smsTransactionalOptIn === true && !meta.smsOptedOutAt;
  }

  isSmsDestinationAuthorized(crmId: string, phone: string): boolean {
    const lead = this.state.crmRecords.find((record) => record.id === crmId);
    return Boolean(
      lead &&
      this.getLeadSmsConsent(crmId) &&
      (lead.contactPhone ?? '').replace(/\D/g, '') === phone.replace(/\D/g, '')
    );
  }

  updateSms(id: string, patch: Partial<Pick<SmsLogEntry, 'status' | 'sentAt' | 'providerMessageId' | 'deliveryError'>>): SmsLogEntry | null {
    const entry = (this.state.smsMessages ?? []).find((item) => item.id === id);
    if (!entry) return null;
    const statusRank: Record<SmsLogEntry['status'], number> = { Queued: 0, Sending: 1, Accepted: 2, Delivered: 3, Failed: 3, Blocked: 3 };
    if (patch.status && statusRank[patch.status] >= statusRank[entry.status]) entry.status = patch.status;
    if (patch.sentAt) entry.sentAt = patch.sentAt;
    if (patch.providerMessageId) entry.providerMessageId = patch.providerMessageId;
    if (patch.deliveryError) entry.deliveryError = patch.deliveryError;
    const pending = patch.providerMessageId ? this.state.pendingSmsProviderStatuses?.[patch.providerMessageId] : undefined;
    if (pending) {
      if (statusRank[pending.status] >= statusRank[entry.status]) entry.status = pending.status;
      if (pending.sentAt) entry.sentAt = pending.sentAt;
      if (pending.deliveryError) entry.deliveryError = pending.deliveryError;
      delete this.state.pendingSmsProviderStatuses?.[patch.providerMessageId!];
    }
    this.persistState();
    return entry;
  }

  updateSmsByProviderId(providerMessageId: string, status: 'Delivered' | 'Failed', detail?: string): SmsLogEntry | null {
    const entry = (this.state.smsMessages ?? []).find((item) => item.providerMessageId === providerMessageId);
    if (!entry) {
      this.state.pendingSmsProviderStatuses ??= {};
      this.state.pendingSmsProviderStatuses[providerMessageId] = {
        status,
        sentAt: status === 'Delivered' ? new Date().toISOString() : undefined,
        deliveryError: detail,
      };
      const pendingIds = Object.keys(this.state.pendingSmsProviderStatuses);
      if (pendingIds.length > 500) delete this.state.pendingSmsProviderStatuses[pendingIds[0]];
      this.persistState();
      return null;
    }
    return this.updateSms(entry.id, { status, sentAt: status === 'Delivered' ? new Date().toISOString() : undefined, deliveryError: detail });
  }

  setSmsConsentByPhone(phone: string, optedIn: boolean): void {
    const digits = phone.replace(/\D/g, '');
    for (const record of this.state.crmRecords) {
      if ((record.contactPhone ?? '').replace(/\D/g, '') !== digits) continue;
      const meta = this.state.leadMeta[record.id];
      if (!meta) continue;
      meta.smsTransactionalOptIn = optedIn;
      if (optedIn) {
        meta.smsConsentAt = new Date().toISOString();
        meta.smsConsentVersion = 'reply-start';
        delete meta.smsOptedOutAt;
      } else {
        meta.smsOptedOutAt = new Date().toISOString();
      }
    }
    this.persistState();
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
