import 'dotenv/config';
import express from 'express';
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { opsStore, STANDARD_TIME_SLOTS } from './server/opsStore.ts';
import { isEmailDeliveryConfigured } from './server/emailDelivery.ts';
import { sendQueuedEmail } from './server/emailOutbox.ts';
import { isSmsDeliveryConfigured, validateTwilioWebhook } from './server/smsDelivery.ts';
import { queueTransactionalSms, sendQueuedSms } from './server/smsOutbox.ts';
import {
  clearStaffSessionCookie,
  createStaffSessionToken,
  hasStaffSession,
  isStaffPasswordConfigured,
  requireStaff,
  setStaffSessionCookie,
  validateStaffPassword,
} from './server/staffAuth.ts';
import {
  analyzeShippingDocument,
  runEnquiryRecoverySweep,
  runExecutiveBiReport,
  runNorthlineAiChat,
} from './server/geminiAgent.ts';
import { ROUTE_HUBS, type CrmStage } from './src/data/freightData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function isValidNonPastDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) return false;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return parsed >= today;
}

function triggerEmailDelivery(emailId: string): void {
  void sendQueuedEmail(emailId).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown email delivery failure.';
    console.error(`Northline email ${emailId} delivery failed: ${message}`);
  });
}

async function startServer() {
  const app = express();
  // Stripe requires the untouched body for signature verification.
  app.post('/api/payments/stripe-webhook', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    const header = req.get('stripe-signature') ?? '';
    const timestamp = header.match(/(?:^|,)t=(\d+)/)?.[1];
    const signatures = [...header.matchAll(/(?:^|,)v1=([a-f0-9]+)/g)].map((match) => match[1]);
    if (!secret || !timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300 || !Buffer.isBuffer(req.body)) return res.sendStatus(400);
    const expected = createHmac('sha256', secret).update(`${timestamp}.${req.body.toString('utf8')}`).digest();
    if (!signatures.some((value) => { const candidate = Buffer.from(value, 'hex'); return candidate.length === expected.length && timingSafeEqual(candidate, expected); })) return res.sendStatus(400);
    let event: any;
    try { event = JSON.parse(req.body.toString('utf8')); } catch { return res.sendStatus(400); }
    const session = event?.data?.object;
    if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type) && session?.payment_status === 'paid') {
      const expected = opsStore.getSnapshot().payments?.find((payment) => payment.stripeSessionId === session.id);
      if (!expected || session.amount_total !== expected.depositCents || session.currency !== expected.currency || session.metadata?.crmLeadId !== expected.crmLeadId || session.metadata?.appointmentId !== expected.appointmentId) return res.sendStatus(400);
      const firstPaidEvent = expected.status !== 'Paid';
      if (!opsStore.updatePaymentStatus(session.id, 'Paid')) return res.sendStatus(404);
      if (firstPaidEvent) {
        queueTransactionalSms({
          crmLeadId: expected.crmLeadId,
          category: 'Load Status',
          body: `Northline Logistics: Your deposit is received and load ${expected.crmLeadId} is confirmed. Dispatch will separately confirm the assigned unit, driver, and pickup details.`,
        });
      }
      await opsStore.flush();
    } else if (event.type === 'checkout.session.expired' && session?.id) {
      opsStore.updatePaymentStatus(session.id, 'Expired');
      await opsStore.flush();
    } else if (event.type === 'checkout.session.async_payment_failed' && session?.id) {
      opsStore.updatePaymentStatus(session.id, 'Failed');
      await opsStore.flush();
    }
    return res.sendStatus(200);
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '16kb' }));

  const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  );
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  const loginAttempts = new Map<string, { count: number; resetAt: number }>();
  const documentAnalysisAttempts = new Map<string, { count: number; resetAt: number }>();
  const analyticsAttempts = new Map<string, { count: number; resetAt: number }>();

  app.post('/api/sms/inbound', async (req, res) => {
    const publicUrl = (process.env.NORTHLINE_PUBLIC_URL ?? '').trim().replace(/\/$/, '');
    const callbackUrl = `${publicUrl}/api/sms/inbound`;
    const signature = req.get('x-twilio-signature') ?? '';
    const params = req.body as Record<string, string>;
    if (!/^https:\/\//i.test(publicUrl) || !validateTwilioWebhook(signature, callbackUrl, params)) return res.sendStatus(403);
    const sender = typeof params.From === 'string' ? params.From : '';
    const keyword = typeof params.Body === 'string' ? params.Body.trim().toUpperCase() : '';
    if (/^(STOP|STOPALL|UNSUBSCRIBE|CANCEL|END|QUIT|REVOKE|OPTOUT)$/.test(keyword)) opsStore.setSmsConsentByPhone(sender, false);
    else if (/^(START|UNSTOP)$/.test(keyword)) opsStore.setSmsConsentByPhone(sender, true);
    await opsStore.flush();
    res.type('text/xml').send('<Response/>');
  });

  app.post('/api/sms/status-callback', async (req, res) => {
    const publicUrl = (process.env.NORTHLINE_PUBLIC_URL ?? '').trim().replace(/\/$/, '');
    const callbackUrl = `${publicUrl}/api/sms/status-callback`;
    const params = req.body as Record<string, string>;
    if (!/^https:\/\//i.test(publicUrl) || !validateTwilioWebhook(req.get('x-twilio-signature') ?? '', callbackUrl, params)) return res.sendStatus(403);
    const sid = typeof params.MessageSid === 'string' ? params.MessageSid : '';
    const status = typeof params.MessageStatus === 'string' ? params.MessageStatus.toLowerCase() : '';
    if (sid && status === 'delivered') opsStore.updateSmsByProviderId(sid, 'Delivered');
    else if (sid && (status === 'failed' || status === 'undelivered')) {
      const code = typeof params.ErrorCode === 'string' ? params.ErrorCode : 'unknown';
      opsStore.updateSmsByProviderId(sid, 'Failed', `Twilio delivery failed (${code}).`);
    }
    await opsStore.flush();
    res.sendStatus(200);
  });
  app.post('/api/auth/login', (req, res) => {
    if (!isStaffPasswordConfigured()) {
      return res.status(503).json({ error: 'Staff sign-in is not configured on this API.' });
    }
    const ipKey = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const window = loginAttempts.get(ipKey);
    if (window && window.resetAt > now && window.count >= 8) {
      return res.status(429).json({ error: 'Too many sign-in attempts. Try again in a few minutes.' });
    }
    if (!window || window.resetAt <= now) {
      loginAttempts.set(ipKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
    } else {
      window.count += 1;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 256) : '';
    if (!validateStaffPassword(password)) {
      return res.status(401).json({ error: 'That password did not match.' });
    }
    const token = createStaffSessionToken();
    if (!token) return res.status(503).json({ error: 'Staff session signing is not configured.' });
    loginAttempts.delete(ipKey);
    setStaffSessionCookie(res, token);
    res.json({ authenticated: true, expiresInSeconds: 43200 });
  });

  app.get('/api/auth/session', (req, res) => {
    res.json({ authenticated: hasStaffSession(req) });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearStaffSessionCookie(res);
    res.json({ authenticated: false });
  });

  app.post(
    '/api/documents/analyze',
    express.raw({ type: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'], limit: '8mb' }),
    async (req, res) => {
      const now = Date.now();
      const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
      const rate = documentAnalysisAttempts.get(clientKey);
      if (documentAnalysisAttempts.size > 5000) {
        for (const [key, entry] of documentAnalysisAttempts) {
          if (entry.resetAt <= now) documentAnalysisAttempts.delete(key);
        }
        if (documentAnalysisAttempts.size > 5000) {
          const oldestKey = documentAnalysisAttempts.keys().next().value;
          if (oldestKey) documentAnalysisAttempts.delete(oldestKey);
        }
      }
      if (rate && rate.resetAt > now && rate.count >= 5) {
        return res.status(429).json({ error: 'Document analysis is limited to 5 uploads per 10 minutes. Try again later.' });
      }
      if (!rate || rate.resetAt <= now) documentAnalysisAttempts.set(clientKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
      else rate.count += 1;

      const mimeType = (req.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
      if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        return res.status(415).json({ error: 'Choose a PDF, JPG, PNG, or WEBP document.' });
      }
      const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (!bytes.length) return res.status(400).json({ error: 'Choose a non-empty PDF or image file.' });
      const signatureMatches = mimeType === 'application/pdf'
        ? bytes.subarray(0, 1024).includes(Buffer.from('%PDF-'))
        : mimeType === 'image/jpeg'
          ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
          : mimeType === 'image/png'
            ? bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
            : mimeType === 'image/webp'
              ? bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
              : false;
      if (!signatureMatches) return res.status(415).json({ error: 'File content does not match a supported PDF, JPG, PNG, or WEBP type.' });

      try {
        const analysis = await analyzeShippingDocument(bytes, mimeType);
        res.json({ analysis, stored: false });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to read this document.';
        const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
        res.status(status).json({ error: message });
      }
    },
  );

  // Wait for managed storage to confirm state changes before returning success.
  app.use('/api', (req, res, next) => {
    const sendJson: typeof res.json = res.json.bind(res);
    let responsePending = false;
    res.json = ((body: unknown) => {
      if (opsStore.getPersistenceStatus().mode !== 'supabase') return sendJson(body);
      if (responsePending) return res;
      responsePending = true;
      void opsStore
        .flush()
        .then(() => sendJson(body))
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Durable storage is unavailable.';
          if (!res.headersSent) {
            res.status(503).type('application/json').end(JSON.stringify({ error: message }));
          }
        });
      return res;
    }) as typeof res.json;
    next();
  });

  // Operational state snapshot
  app.get('/api/ops/state', requireStaff, (_req, res) => {
    res.json(opsStore.getSnapshot());
  });

  // Public slot lookup exposes capacity only, never customer or operations records.
  app.get('/api/appointments/slots', (req, res) => {
    const hubId = typeof req.query.hubId === 'string' ? req.query.hubId : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    if (!ROUTE_HUBS.some((hub) => hub.id === hubId) || !isValidNonPastDate(date)) {
      return res.status(400).json({ error: 'Choose a valid terminal and pickup date.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ hubId, date, availableSlots: opsStore.getAvailableSlots(hubId, date) });
  });

  // A confirmed dock window is not a paid load booking; final freight price/capacity still needs confirmation.
  app.post('/api/appointments/book', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const leadId = typeof body.crmLeadId === 'string' ? body.crmLeadId.slice(0, 32) : '';
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
    const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : '';
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
    const date = typeof body.date === 'string' ? body.date : '';
    const timeSlot = typeof body.timeSlot === 'string' ? body.timeSlot : '';
    const snapshot = opsStore.getSnapshot();
    const lead = snapshot.crmRecords.find((record) => record.id === leadId);
    if (!lead || lead.contactEmail.toLowerCase() !== contactEmail || lead.stage !== 'Quoted' || /review required/i.test(lead.notes)) {
      return res.status(409).json({ error: 'This estimate is not eligible for automatic dock-slot booking. Contact dispatch for assistance.' });
    }
    if (snapshot.appointments.some((appointment) => appointment.relatedCrmId === leadId && appointment.status !== 'Completed')) {
      return res.status(409).json({ error: 'A dock window is already reserved for this estimate. Contact dispatch to change it.' });
    }
    if (!contactName || contactName.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || contactEmail.length > 120 || companyName.length > 120) {
      return res.status(400).json({ error: 'Enter a valid contact name and email.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !STANDARD_TIME_SLOTS.includes(timeSlot as (typeof STANDARD_TIME_SLOTS)[number])) {
      return res.status(400).json({ error: 'Choose a valid pickup date and dock slot.' });
    }
    const [pickupLocation, ...destinationParts] = lead.lane.split(' → ');
    const destinationLocation = destinationParts.join(' → ');
    const quote = opsStore.calculateQuote({
      pickupLocation,
      destinationLocation,
      equipmentType: lead.equipment,
      cargoType: snapshot.leadMeta[leadId]?.cargoType || 'Commercial Freight',
    });
    const hubId = quote.matchedHubId;
    if (!isValidNonPastDate(date)) {
      return res.status(400).json({ error: 'Pickup date must be today or later.' });
    }
    if (!opsStore.getAvailableSlots(hubId, date).includes(timeSlot)) {
      return res.status(409).json({ error: 'That slot was just taken. Refresh availability and choose another time.' });
    }

    const result = opsStore.bookOrRescheduleAppointment({
      hubId,
      customerName: contactName,
      customerEmail,
      companyName: companyName || lead.accountName,
      pickupLocation,
      destinationLocation,
      cargoType: snapshot.leadMeta[leadId]?.cargoType || 'Commercial Freight',
      serviceType: lead.equipment,
      date,
      timeSlot,
      notes: `Dock appointment linked to planning estimate ${leadId}. Freight price and load capacity remain subject to Northline confirmation.`,
      createdBy: 'AI Assistant',
      relatedCrmId: leadId,
    });
    opsStore.updateCrmStageOrNotes(leadId, { notes: `${lead.notes} Dock slot ${result.booking.id} reserved for ${date} at ${timeSlot}; final freight confirmation pending.` });
    const email = opsStore.logEmail({
      toEmail: contactEmail,
      toName: contactName,
      subject: `Dock Slot Reserved (${result.booking.id})`,
      body: `Hello ${contactName}, your dock pickup window at ${result.booking.hubName} is reserved for ${date} at ${timeSlot}. This reserves the appointment only; freight pricing and load capacity still require Northline confirmation.`,
      category: 'Booking Confirmation',
      relatedCrmId: leadId,
      relatedAppointmentId: result.booking.id,
    });
    if (isEmailDeliveryConfigured()) triggerEmailDelivery(email.id);
    queueTransactionalSms({
      crmLeadId: leadId,
      category: 'Dock Reservation',
      body: `Northline Logistics: Dock window ${result.booking.id} reserved for ${date} at ${timeSlot} in ${result.booking.hubName}. Freight price and load capacity still need confirmation.`,
    });
    opsStore.addNotification({
      targetTeam: 'Dallas Dispatch',
      severity: 'Info',
      title: `Website Dock Slot ${result.booking.id} Reserved`,
      summary: `${lead.accountName} · ${lead.lane} · ${date} at ${timeSlot}. Confirm freight capacity and price.`,
      relatedId: leadId,
    });
    res.status(201).json({
      appointment: result.booking,
      crmLeadId: leadId,
      loadBookingConfirmed: false,
      emailStatus: 'Queued',
    });
  });

  // Server-calculated quote estimate using configured Northline guardrails.
  app.post('/api/quotes', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const pickupLocation = typeof body.pickupLocation === 'string' ? body.pickupLocation.trim() : '';
    const destinationLocation =
      typeof body.destinationLocation === 'string' ? body.destinationLocation.trim() : '';
    const cargoType = typeof body.cargoType === 'string' ? body.cargoType.trim() : '';
    const contactPerson = typeof body.contactPerson === 'string' ? body.contactPerson.trim() : '';
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
    const rawPhone = typeof body.contactPhone === 'string' ? body.contactPhone.trim() : '';
    const smsTransactionalOptIn = body.smsTransactionalOptIn === true;
    const normalizedPhone = rawPhone.replace(/[^\d+]/g, '');
    if (!pickupLocation || !destinationLocation || !cargoType || !contactPerson || !contactEmail) {
      return res.status(400).json({ error: 'Pickup, destination, cargo, contact name, and work email are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return res.status(400).json({ error: 'Enter a valid work email address.' });
    }
    if (smsTransactionalOptIn && !/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      return res.status(400).json({ error: 'For SMS updates, enter the phone number in international format such as +12145550194.' });
    }
    if (
      pickupLocation.length > 100 || destinationLocation.length > 100 || cargoType.length > 500 ||
      contactPerson.length > 100 || contactEmail.length > 120
    ) {
      return res.status(400).json({ error: 'One or more quote fields exceed the allowed length.' });
    }

    const parsedWeight = Number(body.weightLbs);
    const weightLbs = Number.isFinite(parsedWeight) ? parsedWeight : undefined;
    const parsedDiscount = Number(body.requestedDiscountPct);
    const requestedDiscountPct = Number.isFinite(parsedDiscount) ? parsedDiscount : 0;
    const quote = opsStore.calculateQuote({
      pickupLocation,
      destinationLocation,
      cargoType,
      equipmentType: typeof body.equipmentType === 'string' ? body.equipmentType.slice(0, 100) : undefined,
      weightLbs,
      requestedDiscountPct,
    });

    const saved = opsStore.upsertCrmLead({
      accountName:
        typeof body.companyName === 'string' && body.companyName.trim()
          ? body.companyName.trim().slice(0, 120)
          : `${contactPerson} Freight`,
      contactPerson,
      contactEmail,
      contactPhone: smsTransactionalOptIn ? normalizedPhone : rawPhone.replace(/[^\d+().\-\s]/g, '').slice(0, 40),
      smsTransactionalOptIn,
      pickupLocation,
      destinationLocation,
      equipment: quote.equipment,
      cargoType,
      estimatedValue: quote.midpointRate,
      stage: quote.requiresEscalation ? 'New Lead' : 'Quoted',
      priority: quote.requiresEscalation ? 'Expedited' : undefined,
      pickupDate: typeof body.pickupDate === 'string' ? body.pickupDate.slice(0, 32) : undefined,
      notes: `Web quote ${quote.quoteId} · ${quote.distanceMiles.toLocaleString()} miles · ${quote.transitDays}.${quote.escalationReason ? ` Review required: ${quote.escalationReason}` : ''}`,
      qualifiedBy: 'Web Form',
    });

    if (saved.meta.leadTier === 'Hot' || quote.requiresEscalation) {
      opsStore.addNotification({
        targetTeam: quote.requiresEscalation && /lowboy|heavy|oversize|hazmat/i.test(`${cargoType} ${quote.equipment}`)
          ? 'Heavy Haul Desk'
          : 'Sales Desk',
        severity: quote.requiresEscalation ? 'Action Needed' : 'Hot Lead',
        title: `${quote.requiresEscalation ? 'Quote Review Required' : 'Hot Quote Request'} · ${saved.record.id}`,
        summary: `${saved.record.accountName} requested ${pickupLocation} to ${destinationLocation} (${quote.quoteId}).`,
        relatedId: saved.record.id,
      });
    }

    const acknowledgement = opsStore.logEmail({
      toEmail: contactEmail,
      toName: contactPerson,
      subject: `Northline Quote Request Received (${quote.quoteId})`,
      body: quote.requiresEscalation
        ? `Hello ${contactPerson}, we received your freight request for ${pickupLocation} to ${destinationLocation}. A Northline specialist will review the estimate and confirm current pricing and capacity.`
        : `Hello ${contactPerson}, we received your freight request for ${pickupLocation} to ${destinationLocation}. The displayed amount is a planning estimate; final price and capacity require Northline confirmation.`,
      category: 'Quote Acknowledgement',
      relatedCrmId: saved.record.id,
    });
    if (isEmailDeliveryConfigured()) triggerEmailDelivery(acknowledgement.id);
    queueTransactionalSms({
      crmLeadId: saved.record.id,
      category: 'Quote Update',
      body: `Northline Logistics: We received your quote request ${quote.quoteId} for ${pickupLocation} to ${destinationLocation}. This is a planning estimate; final price and capacity need confirmation.`,
    });

    res.json({
      quote,
      crmLeadId: saved.record.id,
      estimateOnly: true,
      emailStatus: 'Queued',
      message: quote.requiresEscalation
        ? 'A Northline sales or dispatch specialist must review this estimate before it can be offered.'
        : 'Planning estimate only. Final pricing and capacity require Northline confirmation.',
    });
  });

  // Commercial account applications enter the CRM for sales review; portal credentials are never auto-issued.
  app.post('/api/accounts/applications', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
    const monthlyVolume = typeof body.monthlyVolume === 'string' ? body.monthlyVolume.trim() : '';
    const allowedVolumes = ['5-20', '20-50', '50-150', '150+'];
    if (!companyName || companyName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || contactEmail.length > 120 || !allowedVolumes.includes(monthlyVolume)) {
      return res.status(400).json({ error: 'Enter a valid company name, business email, and monthly shipment volume.' });
    }
    const saved = opsStore.upsertCrmLead({
      accountName: companyName,
      contactPerson: companyName,
      contactEmail,
      pickupLocation: 'Dallas, TX',
      destinationLocation: 'Chicago, IL',
      equipment: 'Commercial Account Review',
      cargoType: `Commercial account application · ${monthlyVolume} loads/month`,
      estimatedValue: 0,
      stage: 'New Lead',
      notes: `Commercial account application submitted. Projected volume tier: ${monthlyVolume} loads/month. Review billing, credit, and contract eligibility before offering terms.`,
      qualifiedBy: 'Web Form',
    });
    opsStore.addNotification({
      targetTeam: 'Sales Desk',
      severity: saved.meta.leadTier === 'Hot' ? 'Hot Lead' : 'Info',
      title: `Commercial Account Review · ${saved.record.id}`,
      summary: `${companyName} requested account onboarding (${monthlyVolume} loads/month). Verify business and credit details before offering terms.`,
      relatedId: saved.record.id,
    });
    const acknowledgement = opsStore.logEmail({
      toEmail: contactEmail,
      toName: companyName,
      subject: `Northline Account Request Received (${saved.record.id})`,
      body: `Hello ${companyName}, Northline received your commercial account review request for the ${monthlyVolume} loads/month volume tier. Our sales team must verify business details and approve any billing terms or portal access.`,
      category: 'Account Application',
      relatedCrmId: saved.record.id,
    });
    if (isEmailDeliveryConfigured()) triggerEmailDelivery(acknowledgement.id);
    res.status(201).json({ requestId: saved.record.id, status: 'received' });
  });

  // Conversational AI Operations & Customer Concierge
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const body = req.body as {
        messages?: Array<{ role?: string; text?: string }>;
        currentPage?: string;
      };
      if (!Array.isArray(body?.messages) || body.messages.length === 0) {
        return res.status(400).json({ error: 'Conversation messages array is required.' });
      }
      const cleanMessages = body.messages
        .slice(-16)
        .filter((m) => typeof m.text === 'string' && m.text.trim().length > 0)
        .map((m) => ({
          role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          text: String(m.text).trim().slice(0, 2000),
        }));

      if (cleanMessages.length === 0) {
        return res.status(400).json({ error: 'At least one non-empty message is required.' });
      }

      const currentPage =
        typeof body.currentPage === 'string' ? body.currentPage.slice(0, 60) : 'home';

      const result = await runNorthlineAiChat({
        messages: cleanMessages,
        currentPage,
        isStaff: hasStaffSession(req),
      });

      res.json({
        ...result,
        ...(hasStaffSession(req) ? { snapshot: opsStore.getSnapshot() } : {}),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to process AI concierge turn.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Executive BI Report Generator
  app.post('/api/ai/bi-report', requireStaff, async (_req, res) => {
    try {
      const report = await runExecutiveBiReport();
      res.json({ report, snapshot: opsStore.getSnapshot() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate BI report.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Automated Enquiry Recovery Sweep
  app.post('/api/ai/recover-enquiries', requireStaff, async (_req, res) => {
    try {
      const result = await runEnquiryRecoverySweep();
      res.json({ ...result, snapshot: opsStore.getSnapshot() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to run recovery sweep.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Sync CRM creation from Web Forms / Quote Page
  app.post('/api/crm', requireStaff, (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const stageVal = String(b.stage ?? 'New Lead');
    const stage: CrmStage =
      stageVal === 'Quoted' ||
      stageVal === 'Booked' ||
      stageVal === 'In Transit' ||
      stageVal === 'Delivered'
        ? stageVal
        : 'New Lead';

    const pickup = String(b.pickupLocation ?? 'Dallas, TX').slice(0, 100);
    const dest = String(b.destinationLocation ?? 'Chicago, IL').slice(0, 100);

    const saved = opsStore.upsertCrmLead({
      forceNew: true,
      accountName: String(b.accountName ?? 'Direct Web Shipper').slice(0, 120),
      contactPerson: String(b.contactPerson ?? 'Web Shipper').slice(0, 100),
      contactEmail: String(b.contactEmail ?? 'dispatch@client.example').slice(0, 120),
      contactPhone: typeof b.contactPhone === 'string' ? b.contactPhone.replace(/[^\d+().\-\s]/g, '').slice(0, 40) : undefined,
      pickupDate: typeof b.pickupDate === 'string' ? b.pickupDate.slice(0, 32) : undefined,
      pickupLocation: pickup,
      destinationLocation: dest,
      equipment: String(b.equipment ?? "53' Air-Ride Dry Van").slice(0, 100),
      cargoType: String(b.cargoType ?? 'Commercial Freight').slice(0, 160),
      estimatedValue: Math.max(250, Math.min(250000, Number(b.estimatedValue) || 2740)),
      stage,
      pickupDate: typeof b.pickupDate === 'string' ? b.pickupDate.slice(0, 32) : undefined,
      notes: String(b.notes ?? 'Submitted via website quote/CRM form.').slice(0, 400),
      qualifiedBy: 'Web Form',
    });

    if (saved.meta.leadTier === 'Hot') {
      opsStore.addNotification({
        targetTeam: 'Sales Desk',
        severity: 'Hot Lead',
        title: `New Hot Lead ${saved.record.id} (${saved.meta.leadScore}/100)`,
        summary: `${saved.record.accountName} requested ${saved.record.lane} ($${saved.record.estimatedValue.toLocaleString()}).`,
        relatedId: saved.record.id,
      });
    }

    res.json({ saved, snapshot: opsStore.getSnapshot() });
  });

  // Update CRM stage / notes
  app.post('/api/crm/:id/payment-link', requireStaff, async (req, res) => {
    const id = String(req.params.id).slice(0, 32);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const approvedTotalCents = Math.round(Number(body.approvedTotalCents));
    const depositPercent = Number(body.depositPercent);
    const lead = opsStore.getSnapshot().crmRecords.find((record) => record.id === id);
    const appointment = opsStore.getSnapshot().appointments.find((item) => item.relatedCrmId === id && item.status !== 'Completed');
    if (!lead || lead.stage !== 'Quoted' || !appointment) return res.status(409).json({ error: 'A quoted lead with a reserved dock window is required.' });
    if (!Number.isSafeInteger(approvedTotalCents) || approvedTotalCents < 100 || approvedTotalCents > 100000000 || !Number.isFinite(depositPercent) || depositPercent < 1 || depositPercent > 100) {
      return res.status(400).json({ error: 'Enter an approved total between $1 and $1,000,000 and a deposit from 1% to 100%.' });
    }
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    const appUrl = (process.env.NORTHLINE_PUBLIC_URL ?? process.env.APP_URL ?? '').trim().replace(/\/$/, '');
    if (!secretKey || !appUrl || !/^https:\/\//i.test(appUrl)) return res.status(503).json({ error: 'Stripe is not configured. Set STRIPE_SECRET_KEY and NORTHLINE_PUBLIC_URL (HTTPS).' });
    if (opsStore.getSnapshot().payments?.some((item) => item.crmLeadId === id && item.status === 'Checkout Open')) return res.status(409).json({ error: 'An open payment checkout already exists for this lead.' });
    const depositCents = Math.max(100, Math.round(approvedTotalCents * depositPercent / 100));
    const params = new URLSearchParams({
      mode: 'payment', customer_email: lead.contactEmail, success_url: `${appUrl}/quote?payment=success`, cancel_url: `${appUrl}/quote?payment=cancelled`,
      'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(depositCents),
      'line_items[0][price_data][product_data][name]': `Freight deposit — ${lead.lane}`,
      'line_items[0][quantity]': '1', 'metadata[crmLeadId]': id, 'metadata[appointmentId]': appointment.id,
      'metadata[approvedTotalCents]': String(approvedTotalCents), 'metadata[depositCents]': String(depositCents),
    });
    try {
      const response = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Idempotency-Key': `northline-checkout-${id}-${randomUUID()}` }, body: params });
      const session = await response.json() as { id?: string; url?: string; error?: { message?: string } };
      if (!response.ok || !session.id || !session.url) return res.status(502).json({ error: session.error?.message || 'Stripe could not create checkout.' });
      opsStore.addPaymentCheckout({ id: randomUUID(), crmLeadId: id, appointmentId: appointment.id, approvedTotalCents, depositCents, currency: 'usd', stripeSessionId: session.id, checkoutUrl: session.url, status: 'Checkout Open', createdAt: new Date().toISOString() });
      res.status(201).json({ checkoutUrl: session.url, snapshot: opsStore.getSnapshot() });
    } catch { res.status(502).json({ error: 'Could not reach Stripe. No payment link was created.' }); }
  });

  app.patch('/api/crm/:id', requireStaff, (req, res) => {
    const id = String(req.params.id).slice(0, 32);
    const b = (req.body ?? {}) as { stage?: CrmStage; notes?: string; unitAssigned?: string };
    if (b.stage && !opsStore.canTransitionCrmStage(id, b.stage)) {
      return res.status(409).json({ error: 'That CRM stage change does not meet the required payment, prior-stage, or confirmed-unit checks.' });
    }
    const updated = opsStore.updateCrmStageOrNotes(id, {
      stage: b.stage,
      notes: typeof b.notes === 'string' ? b.notes.slice(0, 400) : undefined,
      unitAssigned: typeof b.unitAssigned === 'string' ? b.unitAssigned.slice(0, 80) : undefined,
    });
    if (!updated) {
      return res.status(404).json({ error: 'CRM record not found.' });
    }
    res.json({ updated, snapshot: opsStore.getSnapshot() });
  });

  // Appointments: Book / Reschedule / Send Reminder
  app.post('/api/appointments', requireStaff, async (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const date = String(b.date ?? new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    if (!isValidNonPastDate(date)) return res.status(400).json({ error: 'Choose a valid pickup date.' });
    const pickupLocation = String(b.pickupLocation ?? 'Dallas, TX').slice(0, 100);
    const requestedHubId = typeof b.hubId === 'string' && ROUTE_HUBS.some((hub) => hub.id === b.hubId)
      ? b.hubId
      : opsStore.calculateQuote({ pickupLocation, destinationLocation: 'Chicago, IL' }).matchedHubId;
    const openSlots = opsStore.getAvailableSlots(requestedHubId, date);
    if (openSlots.length === 0 || (typeof b.timeSlot === 'string' && !openSlots.includes(b.timeSlot))) {
      return res.status(409).json({ error: 'That dock slot is unavailable. Refresh availability and choose another window.', availableSlots: openSlots });
    }
    const result = opsStore.bookOrRescheduleAppointment({
      hubId: requestedHubId,
      customerName: String(b.customerName ?? 'Shipper').slice(0, 100),
      customerEmail: String(b.customerEmail ?? 'shipper@client.example').slice(0, 120),
      companyName: typeof b.companyName === 'string' ? b.companyName.slice(0, 120) : undefined,
      pickupLocation,
      destinationLocation: String(b.destinationLocation ?? 'Los Angeles, CA').slice(0, 100),
      cargoType: String(b.cargoType ?? 'Palletized Freight').slice(0, 140),
      serviceType: String(b.serviceType ?? 'Full Truckload (FTL)').slice(0, 80),
      date: date.slice(0, 20),
      timeSlot: typeof b.timeSlot === 'string' ? b.timeSlot.slice(0, 24) : undefined,
      createdBy: b.createdBy === 'AI Assistant' ? 'AI Assistant' : 'Staff Dispatch',
    });

    const email = opsStore.logEmail({
      toEmail: result.booking.customerEmail,
      toName: result.booking.customerName,
      subject: `Booking Confirmed (${result.booking.id}): ${result.booking.date} at ${result.booking.timeSlot}`,
      body: `Hello ${result.booking.customerName}, your pickup appointment (${result.booking.id}) at ${result.booking.hubName} on ${result.booking.date} at ${result.booking.timeSlot} for ${result.booking.pickupLocation} → ${result.booking.destinationLocation} is confirmed.`,
      category: 'Booking Confirmation',
      relatedAppointmentId: result.booking.id,
    });
    if (isEmailDeliveryConfigured()) triggerEmailDelivery(email.id);

    opsStore.addNotification({
      targetTeam: 'Dallas Dispatch',
      severity: 'Info',
      title: `Appointment ${result.booking.id} Confirmed`,
      summary: `${result.booking.companyName} scheduled for ${result.booking.date} (${result.booking.timeSlot}) at ${result.booking.hubName}.`,
      relatedId: result.booking.id,
    });

    res.json({ ...result, emailStatus: 'Queued', snapshot: opsStore.getSnapshot() });
  });

  app.patch('/api/appointments/:id', requireStaff, async (req, res) => {
    const id = String(req.params.id).slice(0, 32);
    const b = (req.body ?? {}) as { action?: string; date?: string; timeSlot?: string };

    if (b.action === 'remind') {
      const reminded = opsStore.sendAppointmentReminder(id);
      if (!reminded) return res.status(404).json({ error: 'Appointment not found.' });
      if (reminded.booking.relatedCrmId) {
        queueTransactionalSms({
          crmLeadId: reminded.booking.relatedCrmId,
          category: 'Dock Reservation',
          body: `Northline Logistics reminder: pickup window ${id} is scheduled for ${reminded.booking.date} at ${reminded.booking.timeSlot} in ${reminded.booking.hubName}.`,
        });
      }
      let emailStatus: 'Sent' | 'Queued' = 'Queued';
      if (isEmailDeliveryConfigured()) {
        const delivery = await sendQueuedEmail(reminded.email.id);
        if (delivery.delivered) {
          opsStore.markAppointmentReminderSent(id);
          emailStatus = 'Sent';
        }
      }
      return res.json({ ...reminded, emailStatus, snapshot: opsStore.getSnapshot() });
    }

    const existing = opsStore.getSnapshot().appointments.find((appointment) => appointment.id === id);
    if (!existing) return res.status(404).json({ error: 'Appointment not found.' });
    const rescheduleDate = String(b.date ?? '');
    if (!isValidNonPastDate(rescheduleDate)) return res.status(400).json({ error: 'Choose a valid pickup date.' });
    const openSlots = opsStore.getAvailableSlots(existing.hubId, rescheduleDate, id);
    if (openSlots.length === 0 || (typeof b.timeSlot === 'string' && !openSlots.includes(b.timeSlot))) {
      return res.status(409).json({ error: 'That dock slot is unavailable. Refresh availability and choose another window.', availableSlots: openSlots });
    }

    const result = opsStore.bookOrRescheduleAppointment({
      appointmentId: id,
      customerName: '',
      customerEmail: '',
      pickupLocation: '',
      destinationLocation: '',
      cargoType: '',
      serviceType: '',
      date: String(b.date ?? ''),
      timeSlot: typeof b.timeSlot === 'string' ? b.timeSlot : undefined,
    });
    res.json({ ...result, snapshot: opsStore.getSnapshot() });
  });

  // Manual Email Follow-Up Log
  app.get('/api/sms/status', requireStaff, (_req, res) => {
    res.json({ provider: 'Twilio', configured: isSmsDeliveryConfigured() });
  });

  app.post('/api/sms/:id/send', requireStaff, async (req, res) => {
    const result = await sendQueuedSms(String(req.params.id).slice(0, 80));
    if (!result.message) return res.status(404).json({ error: result.error });
    if (!result.delivered) return res.status(409).json({ error: result.error, snapshot: opsStore.getSnapshot() });
    res.json({ message: result.message, snapshot: opsStore.getSnapshot() });
  });

  app.post('/api/sms/:id/retry', requireStaff, (req, res) => {
    const source = opsStore.getSms(String(req.params.id).slice(0, 80));
    if (!source || !['Failed', 'Blocked'].includes(source.status)) return res.status(409).json({ error: 'Only failed or blocked messages can be retried.' });
    const currentLead = opsStore.getSnapshot().crmRecords.find((record) => record.id === source.crmLeadId);
    if ((currentLead?.contactPhone ?? '').replace(/\D/g, '') !== source.toNumber.replace(/\D/g, '')) return res.status(409).json({ error: 'The destination number changed. Create a new opt-in-backed message for the current number instead.' });
    const body = source.body.replace(/\sReply STOP to opt out\.$/, '');
    const message = queueTransactionalSms({ crmLeadId: source.crmLeadId, category: source.category, body });
    if (!message) return res.status(409).json({ error: 'The customer has not opted in for this phone number, or the number has changed.' });
    res.status(201).json({ message, snapshot: opsStore.getSnapshot() });
  });

  // Manual Email Follow-Up Log
  app.post('/api/emails', requireStaff, (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const entry = opsStore.logEmail({
      toEmail: String(b.toEmail ?? 'shipper@client.example').slice(0, 120),
      toName: String(b.toName ?? 'Customer').slice(0, 100),
      subject: String(b.subject ?? 'Northline Dispatch Follow-Up').slice(0, 160),
      body: String(b.body ?? '').slice(0, 1500),
      category:
        b.category === 'Quote Acknowledgement' ||
        b.category === 'Account Application' ||
        b.category === 'Booking Confirmation' ||
        b.category === 'Abandoned Recovery' ||
        b.category === 'Appointment Reminder' ||
        b.category === 'Dispatch Update'
          ? b.category
          : 'Quote Follow-Up',
      relatedCrmId: typeof b.relatedCrmId === 'string' ? b.relatedCrmId.slice(0, 32) : undefined,
    });
    res.json({ email: entry, snapshot: opsStore.getSnapshot() });
  });

  app.get('/api/emails/status', requireStaff, (_req, res) => {
    res.json({ provider: 'Resend', configured: isEmailDeliveryConfigured() });
  });

  app.post('/api/emails/:id/send', requireStaff, async (req, res) => {
    const id = String(req.params.id).slice(0, 64);
    const result = await sendQueuedEmail(id);
    if (!result.email) return res.status(404).json({ error: result.error });
    if (!result.delivered) {
      return res.status(isEmailDeliveryConfigured() ? 502 : 503).json({ error: result.error, snapshot: opsStore.getSnapshot() });
    }
    res.json({ email: result.email, snapshot: opsStore.getSnapshot() });
  });

  // Team Notifications
  app.patch('/api/notifications/:id/read', requireStaff, (req, res) => {
    opsStore.markNotificationRead(String(req.params.id));
    res.json({ snapshot: opsStore.getSnapshot() });
  });

  app.post('/api/notifications/read-all', requireStaff, (_req, res) => {
    opsStore.markAllNotificationsRead();
    res.json({ snapshot: opsStore.getSnapshot() });
  });

  // Visitor Telemetry
  app.post('/api/analytics/track', (req, res) => {
    const now = Date.now();
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = analyticsAttempts.get(clientKey);
    if (analyticsAttempts.size > 5000) {
      for (const [key, entry] of analyticsAttempts) if (entry.resetAt <= now) analyticsAttempts.delete(key);
      if (analyticsAttempts.size > 5000) {
        const oldestKey = analyticsAttempts.keys().next().value;
        if (oldestKey) analyticsAttempts.delete(oldestKey);
      }
    }
    if (rate && rate.resetAt > now && rate.count >= 50) return res.sendStatus(429);
    if (!rate || rate.resetAt <= now) analyticsAttempts.set(clientKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
    else rate.count += 1;
    const b = (req.body ?? {}) as Record<string, unknown>;
    const allowedActions = new Set([
      'Walkthrough View', 'Opened Dedicated Page', 'Quote Started', 'Quote Submitted',
      'Dock Slot Reserved', 'Commercial Account Requested', 'Shipment Document Analyzed',
    ]);
    const action = typeof b.action === 'string' && allowedActions.has(b.action) ? b.action : null;
    if (!action) return res.status(400).json({ error: 'Unsupported analytics event.' });
    const allowedTags = new Set([
      'Long-Haul FTL', 'Cold Chain', 'LTL Consolidation', 'Interstate Corridors',
      'Equipment Specs', 'Freight Modes', 'Rate Quote Intent', 'Shipment Tracking',
      'CRM Operations', 'AI Automation', 'Driver Careers', 'General Overview',
      'Freight Quote', 'Dock Scheduling', 'Commercial Account', 'Shipment Documents',
    ]);
    const pageId = typeof b.pageId === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(b.pageId) ? b.pageId : 'home';
    const interestTag = typeof b.interestTag === 'string' && allowedTags.has(b.interestTag) ? b.interestTag : 'General Overview';
    const ev = opsStore.trackVisitorEvent({
      pageId,
      action,
      topic: pageId,
      interestTag,
    });
    res.json({ event: ev, ...(hasStaffSession(req) ? { snapshot: opsStore.getSnapshot() } : {}) });
  });

  // Guardrail Policy & Website Content Administration
  app.patch('/api/policy', requireStaff, (req, res) => {
    const policy = opsStore.updatePolicy((req.body ?? {}) as Record<string, unknown>);
    res.json({ policy, snapshot: opsStore.getSnapshot() });
  });

  app.patch('/api/site-content', requireStaff, (req, res) => {
    const siteContent = opsStore.updateSiteContent((req.body ?? {}) as Record<string, unknown>);
    res.json({ siteContent, snapshot: opsStore.getSnapshot() });
  });

  // Vite dev middleware OR production static files
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  await opsStore.initialize();
  const recoverySweepTimer = setInterval(() => {
    if (!process.env.GEMINI_API_KEY || !opsStore.getSnapshot().policy.autoRecoverQuotes) return;
    void runEnquiryRecoverySweep().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : 'Unknown recovery sweep failure.';
      console.error(`Northline scheduled recovery sweep failed: ${message}`);
    });
  }, 60 * 1000);
  recoverySweepTimer.unref();
  app.listen(PORT, '0.0.0.0', () => {
    const persistence = opsStore.getPersistenceStatus();
    console.log(`Northline Logistics full-stack server running on http://0.0.0.0:${PORT}`);
    console.log(`Northline operations persistence: ${persistence.mode}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
