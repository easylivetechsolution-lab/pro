import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { opsStore } from './server/opsStore.ts';
import {
  runEnquiryRecoverySweep,
  runExecutiveBiReport,
  runNorthlineAiChat,
} from './server/geminiAgent.ts';
import type { CrmStage } from './src/data/freightData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Operational state snapshot
  app.get('/api/ops/state', (_req, res) => {
    res.json(opsStore.getSnapshot());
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
      });

      res.json({
        ...result,
        snapshot: opsStore.getSnapshot(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to process AI concierge turn.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Executive BI Report Generator
  app.post('/api/ai/bi-report', async (_req, res) => {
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
  app.post('/api/ai/recover-enquiries', async (_req, res) => {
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
  app.post('/api/crm', (req, res) => {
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
      crmId: typeof b.id === 'string' ? b.id.slice(0, 24) : undefined,
      accountName: String(b.accountName ?? 'Direct Web Shipper').slice(0, 120),
      contactPerson: String(b.contactPerson ?? 'Web Shipper').slice(0, 100),
      contactEmail: String(b.contactEmail ?? 'dispatch@client.example').slice(0, 120),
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
  app.patch('/api/crm/:id', (req, res) => {
    const id = String(req.params.id).slice(0, 32);
    const b = (req.body ?? {}) as { stage?: CrmStage; notes?: string; unitAssigned?: string };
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
  app.post('/api/appointments', (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const date = String(b.date ?? new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    const result = opsStore.bookOrRescheduleAppointment({
      hubId: typeof b.hubId === 'string' ? b.hubId : undefined,
      customerName: String(b.customerName ?? 'Shipper').slice(0, 100),
      customerEmail: String(b.customerEmail ?? 'shipper@client.example').slice(0, 120),
      companyName: typeof b.companyName === 'string' ? b.companyName.slice(0, 120) : undefined,
      pickupLocation: String(b.pickupLocation ?? 'Dallas, TX').slice(0, 100),
      destinationLocation: String(b.destinationLocation ?? 'Los Angeles, CA').slice(0, 100),
      cargoType: String(b.cargoType ?? 'Palletized Freight').slice(0, 140),
      serviceType: String(b.serviceType ?? 'Full Truckload (FTL)').slice(0, 80),
      date: date.slice(0, 20),
      timeSlot: typeof b.timeSlot === 'string' ? b.timeSlot.slice(0, 24) : undefined,
      createdBy: b.createdBy === 'AI Assistant' ? 'AI Assistant' : 'Staff Dispatch',
    });

    opsStore.logEmail({
      toEmail: result.booking.customerEmail,
      toName: result.booking.customerName,
      subject: `Booking Confirmed (${result.booking.id}): ${result.booking.date} at ${result.booking.timeSlot}`,
      body: `Hello ${result.booking.customerName}, your pickup appointment (${result.booking.id}) at ${result.booking.hubName} on ${result.booking.date} at ${result.booking.timeSlot} for ${result.booking.pickupLocation} → ${result.booking.destinationLocation} is confirmed.`,
      category: 'Booking Confirmation',
    });

    opsStore.addNotification({
      targetTeam: 'Dallas Dispatch',
      severity: 'Info',
      title: `Appointment ${result.booking.id} Confirmed`,
      summary: `${result.booking.companyName} scheduled for ${result.booking.date} (${result.booking.timeSlot}) at ${result.booking.hubName}.`,
      relatedId: result.booking.id,
    });

    res.json({ ...result, snapshot: opsStore.getSnapshot() });
  });

  app.patch('/api/appointments/:id', (req, res) => {
    const id = String(req.params.id).slice(0, 32);
    const b = (req.body ?? {}) as { action?: string; date?: string; timeSlot?: string };

    if (b.action === 'remind') {
      const reminded = opsStore.sendAppointmentReminder(id);
      if (!reminded) return res.status(404).json({ error: 'Appointment not found.' });
      return res.json({ ...reminded, snapshot: opsStore.getSnapshot() });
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
  app.post('/api/emails', (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const entry = opsStore.logEmail({
      toEmail: String(b.toEmail ?? 'shipper@client.example').slice(0, 120),
      toName: String(b.toName ?? 'Customer').slice(0, 100),
      subject: String(b.subject ?? 'Northline Dispatch Follow-Up').slice(0, 160),
      body: String(b.body ?? '').slice(0, 1500),
      category:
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

  // Team Notifications
  app.patch('/api/notifications/:id/read', (req, res) => {
    opsStore.markNotificationRead(String(req.params.id));
    res.json({ snapshot: opsStore.getSnapshot() });
  });

  app.post('/api/notifications/read-all', (_req, res) => {
    opsStore.markAllNotificationsRead();
    res.json({ snapshot: opsStore.getSnapshot() });
  });

  // Visitor Telemetry
  app.post('/api/analytics/track', (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const ev = opsStore.trackVisitorEvent({
      pageId: String(b.pageId ?? 'home').slice(0, 40),
      action: String(b.action ?? 'Viewed Section').slice(0, 80),
      topic: String(b.topic ?? 'Northline Logistics').slice(0, 120),
      interestTag: String(b.interestTag ?? 'General Freight').slice(0, 60),
    });
    res.json({ event: ev, snapshot: opsStore.getSnapshot() });
  });

  // Guardrail Policy & Website Content Administration
  app.patch('/api/policy', (req, res) => {
    const policy = opsStore.updatePolicy((req.body ?? {}) as Record<string, unknown>);
    res.json({ policy, snapshot: opsStore.getSnapshot() });
  });

  app.patch('/api/site-content', (req, res) => {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Northline Logistics full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
