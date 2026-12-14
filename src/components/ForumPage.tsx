import React, { useEffect, useState } from "react";
import type { ParticipantRecord } from "../lib/supabase";
import {
  createForumComment,
  createForumPost,
  deleteForumPost,
  fetchForumPosts,
  fetchPostComments,
  fetchUserLikedPostIds,
  toggleForumPostLike,
  type ForumCommentRecord,
  type ForumPostRecord,
  type ForumTopic,
  type PostLanguage,
} from "../lib/forum";

interface ForumPageProps {
  participant: ParticipantRecord | null;
  uiLang: "tr" | "en";
  onBackHome: () => void;
  onRequireAuth: () => void;
}

const TOPICS: { id: ForumTopic; labelTr: string; labelEn: string; color: string }[] = [
  { id: "fikir", labelTr: "Fikir", labelEn: "Ideas", color: "border-cyan-400/40 text-cyan-300 bg-cyan-500/10" },
  { id: "styling", labelTr: "Styling", labelEn: "Styling", color: "border-fuchsia-400/40 text-fuchsia-300 bg-fuchsia-500/10" },
  { id: "ai", labelTr: "AI & Promptlar", labelEn: "AI & Prompts", color: "border-violet-400/40 text-violet-300 bg-violet-500/10" },
  { id: "kod", labelTr: "Kod & Debug", labelEn: "Code & Debug", color: "border-emerald-400/40 text-emerald-300 bg-emerald-500/10" },
  { id: "vitrin", labelTr: "Proje Vitrini", labelEn: "Showcase", color: "border-amber-400/40 text-amber-300 bg-amber-500/10" },
  { id: "geri-bildirim", labelTr: "Geri Bildirim", labelEn: "Feedback", color: "border-sky-400/40 text-sky-300 bg-sky-500/10" },
  { id: "diger", labelTr: "Diğer", labelEn: "Other", color: "border-slate-400/40 text-slate-300 bg-slate-500/10" },
];

const POST_LANGUAGES: { code: PostLanguage; label: string; short: string }[] = [
  { code: "tr", label: "Türkçe", short: "TR" },
  { code: "en", label: "English", short: "EN" },
];

