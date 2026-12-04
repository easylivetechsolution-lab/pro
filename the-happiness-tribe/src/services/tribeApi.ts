import { isSupabaseConfigured, supabase } from '../lib/supabase.ts';
import { INITIAL_TRIBE_DATA } from '../data/seedData.ts';
import type {
  Article,
  EventRegistration,
  GuestApplication,
  GuestSlotTier,
  IngestionResult,
  KindnessActivity,
  KindnessCategory,
  OpportunityCategory,
  OpportunityItem,
  ResourceItem,
  SessionQuestion,
  TribeBundle,
} from '../types/tribe.ts';

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('json')) {
    throw new Error(`Unexpected response from ${url} (${contentType || 'unknown content type'})`);
  }

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status})`);
  }
  return payload as T;
}

function isTribeBundle(value: unknown): value is TribeBundle {
  if (!value || typeof value !== 'object') return false;
  const bundle = value as Partial<TribeBundle>;
  const arrays: Array<keyof TribeBundle> = [
    'team_members',
    'episodes',
    'sunday_sessions',
    'articles',
    'resources',
    'events',
    'opportunities',
    'kindness_activities',
    'newsletters',
    'session_questions',
  ];
  return arrays.every((key) => Array.isArray(bundle[key])) &&
    Boolean(bundle.stats &&
      typeof bundle.stats.memberCount === 'number' &&
      typeof bundle.stats.deiPledgeCount === 'number' &&
      typeof bundle.stats.kindnessCount === 'number' &&
      typeof bundle.stats.newsletterSubscribers === 'number');
}

const isDatabaseId = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export async function fetchTribeBundle(): Promise<TribeBundle> {
  if (isSupabaseConfigured && supabase) {
    try {
      const [
        teamRes,
        episodesRes,
        sessionsRes,
        articlesRes,
        resourcesRes,
        eventsRes,
        opportunitiesRes,
        kindnessRes,
        newslettersRes,
        questionsRes,
      ] = await Promise.all([
        supabase.from('team_members').select('*').order('sort_order', { ascending: true }),
        supabase.from('episodes').select('*').order('published_at', { ascending: false }),
        supabase.from('sunday_sessions').select('*').order('session_date', { ascending: false }),
        supabase.from('articles').select('*').order('published_at', { ascending: false }),
        supabase.from('resources').select('*').order('featured', { ascending: false }),
        supabase.from('events').select('*').order('session_date', { ascending: true }),
        supabase.from('opportunities').select('*').eq('is_verified', true).order('created_at', { ascending: false }),
        supabase.from('kindness_activities').select('*').order('created_at', { ascending: false }).limit(24),
        supabase.from('newsletters').select('*').order('issue_number', { ascending: false }),
        supabase.from('session_questions').select('*').order('upvotes', { ascending: false }),
      ]);

      const hasRows =
        (teamRes.data?.length ?? 0) > 0 ||
        (episodesRes.data?.length ?? 0) > 0 ||
        (eventsRes.data?.length ?? 0) > 0;

      if (hasRows) {
        return {
          team_members: teamRes.data?.length ? teamRes.data : INITIAL_TRIBE_DATA.team_members,
          episodes: episodesRes.data?.length
            ? (episodesRes.data as unknown as TribeBundle['episodes'])
            : INITIAL_TRIBE_DATA.episodes,
          sunday_sessions: sessionsRes.data?.length
            ? (sessionsRes.data as unknown as TribeBundle['sunday_sessions'])
            : INITIAL_TRIBE_DATA.sunday_sessions,
          articles: articlesRes.data?.length ? articlesRes.data : INITIAL_TRIBE_DATA.articles,
          resources: resourcesRes.data?.length
            ? (resourcesRes.data as unknown as TribeBundle['resources'])
            : INITIAL_TRIBE_DATA.resources,
          events: eventsRes.data?.length
            ? (eventsRes.data as unknown as TribeBundle['events'])
            : INITIAL_TRIBE_DATA.events,
          opportunities: opportunitiesRes.data?.length
            ? (opportunitiesRes.data as unknown as TribeBundle['opportunities'])
            : INITIAL_TRIBE_DATA.opportunities,
          kindness_activities: kindnessRes.data?.length
            ? (kindnessRes.data as unknown as TribeBundle['kindness_activities'])
            : INITIAL_TRIBE_DATA.kindness_activities,
          newsletters: newslettersRes.data?.length
            ? (newslettersRes.data as unknown as TribeBundle['newsletters'])
            : INITIAL_TRIBE_DATA.newsletters,
          session_questions: questionsRes.data?.length
            ? (questionsRes.data as unknown as TribeBundle['session_questions'])
            : INITIAL_TRIBE_DATA.session_questions,
          stats: INITIAL_TRIBE_DATA.stats,
        };
      }
    } catch (error) {
      console.warn('Supabase query fallback to API server:', error);
    }
  }

  try {
    const payload = await apiRequest<unknown>('/api/tribe/bundle');
    if (isTribeBundle(payload)) return payload;

    if (payload && typeof payload === 'object') {
      const wrapped = (payload as { data?: unknown; bundle?: unknown }).data ??
        (payload as { bundle?: unknown }).bundle;
      if (isTribeBundle(wrapped)) return wrapped;
    }

    console.warn('Happiness Tribe API returned an invalid content bundle; using bundled starter content.');
  } catch (error) {
    console.warn('Happiness Tribe API unavailable; using bundled starter content.', error);
  }
  return INITIAL_TRIBE_DATA;
}

export async function registerEventRsvp(input: {
  event_id: string;
  attendee_name: string;
  attendee_email: string;
  subscribe_newsletter: boolean;
  notes?: string;
}): Promise<{ registration: EventRegistration; rsvp_count: number }> {
  if (isSupabaseConfigured && supabase && isDatabaseId(input.event_id)) {
    const { data, error } = await supabase.rpc('register_event_rsvp', {
      p_event_id: input.event_id,
      p_name: input.attendee_name,
      p_email: input.attendee_email,
      p_subscribe: input.subscribe_newsletter,
      p_notes: input.notes ?? '',
    });
    if (error) throw new Error(error.message);
    if (data) {
      const { data: ev } = await supabase
        .from('events')
        .select('rsvp_count')
        .eq('id', input.event_id)
        .single();
      return { registration: data as EventRegistration, rsvp_count: ev?.rsvp_count ?? 1 };
    }
  }

  return apiRequest<{ registration: EventRegistration; rsvp_count: number }>('/api/tribe/rsvp', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function submitGuestApplication(input: {
  event_id: string;
  applicant_name: string;
  applicant_email: string;
  topic_title: string;
  topic_proposal: string;
  speaker_bio: string;
  slot_tier: GuestSlotTier;
}): Promise<{ application: GuestApplication }> {
  const feeMap: Record<GuestSlotTier, number> = {
    community_free: 0,
    featured_workshop: 75,
    sponsored_spotlight: 180,
  };
  const fee_usd = feeMap[input.slot_tier];

  if (isSupabaseConfigured && supabase && isDatabaseId(input.event_id)) {
    const { data, error } = await supabase
      .from('guest_applications')
      .insert({
        ...input,
        fee_usd,
        payment_status: fee_usd > 0 ? 'pending' : 'not_required',
        calendar_synced: false,
        status: 'pending',
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      return { application: data as GuestApplication };
    }
  }

  return apiRequest<{ application: GuestApplication }>('/api/tribe/guest-applications', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function logKindnessActivity(input: {
  member_name: string;
  city: string;
  category: KindnessCategory;
  act_title: string;
  reflection: string;
}): Promise<{ activity: KindnessActivity; kindnessCount: number }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('kindness_activities')
      .insert({ ...input, cheers_count: 1 })
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      return { activity: data as KindnessActivity, kindnessCount: INITIAL_TRIBE_DATA.stats.kindnessCount + 1 };
    }
  }

  return apiRequest<{ activity: KindnessActivity; kindnessCount: number }>('/api/tribe/kindness', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function cheerKindness(id: string): Promise<{ cheers_count: number }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cheer_kindness_activity', {
      p_activity_id: id,
    });
    if (!error && typeof data === 'number') {
      return { cheers_count: data };
    }
  }

  return apiRequest<{ cheers_count: number }>(`/api/tribe/kindness/${encodeURIComponent(id)}/cheer`, {
    method: 'POST',
  });
}

export async function submitSessionQuestion(input: {
  event_id: string;
  asker_name: string;
  question: string;
}): Promise<{ question: SessionQuestion }> {
  if (isSupabaseConfigured && supabase && isDatabaseId(input.event_id)) {
    const { data, error } = await supabase
      .from('session_questions')
      .insert({ ...input, upvotes: 1, is_answered: false })
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      return { question: data as SessionQuestion };
    }
  }

  return apiRequest<{ question: SessionQuestion }>('/api/tribe/questions', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function upvoteSessionQuestion(id: string): Promise<{ upvotes: number }> {
  if (isSupabaseConfigured && supabase && isDatabaseId(id)) {
    const { data, error } = await supabase.rpc('upvote_session_question', {
      p_question_id: id,
    });
    if (!error && typeof data === 'number') {
      return { upvotes: data };
    }
  }

  return apiRequest<{ upvotes: number }>(`/api/tribe/questions/${encodeURIComponent(id)}/upvote`, {
    method: 'POST',
  });
}

export async function submitOpportunity(input: {
  title: string;
  organization: string;
  category: OpportunityCategory;
  location: string;
  compensation_or_award: string;
  deadline: string;
  description: string;
  apply_url: string;
  submitted_by_email: string;
}): Promise<{ opportunity: OpportunityItem }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('opportunities')
      .insert({ ...input, is_verified: false })
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      return { opportunity: data as OpportunityItem };
    }
  }

  return apiRequest<{ opportunity: OpportunityItem }>('/api/tribe/opportunities', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function subscribeNewsletter(input: {
  full_name: string;
  email: string;
  city?: string;
}): Promise<{ subscriberCount: number; message: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('subscribe_tribe_newsletter', {
      p_name: input.full_name,
      p_email: input.email.trim().toLowerCase(),
      p_city: input.city || 'Global Tribe',
    });
    if (error) throw new Error(error.message);
    if (typeof data === 'number') {
      return {
        subscriberCount: data,
        message: 'Welcome to the weekly Happiness Tribe letter.',
      };
    }
  }

  return apiRequest<{ subscriberCount: number; message: string }>('/api/tribe/newsletter', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function signDeiPledge(input: {
  full_name: string;
  email: string;
  city: string;
}): Promise<{ deiPledgeCount: number; message: string }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('sign_tribe_dei_pledge', {
      p_name: input.full_name,
      p_email: input.email.trim().toLowerCase(),
      p_city: input.city || 'Global Tribe',
    });
    if (error) throw new Error(error.message);
    if (typeof data === 'number') {
      return {
        deiPledgeCount: data,
        message: 'Thank you for standing with The Happiness Tribe DEI commitment.',
      };
    }
  }

  return apiRequest<{ deiPledgeCount: number; message: string }>('/api/tribe/dei-pledge', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function ingestYoutubePipeline(input: {
  youtubeUrl: string;
  title: string;
  hostName: string;
  guestName: string;
  transcriptSnippet: string;
}): Promise<IngestionResult> {
  return apiRequest<IngestionResult>('/api/ai/ingest-youtube', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function publishCmsArticle(input: {
  title: string;
  excerpt: string;
  body: string;
  category: string;
  author_name: string;
}): Promise<{ article: Article }> {
  return apiRequest<{ article: Article }>('/api/tribe/articles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function publishCmsResource(input: {
  title: string;
  description: string;
  category: ResourceItem['category'];
  format: ResourceItem['format'];
  read_or_duration: string;
  preview_steps: string[];
}): Promise<{ resource: ResourceItem }> {
  return apiRequest<{ resource: ResourceItem }>('/api/tribe/resources', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
