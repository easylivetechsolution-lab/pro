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
  relatedCrmId?: string;
  equipmentRecommendation?: {
    fleetVehicleId: string;
    model: string;
    reason: string;
    source: 'Fleet catalogue';
    confirmationRequired: true;
    createdAt: string;
  };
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

export interface PaymentCheckout {
  id: string;
  crmLeadId: string;
  appointmentId: string;
  approvedTotalCents: number;
  depositCents: number;
  currency: 'usd';
  stripeSessionId: string;
  checkoutUrl: string;
  status: 'Checkout Open' | 'Paid' | 'Expired' | 'Failed';
  createdAt: string;
  paidAt?: string;
}

export interface EmailLogEntry {
  id: string;
  toEmail: string;
  toName: string;
  subject: string;
  body: string;
  category:
    | 'Quote Acknowledgement'
    | 'Account Application'
    | 'Booking Confirmation'
    | 'Quote Follow-Up'
    | 'Abandoned Recovery'
    | 'Appointment Reminder'
    | 'Dispatch Update';
  status: 'Sent' | 'Queued';
  relatedCrmId?: string;
  relatedAppointmentId?: string;
  createdAt: string;
  sentAt?: string;
  providerMessageId?: string;
  deliveryError?: string;
}

export interface SmsLogEntry {
  id: string;
  crmLeadId: string;
  toNumber: string;
  body: string;
  category: 'Quote Update' | 'Dock Reservation' | 'Load Status';
  status: 'Queued' | 'Sending' | 'Accepted' | 'Delivered' | 'Failed' | 'Blocked';
  createdAt: string;
  sentAt?: string;
  providerMessageId?: string;
  deliveryError?: string;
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
  visitorEventCounts?: {
    pageViews: number;
    quoteStarts: number;
    quotesSubmitted: number;
    dockSlotsReserved: number;
    accountRequests: number;
    documentsAnalyzed: number;
  };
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

export interface ShippingDocumentAnalysis {
  documentType: string;
  shipperName: string;
  consigneeName: string;
  pickupLocation: string;
  destinationLocation: string;
  cargoDescription: string;
  weightLbs: number;
  palletCount: number;
  requestedPickupDate: string;
  equipmentRequirement: string;
  bolNumber: string;
  poNumber: string;
  temperatureRequirement: string;
  hazmatClass: string;
  missingFields: string[];
  complianceFlags: string[];
  confidenceScore: number;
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
  /** ISO timestamp that anchors the 2-hour / 24-hour / 3-day recovery sequence. */
  recoveryStartedAt?: string;
  /** ISO timestamp when the next recovery draft becomes eligible. */
  nextRecoveryAt?: string;
  smsTransactionalOptIn?: boolean;
  smsConsentAt?: string;
  smsConsentVersion?: string;
  smsOptedOutAt?: string;
}

export interface AiOpsStateSnapshot {
  crmRecords: CrmRecord[];
  leadMeta: Record<string, LeadMetadata>;
  appointments: AppointmentBooking[];
  payments: PaymentCheckout[];
  emails: EmailLogEntry[];
  smsMessages: SmsLogEntry[];
  pendingSmsProviderStatuses?: Record<string, { status: 'Delivered' | 'Failed'; sentAt?: string; deliveryError?: string }>;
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
