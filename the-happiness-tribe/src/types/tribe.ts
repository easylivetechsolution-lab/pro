export interface ChapterMarker {
  time: string;
  seconds: number;
  title: string;
}

export interface PodcastEpisode {
  id: string;
  episode_number: number;
  season_number: number;
  title: string;
  slug: string;
  summary: string;
  audio_url: string;
  youtube_url: string;
  duration_seconds: number;
  host_name: string;
  guest_name: string;
  topics: string[];
  chapters: ChapterMarker[];
  transcript: string;
  ai_show_notes: string;
  published_at: string;
}

export interface SundaySession {
  id: string;
  title: string;
  summary: string;
  video_url: string;
  youtube_id: string;
  thumbnail_url: string;
  host_name: string;
  guest_name: string;
  duration_label: string;
  takeaways: string[];
  chapters: ChapterMarker[];
  session_date: string;
  is_featured: boolean;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  author_name: string;
  read_minutes: number;
  cover_image_url: string;
  published_at: string;
}

export type ResourceCategory =
  | 'Mental Health'
  | 'Nutrition'
  | 'Workshops'
  | 'Toolkits'
  | 'Infographics'
  | 'DEI & Belonging';

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  format: 'Toolkit PDF' | 'Infographic' | 'Workshop Guide' | 'Audio Meditation';
  read_or_duration: string;
  download_url: string;
  preview_steps: string[];
  thumbnail_url: string;
  featured: boolean;
}

export interface TribeEvent {
  id: string;
  title: string;
  description: string;
  event_type: 'Sunday Session' | 'Workshop' | 'Community Circle' | 'Podcast Live';
  session_date: string;
  start_time: string;
  timezone: string;
  location_or_link: string;
  host_name: string;
  capacity: number;
  rsvp_count: number;
  accepts_guest_speakers: boolean;
  guest_slot_fee_usd: number;
  image_url: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  attendee_name: string;
  attendee_email: string;
  subscribe_newsletter: boolean;
  notes?: string;
  status: 'confirmed' | 'waitlisted' | 'cancelled';
  created_at: string;
}

export type GuestSlotTier = 'community_free' | 'featured_workshop' | 'sponsored_spotlight';

export interface GuestApplication {
  id: string;
  event_id: string | null;
  applicant_name: string;
  applicant_email: string;
  topic_title: string;
  topic_proposal: string;
  speaker_bio: string;
  slot_tier: GuestSlotTier;
  fee_usd: number;
  payment_status: 'not_required' | 'paid' | 'pending';
  calendar_synced: boolean;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
}

export type OpportunityCategory = 'Grants' | 'Jobs' | 'Volunteer' | 'Fellowships';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  location: string;
  compensation_or_award: string;
  deadline: string;
  description: string;
  apply_url: string;
  submitted_by_email?: string;
  is_verified: boolean;
  created_at: string;
}

export type KindnessCategory =
  | 'Community Care'
  | 'Mental Health Check-In'
  | 'Mentorship'
  | 'Mutual Aid'
  | 'Gratitude Note';

export interface KindnessActivity {
  id: string;
  member_name: string;
  city: string;
  category: KindnessCategory;
  act_title: string;
  reflection: string;
  cheers_count: number;
  created_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  contribution: string;
  bio: string;
  avatar_url: string;
  specialties: string[];
  sort_order: number;
}

export interface NewsletterIssue {
  id: string;
  issue_number: number;
  subject: string;
  preview_text: string;
  content_markdown: string;
  highlights: string[];
  sent_at: string;
  subscriber_count: number;
}

export interface SessionQuestion {
  id: string;
  event_id: string;
  asker_name: string;
  question: string;
  upvotes: number;
  is_answered: boolean;
  host_reply?: string;
  created_at: string;
}

export interface TribeProfile {
  id: string;
  full_name: string;
  email: string;
  city: string;
  role: 'member' | 'collaborator' | 'moderator' | 'admin';
  dei_pledge_signed: boolean;
  newsletter_subscribed: boolean;
  created_at: string;
}

export interface TribeBundle {
  team_members: TeamMember[];
  episodes: PodcastEpisode[];
  sunday_sessions: SundaySession[];
  articles: Article[];
  resources: ResourceItem[];
  events: TribeEvent[];
  opportunities: OpportunityItem[];
  kindness_activities: KindnessActivity[];
  newsletters: NewsletterIssue[];
  session_questions: SessionQuestion[];
  stats: {
    memberCount: number;
    deiPledgeCount: number;
    kindnessCount: number;
    newsletterSubscribers: number;
  };
}

export interface IngestionResult {
  episode: PodcastEpisode;
  sundaySession: SundaySession;
  socialSyndication: {
    youtubeDescription: string;
    linkedinPost: string;
    instagramCaption: string;
    newsletterBlurb: string;
  };
}
