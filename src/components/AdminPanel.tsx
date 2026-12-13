import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Check,
  Code2,
  Copy,
  Eye,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import type { Lang, Translations } from "../lib/i18n";
import type { ParticipantRecord, SubmissionRecord } from "../lib/supabase";

interface AdminPanelProps {
  open: boolean;
  lang: Lang;
  t: Translations["admin"];
  participants: ParticipantRecord[];
  submissions: SubmissionRecord[];
  busy: boolean;
  onClose: () => void;
  onLogout: () => void;
  onRefresh: () => Promise<void>;
  onUpdateScore: (submissionId: string, score: number, adminNote: string) => Promise<string | null>;
  onToggleCertificate: (submissionId: string, granted: boolean) => Promise<string | null>;
  onDeleteParticipant: (participantId: string) => Promise<string | null>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminPanelModal({
  open,
  lang,
  t,
  participants,
  submissions,
  busy,
  onClose,
  onLogout,
  onRefresh,
  onUpdateScore,
  onToggleCertificate,
  onDeleteParticipant,
}: AdminPanelProps) {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null);
  const [viewTab, setViewTab] = useState<"preview" | "source">("preview");
  const [scoreInput, setScoreInput] = useState<string>("");
  const [noteInput, setNoteInput] = useState<string>("");
  const [savingScore, setSavingScore] = useState(false);
  const [togglingCert, setTogglingCert] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copiedSource, setCopiedSource] = useState(false);

  const submissionByParticipant = useMemo(() => {
    const map = new Map<string, SubmissionRecord>();
    for (const sub of submissions) {
      map.set(sub.participant_id, sub);
    }
    return map;
  }, [submissions]);

  useEffect(() => {
    if (!open) return;
    if (!selectedParticipantId && participants.length > 0) {
      setSelectedParticipantId(participants[0].id);
    }
  }, [open, participants, selectedParticipantId]);

  const selectedParticipant = useMemo(
    () => participants.find((p) => p.id === selectedParticipantId) ?? null,
    [participants, selectedParticipantId],
  );
  const selectedSubmission = useMemo(
    () => (selectedParticipant ? submissionByParticipant.get(selectedParticipant.id) ?? null : null),
    [selectedParticipant, submissionByParticipant],
  );

  useEffect(() => {
    setScoreInput(
      selectedSubmission?.score !== null && selectedSubmission?.score !== undefined
        ? String(selectedSubmission.score)
        : "",
    );
    setNoteInput(selectedSubmission?.admin_note ?? "");
  }, [selectedSubmission?.id, selectedSubmission?.score, selectedSubmission?.admin_note]);

  useEffect(() => {
    setStatusMessage(null);
    setCopiedSource(false);
  }, [selectedSubmission?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const certifiedCount = submissions.filter((s) => s.certificate_granted).length;

  async function handleSaveScore(): Promise<void> {
    if (!selectedSubmission) return;
    const trimmed = scoreInput.trim();
    const parsed = Number(trimmed);
    if (trimmed === "" || !Number.isInteger(parsed) || parsed < 0 || parsed > 100) {
      setStatusMessage({ type: "err", text: t.scoreRangeError });
      return;
    }
    setSavingScore(true);
    setStatusMessage(null);
    const err = await onUpdateScore(selectedSubmission.id, parsed, noteInput.trim());
    setSavingScore(false);
    if (err) {
      setStatusMessage({ type: "err", text: err });
    } else {
      setStatusMessage({ type: "ok", text: t.scoreSaved });
    }
  }

  async function handleToggleCertificate(): Promise<void> {
    if (!selectedSubmission) return;
    const nextValue = !selectedSubmission.certificate_granted;
    setTogglingCert(true);
    setStatusMessage(null);
    const err = await onToggleCertificate(selectedSubmission.id, nextValue);
    setTogglingCert(false);
    if (err) {
      setStatusMessage({ type: "err", text: err });
    } else {
      setStatusMessage({
        type: "ok",
        text: nextValue ? t.certificateGrantedMsg : t.certificateRevokedMsg,
      });
    }
  }

  async function handleCopySource(): Promise<void> {
    if (!selectedSubmission) return;
    await navigator.clipboard.writeText(selectedSubmission.html_content);
    setCopiedSource(true);
    window.setTimeout(() => setCopiedSource(false), 1600);
  }

  async function handleDeleteParticipant(): Promise<void> {
    if (!selectedParticipant) return;
    const confirmed = window.confirm(t.confirmDeleteParticipant(selectedParticipant.nickname));
    if (!confirmed) return;
    setDeletingUser(true);
    setStatusMessage(null);
    const err = await onDeleteParticipant(selectedParticipant.id);
    setDeletingUser(false);
    if (err) {
      setStatusMessage({ type: "err", text: err });
    } else {
      setSelectedParticipantId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#05070d]/85 backdrop-blur-sm"
        aria-label={t.close}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-panel-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-[#00F0FF]/30 bg-[#0c1222] shadow-[0_0_50px_rgba(0,240,255,0.18)]"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00F0FF]/30 bg-[#00F0FF]/10 text-[#00F0FF]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 id="admin-panel-title" className="text-lg font-semibold text-white sm:text-xl">
                {t.panelTitle}
              </h2>
              <p className="text-xs text-slate-400">{t.panelSubtitle}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRefresh()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#00F0FF]/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              {t.refresh}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.logout}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-[#00F0FF]/40 hover:text-white"
              aria-label={t.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-3 border-b border-white/10 bg-black/20 px-6 py-3 text-center">
          <div>
            <span className="text-xs text-slate-400">{t.totalParticipants}</span>
            <p className="font-mono text-lg font-bold text-white">{participants.length} / 50</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">{t.totalSubmissions}</span>
            <p className="font-mono text-lg font-bold text-[#00F0FF]">{submissions.length}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">{t.certifiedCount}</span>
            <p className="font-mono text-lg font-bold text-emerald-300">{certifiedCount}</p>
          </div>
        </div>

        {/* Main Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[340px_1fr]">
          {/* Participants List */}
          <div className="overflow-y-auto border-b border-white/10 p-4 lg:border-r lg:border-b-0">
            <h3 className="mb-3 font-mono text-xs tracking-[0.18em] text-[#00F0FF]">
              {t.participantsListTitle}
            </h3>
            {participants.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                {t.noParticipants}
              </p>
            ) : (
              <div className="space-y-2">
                {participants.map((participant) => {
                  const sub = submissionByParticipant.get(participant.id);
                  const active = selectedParticipantId === participant.id;
                  return (
                    <button
                      key={participant.id}
                      type="button"
                      onClick={() => setSelectedParticipantId(participant.id)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-[#00F0FF]/70 bg-[#00F0FF]/10 shadow-[0_0_20px_rgba(0,240,255,0.15)]"
                          : "border-white/10 bg-white/5 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-white">
                          {participant.nickname}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                            sub
                              ? "bg-emerald-400/15 text-emerald-200"
                              : "bg-slate-500/20 text-slate-400"
                          }`}
                        >
                          {sub ? t.statusSubmitted : t.statusNotSubmitted}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-400">{participant.email}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-slate-200">
                          {t.botBadge} {sub?.ai_bot ?? participant.ai_bot}
                        </span>
                        {sub ? (
                          <>
                            <span className="rounded-md bg-[#7000FF]/25 px-2 py-0.5 font-mono text-[#c99eff]">
                              {t.scoreBadge}{" "}
                              {sub.score !== null && sub.score !== undefined ? `${sub.score}/100` : "—"}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 font-mono ${
                                sub.certificate_granted
                                  ? "bg-emerald-400/20 text-emerald-200"
                                  : "bg-amber-400/15 text-amber-200"
                              }`}
                            >
                              {sub.certificate_granted ? t.certBadgeGranted : t.certBadgePending}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail & Inspector */}
          <div className="flex min-h-0 flex-col overflow-y-auto p-4 sm:p-6">
            {!selectedParticipant ? (
              <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                {t.selectPrompt}
              </div>
            ) : !selectedSubmission ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-semibold text-white">{selectedParticipant.nickname}</h4>
                    <p className="mt-1 text-sm text-slate-400">
                      {selectedParticipant.email} · {t.botBadge} {selectedParticipant.ai_bot}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingUser}
                    onClick={() => void handleDeleteParticipant()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-400/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {deletingUser ? t.deletingParticipant : t.deleteParticipant}
                  </button>
                </div>
                {statusMessage ? (
                  <p
                    className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                      statusMessage.type === "ok"
                        ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                        : "border border-rose-400/30 bg-rose-400/10 text-rose-100"
                    }`}
                  >
                    {statusMessage.type === "ok" ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
                    )}
                    {statusMessage.text}
                  </p>
                ) : null}
                <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
                  {t.noSubmissionForUser}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Submission Header & Evaluation Controls */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-semibold text-white">
                        {selectedSubmission.project_title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-300">
                        <span className="font-semibold text-[#00F0FF]">
                          {selectedSubmission.nickname}
                        </span>{" "}
                        · {selectedParticipant.email} · {t.botBadge}{" "}
                        <span className="font-mono text-white">{selectedSubmission.ai_bot}</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {t.fileLabel}{" "}
                        <span className="font-mono text-slate-200">
                          {selectedSubmission.file_name}
                        </span>{" "}
                        ({formatBytes(selectedSubmission.file_size)}) · {t.submittedAtLabel}{" "}
                        {new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Europe/Istanbul",
                        }).format(new Date(selectedSubmission.updated_at))}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#7000FF]/40 bg-[#7000FF]/20 px-3 py-1 font-mono text-xs font-semibold text-[#d7b8ff]">
                        {t.scoreBadge}{" "}
                        {selectedSubmission.score !== null && selectedSubmission.score !== undefined
                          ? `${selectedSubmission.score}/100`
                          : "—"}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-xs text-[#00F0FF]">
                        {selectedSubmission.certificate_code}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">{selectedSubmission.description}</p>

                  {/* Score & Certificate Controls */}
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                    <div>
                      <label
                        htmlFor="admin-note-input"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        {t.adminNoteInputLabel}
                      </label>
                      <textarea
                        id="admin-note-input"
                        rows={2}
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder={t.adminNotePlaceholder}
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#00F0FF]"
                      />
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <label
                          htmlFor="admin-score-input"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          {t.scoreInputLabel}
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="admin-score-input"
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            value={scoreInput}
                            onChange={(e) => setScoreInput(e.target.value)}
                            placeholder="0 - 100"
                            className="w-32 rounded-xl border border-white/15 bg-black/40 px-3 py-2 font-mono text-sm text-white outline-none focus:border-[#00F0FF]"
                          />
                          <button
                            type="button"
                            disabled={savingScore}
                            onClick={() => void handleSaveScore()}
                            className="inline-flex items-center justify-center rounded-xl bg-[#00F0FF] px-4 py-2 text-xs font-semibold text-[#041018] transition hover:shadow-[0_0_16px_rgba(0,240,255,0.4)] disabled:opacity-50"
                          >
                            {savingScore ? t.savingScore : t.saveScore}
                          </button>
                        </div>
                      </div>

                    <button
                      type="button"
                      disabled={togglingCert}
                      onClick={() => void handleToggleCertificate()}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                        selectedSubmission.certificate_granted
                          ? "border border-emerald-400/40 bg-emerald-400/20 text-emerald-100 hover:bg-emerald-400/30"
                          : "bg-gradient-to-r from-[#00F0FF] to-[#7000FF] text-white hover:shadow-[0_0_20px_rgba(112,0,255,0.4)]"
                      }`}
                    >
                      <Award className="h-4 w-4" />
                      {selectedSubmission.certificate_granted
                        ? t.revokeCertificate
                        : t.grantCertificate}
                    </button>

                    <button
                      type="button"
                      disabled={deletingUser}
                      onClick={() => void handleDeleteParticipant()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-400/10 px-3.5 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      {deletingUser ? t.deletingParticipant : t.deleteParticipant}
                    </button>
                    </div>
                  </div>

                  {statusMessage ? (
                    <p
                      className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                        statusMessage.type === "ok"
                          ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                          : "border border-rose-400/30 bg-rose-400/10 text-rose-100"
                      }`}
                    >
                      {statusMessage.type === "ok" ? (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
                      )}
                      {statusMessage.text}
                    </p>
                  ) : null}
                </div>

                {/* Preview & Source Code Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setViewTab("preview")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                        viewTab === "preview"
                          ? "bg-[#00F0FF] text-[#041018]"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:border-[#00F0FF]/50"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.tabPreview}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewTab("source")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                        viewTab === "source"
                          ? "bg-[#00F0FF] text-[#041018]"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:border-[#00F0FF]/50"
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      {t.tabSource}
                    </button>
                  </div>
                  {viewTab === "source" ? (
                    <button
                      type="button"
                      onClick={() => void handleCopySource()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00F0FF]/50"
                    >
                      {copiedSource ? (
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedSource ? t.copiedSource : t.copySource}
                    </button>
                  ) : null}
                </div>

                {viewTab === "preview" ? (
                  <iframe
                    title={`Preview - ${selectedSubmission.file_name}`}
                    sandbox="allow-scripts allow-modals"
                    srcDoc={selectedSubmission.html_content}
                    className="h-[420px] w-full rounded-2xl border border-white/15 bg-white"
                  />
                ) : (
                  <pre className="h-[420px] overflow-auto rounded-2xl border border-white/15 bg-black/60 p-4 font-mono text-xs leading-relaxed text-[#9af7ff]">
                    {selectedSubmission.html_content}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
