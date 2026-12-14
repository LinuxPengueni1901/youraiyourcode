import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface ParticipantRecord {
  id: string;
  nickname: string;
  email: string;
  password_hash: string;
  ai_bot: string;
  created_at: string;
}

export interface SubmissionRecord {
  id: string;
  participant_id: string;
  nickname: string;
  ai_bot: string;
  project_title: string;
  description: string;
  file_name: string;
  file_size: number;
  html_content: string;
  certificate_code: string;
  score: number | null;
  admin_note?: string | null;
  certificate_granted: boolean;
  submitted_at: string;
  updated_at: string;
}

export type ForumTopic =
  | "fikir"
  | "styling"
  | "ai"
  | "satranc"
  | "hata"
  | "vitrin"
  | "diger";

export interface ForumPostRecord {
  id: string;
  participant_id: string;
  nickname: string;
  topic: ForumTopic;
  post_lang: "tr" | "en";
  title: string;
  content: string;
  created_at: string;
}

export interface ForumReplyRecord {
  id: string;
  post_id: string;
  participant_id: string;
  nickname: string;
  content: string;
  created_at: string;
}

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? "";
const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;
