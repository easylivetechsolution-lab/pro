import 'dotenv/config';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_TRIBE_DATA } from './src/data/seedData.ts';
import type {
  Article,
  EventRegistration,
  GuestApplication,
  GuestSlotTier,
  KindnessActivity,
  OpportunityItem,
  PodcastEpisode,
  ResourceItem,
  SessionQuestion,
  SundaySession,
  TribeBundle,
} from './src/types/tribe.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// In-memory store seeded with Happiness Tribe editorial & community data
const store: TribeBundle = structuredClone(INITIAL_TRIBE_DATA);
const registrations: EventRegistration[] = [];
const guestApplications: GuestApplication[] = [];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSafeUrl(value: unknown): string {
  const raw = sanitizeText(value, 500);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// Bundle endpoint
app.get('/api/tribe/bundle', (_req: Request, res: Response) => {
  res.json(store);
});

// Event RSVP + optional newsletter funnel capture
app.post('/api/tribe/rsvp', (req: Request, res: Response) => {
  const event_id = sanitizeText(req.body?.event_id, 100);
  const attendee_name = sanitizeText(req.body?.attendee_name, 120);
  const attendee_email = sanitizeText(req.body?.attendee_email, 180).toLowerCase();
  const subscribe_newsletter = Boolean(req.body?.subscribe_newsletter ?? true);
  const notes = sanitizeText(req.body?.notes, 400);

  if (!event_id || !attendee_name || !EMAIL_RE.test(attendee_email)) {
    return res.status(400).json({ error: 'Please provide a valid name, email address, and event.' });
  }

  const event = store.events.find((e) => e.id === event_id);
  if (!event) {
    return res.status(404).json({ error: 'Selected event was not found.' });
  }

  const duplicate = registrations.find(
    (r) => r.event_id === event_id && r.attendee_email === attendee_email
  );
  if (duplicate) {
    return res.status(409).json({ error: 'This email is already registered for that session.' });
  }

  const registration: EventRegistration = {
    id: `reg-${crypto.randomUUID().slice(0, 8)}`,
    event_id,
    attendee_name,
    attendee_email,
    subscribe_newsletter,
    notes,
    status: event.rsvp_count < event.capacity ? 'confirmed' : 'waitlisted',
    created_at: new Date().toISOString(),
  };

  registrations.unshift(registration);
  event.rsvp_count += 1;
  if (subscribe_newsletter) {
    store.stats.newsletterSubscribers += 1;
  }

  return res.status(201).json({ registration, rsvp_count: event.rsvp_count });
});

// Be a Guest speaking application + slot tier checkout + calendar sync
app.post('/api/tribe/guest-applications', (req: Request, res: Response) => {
  const event_id = sanitizeText(req.body?.event_id, 100);
  const applicant_name = sanitizeText(req.body?.applicant_name, 120);
  const applicant_email = sanitizeText(req.body?.applicant_email, 180).toLowerCase();
  const topic_title = sanitizeText(req.body?.topic_title, 180);
  const topic_proposal = sanitizeText(req.body?.topic_proposal, 1500);
  const speaker_bio = sanitizeText(req.body?.speaker_bio, 800);
  const slot_tier = req.body?.slot_tier as GuestSlotTier;

  const validTiers: GuestSlotTier[] = ['community_free', 'featured_workshop', 'sponsored_spotlight'];
  if (
    !applicant_name ||
    !EMAIL_RE.test(applicant_email) ||
    !topic_title ||
    !topic_proposal ||
    !validTiers.includes(slot_tier)
  ) {
    return res.status(400).json({ error: 'Please complete all required speaker proposal fields.' });
  }

  const feeMap: Record<GuestSlotTier, number> = {
    community_free: 0,
    featured_workshop: 75,
    sponsored_spotlight: 180,
  };
  const fee_usd = feeMap[slot_tier];

  const application: GuestApplication = {
    id: `guest-${crypto.randomUUID().slice(0, 8)}`,
    event_id: event_id || null,
    applicant_name,
    applicant_email,
    topic_title,
    topic_proposal,
    speaker_bio,
    slot_tier,
    fee_usd,
    payment_status: fee_usd > 0 ? 'pending' : 'not_required',
    calendar_synced: false,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  guestApplications.unshift(application);

  return res.status(201).json({ application });
});

// Log an Act of Kindness
app.post('/api/tribe/kindness', (req: Request, res: Response) => {
  const member_name = sanitizeText(req.body?.member_name, 80);
  const city = sanitizeText(req.body?.city, 80) || 'Global Tribe';
  const category = sanitizeText(req.body?.category, 60) as KindnessActivity['category'];
  const act_title = sanitizeText(req.body?.act_title, 140);
  const reflection = sanitizeText(req.body?.reflection, 600);

  const validCategories = [
    'Community Care',
    'Mental Health Check-In',
    'Mentorship',
    'Mutual Aid',
    'Gratitude Note',
  ];

  if (!member_name || !act_title || !reflection || !validCategories.includes(category)) {
    return res.status(400).json({ error: 'Please share your name, category, and reflection.' });
  }

  const activity: KindnessActivity = {
    id: `ka-${crypto.randomUUID().slice(0, 8)}`,
    member_name,
    city,
    category,
    act_title,
    reflection,
    cheers_count: 1,
    created_at: new Date().toISOString(),
  };

  store.kindness_activities.unshift(activity);
  store.stats.kindnessCount += 1;

  return res.status(201).json({ activity, kindnessCount: store.stats.kindnessCount });
});

app.post('/api/tribe/kindness/:id/cheer', (req: Request, res: Response) => {
  const item = store.kindness_activities.find((k) => k.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Kindness activity not found.' });
  }
  item.cheers_count += 1;
  return res.json({ cheers_count: item.cheers_count });
});

// Live Session Q&A
app.post('/api/tribe/questions', (req: Request, res: Response) => {
  const event_id = sanitizeText(req.body?.event_id, 100);
  const asker_name = sanitizeText(req.body?.asker_name, 80);
  const question = sanitizeText(req.body?.question, 320);

  if (!event_id || !asker_name || !question) {
    return res.status(400).json({ error: 'Please include your name and question.' });
  }

  const item: SessionQuestion = {
    id: `sq-${crypto.randomUUID().slice(0, 8)}`,
    event_id,
    asker_name,
    question,
    upvotes: 1,
    is_answered: false,
    created_at: new Date().toISOString(),
  };

  store.session_questions.unshift(item);
  return res.status(201).json({ question: item });
});

app.post('/api/tribe/questions/:id/upvote', (req: Request, res: Response) => {
  const item = store.session_questions.find((q) => q.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Question not found.' });
  }
  item.upvotes += 1;
  return res.json({ upvotes: item.upvotes });
});

// Opportunities Board Submission
app.post('/api/tribe/opportunities', (req: Request, res: Response) => {
  const title = sanitizeText(req.body?.title, 150);
  const organization = sanitizeText(req.body?.organization, 120);
  const category = sanitizeText(req.body?.category, 40) as OpportunityItem['category'];
  const location = sanitizeText(req.body?.location, 100) || 'Remote / Global';
  const compensation_or_award = sanitizeText(req.body?.compensation_or_award, 100);
  const deadline = sanitizeText(req.body?.deadline, 30) || '2027-02-28';
  const description = sanitizeText(req.body?.description, 1000);
  const apply_url = sanitizeSafeUrl(req.body?.apply_url) || 'https://www.youtube.com/@thehappinesstribe-tht';
  const submitted_by_email = sanitizeText(req.body?.submitted_by_email, 180).toLowerCase();

  const validCategories = ['Grants', 'Jobs', 'Volunteer', 'Fellowships'];
  if (!title || !organization || !description || !validCategories.includes(category)) {
    return res.status(400).json({ error: 'Please fill in title, organization, category, and description.' });
  }
  if (submitted_by_email && !EMAIL_RE.test(submitted_by_email)) {
    return res.status(400).json({ error: 'Please provide a valid contact email.' });
  }

  const opportunity: OpportunityItem = {
    id: `opp-${crypto.randomUUID().slice(0, 8)}`,
    title,
    organization,
    category,
    location,
    compensation_or_award: compensation_or_award || 'Community Verified',
    deadline,
    description,
    apply_url,
    submitted_by_email,
    is_verified: false,
    created_at: new Date().toISOString(),
  };

  store.opportunities.unshift(opportunity);
  return res.status(201).json({ opportunity });
});

// Newsletter signup
app.post('/api/tribe/newsletter', (req: Request, res: Response) => {
  const full_name = sanitizeText(req.body?.full_name, 100) || 'Tribe Member';
  const email = sanitizeText(req.body?.email, 180).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  store.stats.newsletterSubscribers += 1;
  store.stats.memberCount += 1;
  return res.status(201).json({
    subscriberCount: store.stats.newsletterSubscribers,
    message: `Welcome aboard, ${full_name}! Weekly Happiness Tribe letters will arrive in your inbox.`,
  });
});

// DEI Pledge signature
app.post('/api/tribe/dei-pledge', (req: Request, res: Response) => {
  const full_name = sanitizeText(req.body?.full_name, 100);
  const email = sanitizeText(req.body?.email, 180).toLowerCase();
  if (!full_name || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please provide your name and a valid email address.' });
  }
  store.stats.deiPledgeCount += 1;
  return res.status(201).json({
    deiPledgeCount: store.stats.deiPledgeCount,
    message: 'Your commitment to Diversity, Equity, and Inclusion has been recorded.',
  });
});

// CMS: Publish Article or Resource
app.post('/api/tribe/articles', (req: Request, res: Response) => {
  const title = sanitizeText(req.body?.title, 160);
  const excerpt = sanitizeText(req.body?.excerpt, 320);
  const body = sanitizeText(req.body?.body, 4000);
  const category = sanitizeText(req.body?.category, 60) || 'Well-Being';
  const author_name = sanitizeText(req.body?.author_name, 80) || 'Yodit';

  if (!title || !excerpt || !body) {
    return res.status(400).json({ error: 'Article title, summary, and body are required.' });
  }

  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Date.now().toString(36);

  const article: Article = {
    id: `art-${crypto.randomUUID().slice(0, 8)}`,
    title,
    slug,
    excerpt,
    body,
    category,
    author_name,
    read_minutes: Math.max(2, Math.ceil(body.split(/\s+/).length / 180)),
    cover_image_url: '/src/assets/images/hero_tribe_gathering_1796218117938.jpg',
    published_at: new Date().toISOString(),
  };

  store.articles.unshift(article);
  return res.status(201).json({ article });
});

app.post('/api/tribe/resources', (req: Request, res: Response) => {
  const title = sanitizeText(req.body?.title, 140);
  const description = sanitizeText(req.body?.description, 500);
  const category = sanitizeText(req.body?.category, 60) as ResourceItem['category'];
  const format = sanitizeText(req.body?.format, 60) as ResourceItem['format'];
  const read_or_duration = sanitizeText(req.body?.read_or_duration, 60) || '10 min guide';
  const preview_steps = Array.isArray(req.body?.preview_steps)
    ? req.body.preview_steps.map((s: unknown) => sanitizeText(s, 200)).filter(Boolean).slice(0, 5)
    : [];

  if (!title || !description) {
    return res.status(400).json({ error: 'Resource title and description are required.' });
  }

  const resource: ResourceItem = {
    id: `res-${crypto.randomUUID().slice(0, 8)}`,
    title,
    description,
    category: category || 'Toolkits',
    format: format || 'Toolkit PDF',
    read_or_duration,
    download_url: '#resource-custom',
    preview_steps:
      preview_steps.length > 0
        ? preview_steps
        : ['1. Set aside 10 quiet minutes.', '2. Reflect with compassion.', '3. Share one insight with the tribe.'],
    thumbnail_url: '/src/assets/images/resource_wellness_toolkit_1796218119439.jpg',
    featured: false,
  };

  store.resources.unshift(resource);
  return res.status(201).json({ resource });
});

// AI Ingestion Pipeline: YouTube -> Transcript/Notes -> Chapters -> CMS + Social Syndication
async function runYoutubeIngestionPipeline(input: {
  youtubeUrl: string;
  title: string;
  hostName: string;
  guestName: string;
  transcriptSnippet: string;
}) {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured in Settings > Secrets. Add your key to run automated AI show-note generation.'
    );
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `You are the editorial producer for The Happiness Tribe (a warm, inclusive wellness, mental health, and kindness community founded by Yodit, Miss Kim, and Dr. Rastafar).
Transform this newly published YouTube session into CMS-ready show notes, structured chapters, key takeaways, and cross-platform social syndication drafts.

Title: ${input.title}
Host: ${input.hostName}
Guest: ${input.guestName || 'Community Panel'}
YouTube URL: ${input.youtubeUrl || 'https://www.youtube.com/@thehappinesstribe-tht'}
Transcript / Notes:
${input.transcriptSnippet}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: 'Warm 2-sentence editorial summary.' },
          ai_show_notes: { type: Type.STRING, description: 'Detailed 1-paragraph show notes for the podcast page.' },
          topics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 3 short topic names.',
          },
          takeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 actionable community takeaways.',
          },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                seconds: { type: Type.INTEGER },
                title: { type: Type.STRING },
              },
            },
          },
          youtubeDescription: { type: Type.STRING },
          linkedinPost: { type: Type.STRING },
          instagramCaption: { type: Type.STRING },
          newsletterBlurb: { type: Type.STRING },
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim());
  const nextEpNumber =
    store.episodes.reduce((max, ep) => Math.max(max, ep.episode_number), 104) + 1;
  const slug =
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    nextEpNumber;

  const chapters =
    Array.isArray(parsed.chapters) && parsed.chapters.length > 0
      ? parsed.chapters
      : [
          { time: '00:00', seconds: 0, title: 'Opening Welcome & Intention' },
          { time: '10:00', seconds: 600, title: 'Core Discussion & Insights' },
          { time: '25:00', seconds: 1500, title: 'Community Takeaways' },
        ];

  const episode: PodcastEpisode = {
    id: `ep-${nextEpNumber}`,
    episode_number: nextEpNumber,
    season_number: 3,
    title: input.title,
    slug,
    summary: parsed.summary || input.transcriptSnippet.slice(0, 180),
    audio_url: '',
    youtube_url: sanitizeSafeUrl(input.youtubeUrl) || 'https://www.youtube.com/@thehappinesstribe-tht',
    duration_seconds: 1860,
    host_name: input.hostName || 'Yodit',
    guest_name: input.guestName || 'Tribe Panel',
    topics: Array.isArray(parsed.topics) ? parsed.topics.slice(0, 3) : ['Well-Being', 'Community'],
    chapters,
    transcript: input.transcriptSnippet,
    ai_show_notes: parsed.ai_show_notes || parsed.summary || input.transcriptSnippet,
    published_at: new Date().toISOString(),
  };

  const sundaySession: SundaySession = {
    id: `ss-${crypto.randomUUID().slice(0, 6)}`,
    title: input.title,
    summary: parsed.summary || input.transcriptSnippet.slice(0, 180),
    video_url: sanitizeSafeUrl(input.youtubeUrl) || 'https://www.youtube.com/@thehappinesstribe-tht',
    youtube_id: `yt-${Date.now().toString(36)}`,
    thumbnail_url: '/src/assets/images/sunday_session_studio_1796218119530.jpg',
    host_name: input.hostName || 'Yodit',
    guest_name: input.guestName || 'Tribe Panel',
    duration_label: '31:00',
    takeaways: Array.isArray(parsed.takeaways)
      ? parsed.takeaways.slice(0, 3)
      : ['Stay grounded in daily kindness.', 'Share supportive conversations openly.'],
    chapters,
    session_date: new Date().toISOString().slice(0, 10),
    is_featured: true,
  };

  store.episodes.unshift(episode);
  store.sunday_sessions.unshift(sundaySession);

  return {
    episode,
    sundaySession,
    socialSyndication: {
      youtubeDescription: parsed.youtubeDescription || episode.summary,
      linkedinPost: parsed.linkedinPost || episode.ai_show_notes,
      instagramCaption: parsed.instagramCaption || `${episode.title} — #TheHappinessTribe #SpreadJoy`,
      newsletterBlurb: parsed.newsletterBlurb || episode.summary,
    },
  };
}

