import { supabase } from "./supabase";

export type ForumTopic =
  | "fikir"
  | "styling"
  | "ai"
  | "kod"
  | "vitrin"
  | "geri-bildirim"
  | "diger";

export type PostLanguage = "tr" | "en";
export interface ForumPostRecord {
  id: string;
  participant_id: string;
  nickname: string;
  ai_bot: string;
  topic: ForumTopic;
  post_language: PostLanguage;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export interface ForumCommentRecord {
  id: string;
  post_id: string;
  participant_id: string;
  nickname: string;
  ai_bot: string;
  content: string;
  created_at: string;
}

export interface FetchPostsParams {
  topic?: ForumTopic | "all";
  postLanguage?: PostLanguage | "all";
  search?: string;
}

export async function fetchForumPosts({
  topic = "all",
  postLanguage = "all",
  search = "",
}: FetchPostsParams = {}): Promise<ForumPostRecord[]> {
  if (!supabase) return [];

  let query = supabase
    .from("forum_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (topic !== "all") {
    query = query.eq("topic", topic);
  }
  if (postLanguage !== "all") {
    query = query.eq("post_language", postLanguage);
  }
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`title.ilike.${term},content.ilike.${term},nickname.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as ForumPostRecord[];
}

export async function createForumPost(payload: {
  participant_id: string;
  nickname: string;
  ai_bot: string;
  topic: ForumTopic;
  post_language: PostLanguage;
  title: string;
  content: string;
}): Promise<ForumPostRecord> {
  if (!supabase) throw new Error("Supabase yapılandırılmamış.");

  const { data, error } = await supabase
    .from("forum_posts")
    .insert({
      participant_id: payload.participant_id,
      nickname: payload.nickname,
      ai_bot: payload.ai_bot,
      topic: payload.topic,
      post_language: payload.post_language,
      title: payload.title.trim(),
      content: payload.content.trim(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as ForumPostRecord;
}

export async function deleteForumPost(postId: string, participantId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase yapılandırılmamış.");

  const { error } = await supabase
    .from("forum_posts")
    .delete()
    .eq("id", postId)
    .eq("participant_id", participantId);

  if (error) throw error;
}

export async function fetchPostComments(postId: string): Promise<ForumCommentRecord[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("forum_comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ForumCommentRecord[];
}

export async function createForumComment(payload: {
  post_id: string;
  participant_id: string;
  nickname: string;
  ai_bot: string;
  content: string;
}): Promise<ForumCommentRecord> {
  if (!supabase) throw new Error("Supabase yapılandırılmamış.");

  const { data, error } = await supabase
    .from("forum_comments")
    .insert({
      post_id: payload.post_id,
      participant_id: payload.participant_id,
      nickname: payload.nickname,
      ai_bot: payload.ai_bot,
      content: payload.content.trim(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as ForumCommentRecord;
}

export async function fetchUserLikedPostIds(participantId: string): Promise<string[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("forum_post_likes")
    .select("post_id")
    .eq("participant_id", participantId);

  if (error) throw error;
  return (data ?? []).map((row) => row.post_id as string);
}

export async function toggleForumPostLike(
  postId: string,
  participantId: string,
  currentlyLiked: boolean
): Promise<boolean> {
  if (!supabase) throw new Error("Supabase yapılandırılmamış.");

  if (currentlyLiked) {
    const { error } = await supabase
      .from("forum_post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("participant_id", participantId);
    if (error) throw error;
    return false;
  } else {
    const { error } = await supabase
      .from("forum_post_likes")
      .insert({ post_id: postId, participant_id: participantId });
    if (error) throw error;
    return true;
  }
}