export const ForumPage: React.FC<ForumPageProps> = ({
  participant,
  uiLang,
  onBackHome,
  onRequireAuth,
}) => {
  const isTr = uiLang === "tr";

  const [posts, setPosts] = useState<ForumPostRecord[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtreler
  const [selectedTopic, setSelectedTopic] = useState<ForumTopic | "all">("all");
  const [selectedLangFilter, setSelectedLangFilter] = useState<PostLanguage | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Yeni Gönderi Modalı
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [newTopic, setNewTopic] = useState<ForumTopic>("fikir");
  const [newPostLang, setNewPostLang] = useState<PostLanguage>(uiLang);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Detay & Yorum Modalı
  const [activePost, setActivePost] = useState<ForumPostRecord | null>(null);
  const [comments, setComments] = useState<ForumCommentRecord[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const loadPosts = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchForumPosts({
        topic: selectedTopic,
        postLanguage: selectedLangFilter,
        search: searchQuery,
      });
      setPosts(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gönderiler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, [selectedTopic, selectedLangFilter]);

  useEffect(() => {
    if (!participant) {
      setLikedIds(new Set());
      return;
    }
    fetchUserLikedPostIds(participant.id)
      .then((ids) => setLikedIds(new Set(ids)))
      .catch(() => {});
  }, [participant]);

  const handleOpenCompose = () => {
    if (!participant) {
      onRequireAuth();
      return;
    }
    setNewPostLang(uiLang);
    setIsComposeOpen(true);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participant) return onRequireAuth();
    if (newTitle.trim().length < 3 || newContent.trim().length < 10) {
      setErrorMsg(
        isTr
          ? "Başlık en az 3, içerik en az 10 karakter olmalıdır."
          : "Title must be at least 3 chars and content at least 10 chars."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await createForumPost({
        participant_id: participant.id,
        nickname: participant.nickname,
        ai_bot: participant.ai_bot,
        topic: newTopic,
        post_language: newPostLang,
        title: newTitle,
        content: newContent,
      });
      setPosts((prev) => [created, ...prev]);
      setNewTitle("");
      setNewContent("");
      setIsComposeOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gönderi paylaşılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (post: ForumPostRecord) => {
    if (!participant) return onRequireAuth();
    const currentlyLiked = likedIds.has(post.id);
    try {
      const nowLiked = await toggleForumPostLike(post.id, participant.id, currentlyLiked);
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (nowLiked) next.add(post.id);
        else next.delete(post.id);
        return next;
      });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, likes_count: Math.max(0, p.likes_count + (nowLiked ? 1 : -1)) }
            : p
        )
      );
      if (activePost?.id === post.id) {
        setActivePost((prev) =>
          prev ? { ...prev, likes_count: Math.max(0, prev.likes_count + (nowLiked ? 1 : -1)) } : null
        );
      }
    } catch {
      // Hata durumunda sessiz geç veya bildirim göster
    }
  };

  const handleOpenPost = async (post: ForumPostRecord) => {
    setActivePost(post);
    setComments([]);
    setCommentsLoading(true);
    try {
      const data = await fetchPostComments(post.id);
      setComments(data);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participant) return onRequireAuth();
    if (!activePost || commentText.trim().length < 2) return;

    setCommentSubmitting(true);
    try {
      const created = await createForumComment({
        post_id: activePost.id,
        participant_id: participant.id,
        nickname: participant.nickname,
        ai_bot: participant.ai_bot,
        content: commentText,
      });
      setComments((prev) => [...prev, created]);
      setCommentText("");
      setPosts((prev) =>
        prev.map((p) => (p.id === activePost.id ? { ...p, comments_count: p.comments_count + 1 } : p))
      );
      setActivePost((prev) =>
        prev ? { ...prev, comments_count: prev.comments_count + 1 } : null
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!participant) return;
    await deleteForumPost(postId, participant.id);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (activePost?.id === postId) setActivePost(null);
  };

  const getTopicMeta = (id: ForumTopic) =>
    TOPICS.find((t) => t.id === id) ?? TOPICS[TOPICS.length - 1];

  return (
    <div className="min-h-screen bg-[#0A0E17] text-slate-200 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Üst Başlık ve Geri Dönüş */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <button
              onClick={onBackHome}
              className="text-xs font-mono text-[#00F0FF] hover:underline mb-2 inline-flex items-center gap-1 cursor-pointer"
            >
              ← {isTr ? "Yarışma Ana Sayfasına Dön" : "Back to Competition"}
            </button>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {isTr ? "Topluluk Forumu" : "Community Forum"}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {isTr
                ? "Fikirlerini paylaş, styling tüyoları al, AI promptlarını tartış ve projene geri bildirim topla."
                : "Share ideas, exchange styling tips, discuss AI prompts, and get feedback."}
            </p>
          </div>

          <button
            onClick={handleOpenCompose}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#00F0FF] to-[#7000FF] text-slate-950 hover:opacity-90 transition shadow-[0_0_20px_rgba(0,240,255,0.25)] cursor-pointer"
          >
            + {isTr ? "Yeni Post Oluştur" : "New Post"}
          </button>
        </div>

        {/* Arama ve Dil Filtresi */}
        <div className="flex flex-col md:flex-row gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadPosts();
            }}
            className="flex-1 flex gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTr ? "Başlık, içerik veya yazar ara..." : "Search title, content, or author..."}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium border border-white/10 cursor-pointer"
            >
              {isTr ? "Ara" : "Search"}
            </button>
          </form>

          <select
            value={selectedLangFilter}
            onChange={(e) => setSelectedLangFilter(e.target.value as PostLanguage | "all")}
            className="px-4 py-2.5 rounded-xl bg-[#0F1623] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#00F0FF]"
          >
            <option value="all">{isTr ? "Tüm Diller" : "All Languages"}</option>
            {POST_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} ({l.short})
              </option>
            ))}
          </select>
        </div>

        {/* Konu Sekmeleri */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTopic("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer ${
              selectedTopic === "all"
                ? "border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]"
                : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
            }`}
          >
            {isTr ? "Tümü" : "All"}
          </button>
          {TOPICS.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTopic(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer ${
                selectedTopic === t.id
                  ? t.color
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {isTr ? t.labelTr : t.labelEn}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Gönderi Listesi */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 font-mono text-sm">
            {isTr ? "Gönderiler yükleniyor..." : "Loading posts..."}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-white/10 bg-white/[0.02]">
            <p className="text-slate-400 text-sm">
              {isTr ? "Bu kriterlere uygun gönderi henüz yok." : "No posts match these filters yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const topicMeta = getTopicMeta(post.topic);
              const isLiked = likedIds.has(post.id);
              const isOwner = participant?.id === post.participant_id;

              return (
                <article
                  key={post.id}
                  className="p-5 rounded-2xl bg-[#0F1623]/80 border border-white/10 hover:border-[#00F0FF]/40 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-md text-xs font-mono border ${topicMeta.color}`}>
                        {isTr ? topicMeta.labelTr : topicMeta.labelEn}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-white/5 border border-white/10 text-slate-300 uppercase">
                        {post.post_language}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">
                      {new Date(post.created_at).toLocaleDateString(isTr ? "tr-TR" : "en-US")}
                    </span>
                  </div>

                  <h2
                    onClick={() => void handleOpenPost(post)}
                    className="text-lg font-semibold text-white hover:text-[#00F0FF] cursor-pointer transition"
                  >
                    {post.title}
                  </h2>

                  <p className="text-sm text-slate-400 mt-1.5 line-clamp-3 whitespace-pre-line">
                    {post.content}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-white/5 text-xs">
                    <div className="flex items-center gap-2 text-slate-400 font-mono">
                      <span className="text-slate-200 font-semibold">@{post.nickname}</span>
                      <span className="px-2 py-0.5 rounded bg-[#7000FF]/20 border border-[#7000FF]/40 text-violet-200">
                        {post.ai_bot}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => void handleToggleLike(post)}
                        className={`px-3 py-1 rounded-lg border transition cursor-pointer ${
                          isLiked
                            ? "border-[#00F0FF]/60 bg-[#00F0FF]/15 text-[#00F0FF]"
                            : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"
                        }`}
                      >
                        ▲ {post.likes_count}
                      </button>

                      <button
                        onClick={() => void handleOpenPost(post)}
                        className="px-3 py-1 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-white/25 cursor-pointer"
                      >
                        💬 {post.comments_count}
                      </button>

                      {isOwner && (
                        <button
                          onClick={() => void handleDeletePost(post.id)}
                          className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          {isTr ? "Sil" : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Yeni Post Oluşturma Modalı */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl bg-[#0F1623] border border-[#00F0FF]/30 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {isTr ? "Yeni Forum Gönderisi" : "Create Forum Post"}
              </h3>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">
                    {isTr ? "Konu" : "Topic"}
                  </label>
                  <select
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value as ForumTopic)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0A0E17] border border-white/15 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
                  >
                    {TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {isTr ? t.labelTr : t.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gönderi Dili Seçimi */}
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">
                    {isTr ? "Post Dili (Zorunlu)" : "Post Language"}
                  </label>
                  <select
                    value={newPostLang}
                    onChange={(e) => setNewPostLang(e.target.value as PostLanguage)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0A0E17] border border-white/15 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
                  >
                    {POST_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} ({l.short})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  {isTr ? "Başlık" : "Title"}
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isTr ? "Örn: Neon kart tasarımı için CSS ipucu" : "e.g. CSS tip for neon cards"}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0E17] border border-white/15 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  {isTr ? "İçerik" : "Content"}
                </label>
                <textarea
                  required
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={isTr ? "Düşüncelerini veya kodunu paylaş..." : "Share your thoughts or code..."}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0E17] border border-white/15 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/15 text-sm text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  {isTr ? "İptal" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#7000FF] text-slate-950 font-semibold text-sm disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? isTr ? "Paylaşılıyor..." : "Posting..."
                    : isTr ? "Yayınla" : "Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gönderi Detay ve Yorumlar Modalı */}
      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#0F1623] border border-white/15 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono bg-white/10 text-cyan-300 uppercase">
                    {activePost.post_language}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    @{activePost.nickname} · {activePost.ai_bot}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">{activePost.title}</h3>
              </div>
              <button
                onClick={() => setActivePost(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed border-b border-white/10 pb-4">
              {activePost.content}
            </p>

            {/* Yorumlar */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {isTr ? `Yorumlar (${comments.length})` : `Comments (${comments.length})`}
              </h4>

              {commentsLoading ? (
                <p className="text-xs text-slate-500 font-mono">
                  {isTr ? "Yorumlar yükleniyor..." : "Loading comments..."}
                </p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {isTr ? "Henüz yorum yok. İlk yorumu sen yaz." : "No comments yet."}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-[#0A0E17] border border-white/10">
                      <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
                        <span>
                          <strong className="text-slate-200">@{c.nickname}</strong> · {c.ai_bot}
                        </span>
                        <span>{new Date(c.created_at).toLocaleDateString(isTr ? "tr-TR" : "en-US")}</span>
                      </div>
                      <p className="text-sm text-slate-300 whitespace-pre-line">{c.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  participant
                    ? isTr ? "Yorumunu yaz..." : "Write a comment..."
                    : isTr ? "Yorum yapmak için giriş yap" : "Sign in to comment"
                }
                disabled={!participant || commentSubmitting}
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0A0E17] border border-white/15 text-sm text-white focus:border-[#00F0FF] focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!participant || commentSubmitting || commentText.trim().length < 2}
                className="px-4 py-2 rounded-xl bg-[#00F0FF] text-slate-950 font-semibold text-sm disabled:opacity-40 cursor-pointer"
              >
                {isTr ? "Gönder" : "Send"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};