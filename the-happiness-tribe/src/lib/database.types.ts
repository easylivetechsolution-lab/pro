export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      articles: {
        Row: {
          author_name: string
          body: string
          category: string
          cover_image_url: string
          created_at: string
          excerpt: string
          id: string
          published_at: string
          read_minutes: number
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          category: string
          cover_image_url?: string
          created_at?: string
          excerpt: string
          id?: string
          published_at?: string
          read_minutes?: number
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          body?: string
          category?: string
          cover_image_url?: string
          created_at?: string
          excerpt?: string
          id?: string
          published_at?: string
          read_minutes?: number
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      episodes: {
        Row: {
          ai_show_notes: string
          audio_url: string
          chapters: NonNullable<Json>
          created_at: string
          duration_seconds: number
          episode_number: number
          guest_name: string
          host_name: string
          id: string
          published_at: string
          season_number: number
          slug: string
          summary: string
          title: string
          topics: string[]
          transcript: string
          updated_at: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          ai_show_notes?: string
          audio_url?: string
          chapters?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number
          episode_number: number
          guest_name?: string
          host_name?: string
          id?: string
          published_at?: string
          season_number?: number
          slug: string
          summary: string
          title: string
          topics?: string[]
          transcript?: string
          updated_at?: string
          youtube_url?: string
        }
        Update: {
          ai_show_notes?: string
          audio_url?: string
          chapters?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number
          episode_number?: number
          guest_name?: string
          host_name?: string
          id?: string
          published_at?: string
          season_number?: number
          slug?: string
          summary?: string
          title?: string
          topics?: string[]
          transcript?: string
          updated_at?: string
          youtube_url?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          accepts_guest_speakers: boolean
          capacity: number
          created_at: string
          description: string
          event_type: string
          guest_slot_fee_usd: number
          host_name: string
          id: string
          image_url: string
          location_or_link: string
          rsvp_count: number
          session_date: string
          start_time: string
          timezone: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepts_guest_speakers?: boolean
          capacity?: number
          created_at?: string
          description: string
          event_type: string
          guest_slot_fee_usd?: number
          host_name?: string
          id?: string
          image_url?: string
          location_or_link?: string
          rsvp_count?: number
          session_date: string
          start_time: string
          timezone?: string
          title: string
          updated_at?: string
        }
        Update: {
          accepts_guest_speakers?: boolean
          capacity?: number
          created_at?: string
          description?: string
          event_type?: string
          guest_slot_fee_usd?: number
          host_name?: string
          id?: string
          image_url?: string
          location_or_link?: string
          rsvp_count?: number
          session_date?: string
          start_time?: string
          timezone?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      guest_applications: {
        Row: {
          applicant_email: string
          applicant_name: string
          calendar_synced: boolean
          created_at: string
          event_id: string | null
          fee_usd: number
          id: string
          payment_status: string
          slot_tier: string
          speaker_bio: string
          status: string
          topic_proposal: string
          topic_title: string
        }
        ComputedFields: never
        Insert: {
          applicant_email: string
          applicant_name: string
          calendar_synced?: boolean
          created_at?: string
          event_id?: string | null
          fee_usd?: number
          id?: string
          payment_status?: string
          slot_tier: string
          speaker_bio: string
          status?: string
          topic_proposal: string
          topic_title: string
        }
        Update: {
          applicant_email?: string
          applicant_name?: string
          calendar_synced?: boolean
          created_at?: string
          event_id?: string | null
          fee_usd?: number
          id?: string
          payment_status?: string
          slot_tier?: string
          speaker_bio?: string
          status?: string
          topic_proposal?: string
          topic_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_applications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      kindness_activities: {
        Row: {
          act_title: string
          category: string
          cheers_count: number
          city: string
          created_at: string
          id: string
          member_name: string
          reflection: string
        }
        ComputedFields: never
        Insert: {
          act_title: string
          category: string
          cheers_count?: number
          city?: string
          created_at?: string
          id?: string
          member_name: string
          reflection: string
        }
        Update: {
          act_title?: string
          category?: string
          cheers_count?: number
          city?: string
          created_at?: string
          id?: string
          member_name?: string
          reflection?: string
        }
        Relationships: []
      }
      newsletters: {
        Row: {
          content_markdown: string
          created_at: string
          highlights: NonNullable<Json>
          id: string
          issue_number: number
          preview_text: string
          sent_at: string
          subject: string
          subscriber_count: number
        }
        ComputedFields: never
        Insert: {
          content_markdown: string
          created_at?: string
          highlights?: NonNullable<Json>
          id?: string
          issue_number: number
          preview_text: string
          sent_at?: string
          subject: string
          subscriber_count?: number
        }
        Update: {
          content_markdown?: string
          created_at?: string
          highlights?: NonNullable<Json>
          id?: string
          issue_number?: number
          preview_text?: string
          sent_at?: string
          subject?: string
          subscriber_count?: number
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          apply_url: string
          category: string
          compensation_or_award: string
          created_at: string
          deadline: string | null
          description: string
          id: string
          is_verified: boolean
          location: string
          organization: string
          submitted_by_email: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apply_url?: string
          category: string
          compensation_or_award?: string
          created_at?: string
          deadline?: string | null
          description: string
          id?: string
          is_verified?: boolean
          location?: string
          organization: string
          submitted_by_email?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          apply_url?: string
          category?: string
          compensation_or_award?: string
          created_at?: string
          deadline?: string | null
          description?: string
          id?: string
          is_verified?: boolean
          location?: string
          organization?: string
          submitted_by_email?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          auth_user_id: string | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string
          dashboard_access_status: string
          dei_pledge_signed: boolean
          email: string
          full_name: string
          id: string
          newsletter_subscribed: boolean
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          dashboard_access_status?: string
          dei_pledge_signed?: boolean
          email: string
          full_name: string
          id?: string
          newsletter_subscribed?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          auth_user_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          dashboard_access_status?: string
          dei_pledge_signed?: boolean
          email?: string
          full_name?: string
          id?: string
          newsletter_subscribed?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      registrations: {
        Row: {
          attendee_email: string
          attendee_name: string
          created_at: string
          event_id: string
          id: string
          notes: string | null
          status: string
          subscribe_newsletter: boolean
        }
        ComputedFields: never
        Insert: {
          attendee_email: string
          attendee_name: string
          created_at?: string
          event_id: string
          id?: string
          notes?: string | null
          status?: string
          subscribe_newsletter?: boolean
        }
        Update: {
          attendee_email?: string
          attendee_name?: string
          created_at?: string
          event_id?: string
          id?: string
          notes?: string | null
          status?: string
          subscribe_newsletter?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          category: string
          created_at: string
          description: string
          download_url: string
          featured: boolean
          format: string
          id: string
          preview_steps: NonNullable<Json>
          read_or_duration: string
          thumbnail_url: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          download_url?: string
          featured?: boolean
          format: string
          id?: string
          preview_steps?: NonNullable<Json>
          read_or_duration?: string
          thumbnail_url?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          download_url?: string
          featured?: boolean
          format?: string
          id?: string
          preview_steps?: NonNullable<Json>
          read_or_duration?: string
          thumbnail_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      session_questions: {
        Row: {
          asker_name: string
          created_at: string
          event_id: string | null
          host_reply: string | null
          id: string
          is_answered: boolean
          question: string
          upvotes: number
        }
        ComputedFields: never
        Insert: {
          asker_name: string
          created_at?: string
          event_id?: string | null
          host_reply?: string | null
          id?: string
          is_answered?: boolean
          question: string
          upvotes?: number
        }
        Update: {
          asker_name?: string
          created_at?: string
          event_id?: string | null
          host_reply?: string | null
          id?: string
          is_answered?: boolean
          question?: string
          upvotes?: number
        }
        Relationships: [
          {
            foreignKeyName: "session_questions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      sunday_sessions: {
        Row: {
          chapters: NonNullable<Json>
          created_at: string
          duration_label: string
          guest_name: string
          host_name: string
          id: string
          is_featured: boolean
          session_date: string
          summary: string
          takeaways: NonNullable<Json>
          thumbnail_url: string
          title: string
          updated_at: string
          video_url: string
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          chapters?: NonNullable<Json>
          created_at?: string
          duration_label?: string
          guest_name?: string
          host_name?: string
          id?: string
          is_featured?: boolean
          session_date?: string
          summary: string
          takeaways?: NonNullable<Json>
          thumbnail_url?: string
          title: string
          updated_at?: string
          video_url?: string
          youtube_id?: string
        }
        Update: {
          chapters?: NonNullable<Json>
          created_at?: string
          duration_label?: string
          guest_name?: string
          host_name?: string
          id?: string
          is_featured?: boolean
          session_date?: string
          summary?: string
          takeaways?: NonNullable<Json>
          thumbnail_url?: string
          title?: string
          updated_at?: string
          video_url?: string
          youtube_id?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          avatar_url: string
          bio: string
          contribution: string
          created_at: string
          id: string
          name: string
          role: string
          sort_order: number
          specialties: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string
          bio: string
          contribution: string
          created_at?: string
          id?: string
          name: string
          role: string
          sort_order?: number
          specialties?: string[]
          updated_at?: string
        }
        Update: {
          avatar_url?: string
          bio?: string
          contribution?: string
          created_at?: string
          id?: string
          name?: string
          role?: string
          sort_order?: number
          specialties?: string[]
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cheer_kindness_activity: {
        Args: { p_activity_id: string }
        Returns: number
      }
      is_tribe_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      register_event_rsvp: {
        Args: {
          p_email: string
          p_event_id: string
          p_name: string
          p_notes?: string
          p_subscribe?: boolean
        }
        Returns: {
          attendee_email: string
          attendee_name: string
          created_at: string
          event_id: string
          id: string
          notes: string | null
          status: string
          subscribe_newsletter: boolean
        }
        SetofOptions: {
          from: "*"
          to: "registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      subscribe_tribe_newsletter: {
        Args: { p_city?: string; p_email: string; p_name: string }
        Returns: number
      }
      sign_tribe_dei_pledge: {
        Args: { p_city: string; p_email: string; p_name: string }
        Returns: number
      }
      upvote_session_question: {
        Args: { p_question_id: string }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