app.post('/api/ai/ingest-youtube', async (req: Request, res: Response) => {
  const youtubeUrl = sanitizeText(req.body?.youtubeUrl, 400);
  const title = sanitizeText(req.body?.title, 180);
  const hostName = sanitizeText(req.body?.hostName, 80) || 'Yodit';
  const guestName = sanitizeText(req.body?.guestName, 80) || 'Miss Kim';
  const transcriptSnippet = sanitizeText(req.body?.transcriptSnippet, 6000);

  if (!title || !transcriptSnippet) {
    return res.status(400).json({ error: 'Video title and transcript or session notes are required.' });
  }

  try {
    const result = await runYoutubeIngestionPipeline({
      youtubeUrl,
      title,
      hostName,
      guestName,
      transcriptSnippet,
    });
    return res.status(201).json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to run ingestion pipeline.';
    return res.status(502).json({ error: message });
  }
});

// External Make / n8n Webhook Endpoint
app.post('/api/webhooks/youtube-ingest', async (req: Request, res: Response) => {
  const configuredSecret = process.env.INGEST_WEBHOOK_SECRET?.trim();
  if (configuredSecret) {
    const provided = sanitizeText(req.headers['x-tribe-webhook-secret'], 200);
    const a = Buffer.from(configuredSecret);
    const b = Buffer.from(provided);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Unauthorized webhook signature.' });
    }
  }

  const youtubeUrl = sanitizeText(req.body?.youtubeUrl, 400);
  const title = sanitizeText(req.body?.title, 180);
  const hostName = sanitizeText(req.body?.hostName, 80) || 'Yodit';
  const guestName = sanitizeText(req.body?.guestName, 80) || 'Community Guest';
  const transcriptSnippet = sanitizeText(req.body?.transcript, 6000);

  if (!title || !transcriptSnippet) {
    return res.status(400).json({ error: 'Webhook payload requires title and transcript.' });
  }

  try {
    const result = await runYoutubeIngestionPipeline({
      youtubeUrl,
      title,
      hostName,
      guestName,
      transcriptSnippet,
    });
    return res.status(201).json({ ingested: true, ...result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Webhook ingestion failed.';
    return res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Happiness Tribe server listening on http://localhost:${PORT}`);
  });
}

startServer();
