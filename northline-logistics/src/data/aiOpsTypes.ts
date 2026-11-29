import type { CrmRecord, PageId } from './freightData.ts';

export type LeadTier = 'Hot' | 'Warm' | 'Nurture';

export interface AiPolicyConfig {
  maxAutoQuoteUsd: number;
  maxAutoDiscountPct: number;
  hotLeadThreshold: number;
  autoRecoverQuotes: boolean;
  allowWebsiteNoticeUpdate: boolean;
  activeCorridorHighlight: string;
}

export interface SiteOperationalContent {
  bannerEnabled: boolean;
  bannerBadge: string;
  bannerHeadline: string;
  featuredCorridor: string;
  dispatchNote: string;
  lastUpdatedBy: string;
  updatedAt: string;
}

export interface AppointmentBooking {
  id: string;
  hubId: string;
  hubName: string;
  customerName: string;
  customerEmail: string;
  companyName: string;
  pickupLocation: string;
  destinationLocation: string;
  cargoType: string;
  serviceType: string;
  date: string;
  timeSlot: string;
  status: 'Confirmed' | 'Rescheduled' | 'Reminder Sent' | 'Completed';
  notes: string;
  createdBy: 'AI Assistant' | 'Staff Dispatch';
  reminderSentAt?: string;
  createdAt: string;
}

export interface EmailLogEntry {
  id: string;
  toEmail: string;
  toName: string;
  subject: string;
  body: string;
  category:
    | 'Booking Confirmation'
    | 'Quote Follow-Up'
    | 'Abandoned Recovery'
    | 'Appointment Reminder'
    | 'Dispatch Update';
  status: 'Sent' | 'Queued';
  relatedCrmId?: string;
  createdAt: string;
}

export interface TeamNotification {
  id: string;
  targetTeam:
    | 'Sales Desk'
    | 'Dallas Dispatch'
    | 'Cold Chain Team'
    | 'Heavy Haul Desk'
    | 'Admin Operations';
  severity: 'Hot Lead' | 'Action Needed' | 'Info';
  title: string;
  summary: string;
  relatedId?: string;
  read: boolean;
  createdAt: string;
}

export interface VisitorEvent {
  id: string;
  pageId: PageId | string;
  action: string;
  topic: string;
  interestTag: string;
  timestamp: string;
}

export interface BiReportResult {
  generatedAt: string;
  headline: string;
  executiveSummary: string;
  conversionRatePct: number;
  topInterests: Array<{ topic: string; count: number }>;
  laneDemand: Array<{ lane: string; enquiries: number; avgRateUsd: number }>;
  topOpportunities: string[];
  potentialProblems: string[];
  recommendedActions: string[];
}

export interface QuoteCalculation {
  quoteId: string;
  origin: string;
  destination: string;
  corridorName: string;
  distanceMiles: number;
  equipment: string;
  weightLbs: number;
  estimatedRateMin: number;
  estimatedRateMax: number;
  midpointRate: number;
  transitDays: string;
  withinAutoLimit: boolean;
  requiresEscalation: boolean;
  escalationReason?: string;
  matchedHubId: string;
  matchedHubName: string;
  availableSlotsToday: string[];
}

export interface LeadMetadata {
  crmId: string;
  leadScore: number;
  leadTier: LeadTier;
  cargoType: string;
  pickupDate?: string;
  qualifiedBy: 'AI Assistant' | 'Web Form' | 'Staff';
  recoveryCount: number;
  lastFollowUpAt?: string;
}

export interface AiOpsStateSnapshot {
  crmRecords: CrmRecord[];
  leadMeta: Record<string, LeadMetadata>;
  appointments: AppointmentBooking[];
  emails: EmailLogEntry[];
  notifications: TeamNotification[];
  visitorEvents: VisitorEvent[];
  policy: AiPolicyConfig;
  siteContent: SiteOperationalContent;
  latestBiReport: BiReportResult | null;
}

export interface AiChatToolExecution {
  toolName: string;
  label: string;
  detail: string;
  status: 'executed' | 'escalated' | 'info';
}

export interface AiChatTurnMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: string;
  actions?: AiChatToolExecution[];
  quote?: QuoteCalculation | null;
}
