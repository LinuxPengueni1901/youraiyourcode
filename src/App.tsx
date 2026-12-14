import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Bot,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Cpu,
  Crown,
  Database,
  Eye,
  EyeOff,
  FileCode,
  FileText,
  Globe,
  Lock,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Trophy,
  Upload,
  User,
  X,
} from "lucide-react";
import { AdminPanelModal } from "./components/AdminPanel";
import { ForumPage } from "./components/ForumPage";
import { AI_BOT_OPTIONS, TRANSLATIONS, type Lang, type Translations } from "./lib/i18n";
import {
  createCertificatePdfBlobUrl,
  downloadCertificatePdf,
} from "./lib/pdfCertificate";
import {
  isSupabaseConfigured,
  supabase,
  type ParticipantRecord,
  type SubmissionRecord,
} from "./lib/supabase";

const SESSION_KEY = "syzk-session-id";
const MAX_PARTICIPANTS = 50;
const MAX_HTML_BYTES = 750 * 1024;
const ADMIN_PASSWORD = "cqj7hfLxm7";
// 22 Ocak 2027 23:59:59 Europe/Istanbul (UTC+3) = 20:59:59Z
const SUBMISSION_DEADLINE = new Date("2027-01-22T20:59:59.000Z");

type AuthMode = "login" | "register";

interface RegisterFormData {
  nickname: string;
  email: string;
  aiBot: string;
  password: string;
}

interface LoginFormData {
  email: string;
  password: string;
}

interface SubmissionFormData {
  projectTitle: string;
  description: string;
}

interface NewSubmissionInput {
  projectTitle: string;
  aiBot: string;
  description: string;
  fileName: string;
  fileSize: number;
  htmlContent: string;
}

interface HtmlFilePayload {
  name: string;
  size: number;
  content: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

type FieldErrors<T extends object> = Partial<Record<keyof T, string>>;

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#00F0FF] px-5 py-3 text-sm font-semibold text-[#041018] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";
const ghostButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-[#00F0FF]/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)] disabled:cursor-not-allowed disabled:opacity-50";
const fieldClass =
  "w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-[#00F0FF]/70 focus:shadow-[0_0_20px_rgba(0,240,255,0.2)]";

function getSavedSessionId(): string | null {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function saveSessionId(id: string | null): void {
  try {
    if (id) sessionStorage.setItem(SESSION_KEY, id);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore sessionStorage restrictions
  }
}

function getTimeLeft(target: Date): TimeLeft {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expired: false,
  };
}

async function hashPassword(password: string): Promise<string> {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createCertificateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const body = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return `SYZK-${body.slice(0, 4)}-${body.slice(4)}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", {
    dateStyle: "long",
    timeZone: "Europe/Istanbul",
  }).format(new Date(iso));
}

function hasErrors<T extends object>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}

function validateRegister(
  data: RegisterFormData,
  errDict: Translations["errors"],
): FieldErrors<RegisterFormData> {
  const errors: FieldErrors<RegisterFormData> = {};
  const nickname = data.nickname.trim();
  if (nickname.length < 2 || nickname.length > 24) {
    errors.nickname = errDict.nicknameLength;
  } else if (!/^[\p{L}\p{N}][\p{L}\p{N} _.-]*$/u.test(nickname)) {
    errors.nickname = errDict.nicknameFormat;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = errDict.emailInvalid;
  }
  if (data.password.length < 6) {
    errors.password = errDict.passwordLength;
  }
  return errors;
}

function validateLogin(
  data: LoginFormData,
  errDict: Translations["errors"],
): FieldErrors<LoginFormData> {
  const errors: FieldErrors<LoginFormData> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = errDict.emailInvalid;
  }
  if (data.password.length < 6) {
    errors.password = errDict.passwordLength;
  }
  return errors;
}

function validateSubmissionFields(
  projectTitle: string,
  description: string,
  errDict: Translations["errors"],
): FieldErrors<SubmissionFormData> {
  const errors: FieldErrors<SubmissionFormData> = {};
  const title = projectTitle.trim();
  const text = description.trim();
  if (title.length < 3 || title.length > 80) {
    errors.projectTitle = errDict.projectTitleLength;
  }
  if (text.length < 20 || text.length > 600) {
    errors.description = errDict.descriptionLength;
  }
  return errors;
}

function validateHtmlFile(
  file: File,
  content: string,
  errDict: Translations["errors"],
): string | null {
  if (!file.name.toLowerCase().endsWith(".html")) {
    return errDict.fileExtension;
  }
  if (file.size <= 0) return errDict.fileEmpty;
  if (file.size > MAX_HTML_BYTES) {
    return errDict.fileTooLarge;
  }
  if (content.includes("\u0000")) return errDict.fileNotText;
  const sample = content.slice(0, 5000);
  if (!/<\s*(!doctype|html|head|body|main|section|div|script|style|h1|p)\b/i.test(sample)) {
    return errDict.fileNotHtml;
  }
  return null;
}

function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => reject(new Error("read-failed"));
    reader.readAsText(file);
  });
}

function scrollToId(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={id} className="block space-y-2 text-sm">
      <span className="text-slate-200">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      {error ? (
        <span className="flex items-start gap-2 text-xs text-rose-300" role="alert">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </span>
      ) : null}
    </label>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">
      <p className="mb-3 font-mono text-xs tracking-[0.28em] text-[#00F0FF]">{eyebrow}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">{text}</p>
    </div>
  );
}

function Modal({
  open,
  title,
  titleId,
  wide = false,
  closeAria,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  titleId: string;
  wide?: boolean;
  closeAria: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-[#05070d]/80 backdrop-blur-sm"
        aria-label={closeAria}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1322]/95 p-6 shadow-[0_0_40px_rgba(0,240,255,0.12)] backdrop-blur-md sm:p-8 ${wide ? "max-w-4xl" : "max-w-lg"}`}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-semibold text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 p-2 text-slate-300 transition-all duration-300 hover:border-[#00F0FF]/40 hover:text-white"
            aria-label={closeAria}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CountdownTimer({
  t,
  timeLeft,
}: {
  t: Translations["hero"];
  timeLeft: TimeLeft;
}) {
  const units: Array<{ label: string; value: number }> = [
    { label: t.units.days, value: timeLeft.days },
    { label: t.units.hours, value: timeLeft.hours },
    { label: t.units.minutes, value: timeLeft.minutes },
    { label: t.units.seconds, value: timeLeft.seconds },
  ];

  return (
    <div className="mt-10" aria-label={t.countdownAria}>
      <div className="mb-3 flex items-center justify-center gap-2 text-sm text-slate-300">
        <Clock className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
        <span>
          {t.deadlinePrefix} {t.deadlineDateText}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 text-center backdrop-blur-md transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]"
          >
            <div className="font-mono text-3xl font-bold text-white sm:text-4xl">
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="mt-1 font-mono text-xs tracking-[0.2em] text-[#00F0FF]">{unit.label}</div>
          </div>
        ))}
      </div>
      {timeLeft.expired ? (
        <p className="mt-3 text-center text-sm font-semibold text-amber-300">{t.deadlineExpired}</p>
      ) : null}
    </div>
  );
}

function LanguageSwitcher({
  lang,
  onChange,
}: {
  lang: Lang;
  onChange: (next: Lang) => void;
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-white/15 bg-white/5 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => onChange("tr")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "tr" ? "bg-[#00F0FF] text-[#041018]" : "text-slate-300 hover:text-white"
        }`}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => onChange("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "en" ? "bg-[#00F0FF] text-[#041018]" : "text-slate-300 hover:text-white"
        }`}
      >
        EN
      </button>
    </div>
  );
}

function Navbar({
  lang,
  onLangChange,
  t,
  user,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  onGoToProfile,
  onGoToSubmit,
  currentPage,
  onNavigateHome,
  onGoToForum,
}: {
  lang: Lang;
  onLangChange: (next: Lang) => void;
  t: Translations["nav"];
  user: ParticipantRecord | null;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
  onGoToProfile: () => void;
  onGoToSubmit: () => void;
  currentPage: "home" | "forum";
  onNavigateHome: (hashHref?: string) => void;
  onGoToForum: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0E17]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            if (currentPage === "forum") {
              e.preventDefault();
              onNavigateHome("#top");
            }
          }}
          className="flex items-center gap-3"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00F0FF]/30 bg-[#00F0FF]/10 text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <BrainCircuit className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-sm font-semibold text-white">{t.brandTop}</span>
            <span className="block text-xs text-slate-400">{t.brandBottom}</span>
          </span>
        </a>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigation">
          {t.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (currentPage === "forum") {
                  e.preventDefault();
                  onNavigateHome(link.href);
                }
              }}
              className="text-sm text-slate-300 transition-all duration-300 hover:text-[#00F0FF]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onGoToForum}
            className={`text-sm font-medium transition-all duration-300 cursor-pointer ${
              currentPage === "forum"
                ? "text-[#00F0FF]"
                : "text-slate-300 hover:text-[#00F0FF]"
            }`}
          >
            Forum
          </button>
        </nav>
        <div className="hidden items-center gap-2.5 lg:flex">
          <LanguageSwitcher lang={lang} onChange={onLangChange} />
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#7000FF]/60 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
            {t.admin}
          </button>
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((open) => !open)}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:border-[#00F0FF]/40 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]"
              >
                {user.nickname}
                <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
              </button>
              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/10 bg-[#10182a] p-2 shadow-[0_0_30px_rgba(112,0,255,0.25)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 hover:bg-white/5"
                    onClick={() => {
                      setMenuOpen(false);
                      onGoToProfile();
                    }}
                  >
                    <User className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
                    {t.profile}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 hover:bg-white/5"
                    onClick={() => {
                      setMenuOpen(false);
                      onGoToSubmit();
                    }}
                  >
                    <Upload className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
                    {t.submitProject}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 hover:bg-white/5"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                  >
                    <LogOut className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
                    {t.logout}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <button type="button" className={primaryButtonClass} onClick={onOpenAuth}>
              {t.authButton}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher lang={lang} onChange={onLangChange} />
          <button
            type="button"
            className="rounded-xl border border-white/10 p-2 text-white"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            onClick={onToggleMobile}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileOpen ? (
        <div className="border-t border-white/10 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
            {t.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  onCloseMobile();
                  if (currentPage === "forum") {
                    e.preventDefault();
                    onNavigateHome(link.href);
                  }
                }}
                className="rounded-xl px-2 py-2 text-sm text-slate-200 hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onGoToForum();
              }}
              className={`rounded-xl px-2 py-2 text-left text-sm font-medium hover:bg-white/5 cursor-pointer ${
                currentPage === "forum" ? "text-[#00F0FF]" : "text-slate-200"
              }`}
            >
              Forum
            </button>
          </nav>
          <div className="mt-4 space-y-2">
            <button type="button" className={`${ghostButtonClass} w-full`} onClick={onOpenAdmin}>
              <ShieldCheck className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
              {t.admin}
            </button>
            {user ? (
              <div className="space-y-2">
                <p className="px-2 text-sm text-slate-400">
                  <span className="font-semibold text-white">{user.nickname}</span>
                </p>
                <button type="button" className={`${ghostButtonClass} w-full`} onClick={onGoToProfile}>
                  <User className="h-4 w-4" aria-hidden="true" />
                  {t.profile}
                </button>
                <button type="button" className={`${ghostButtonClass} w-full`} onClick={onGoToSubmit}>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {t.submitProject}
                </button>
                <button type="button" className={`${ghostButtonClass} w-full`} onClick={onLogout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t.logout}
                </button>
              </div>
            ) : (
              <button type="button" className={`${primaryButtonClass} w-full`} onClick={onOpenAuth}>
                {t.authButton}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Hero({
  t,
  participantCount,
  submissionCount,
  joined,
  timeLeft,
  onJoin,
}: {
  t: Translations["hero"];
  participantCount: number;
  submissionCount: number;
  joined: boolean;
  timeLeft: TimeLeft;
  onJoin: () => void;
}) {
  const remainingQuota = Math.max(0, MAX_PARTICIPANTS - participantCount);
  const quotaFull = remainingQuota === 0;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 pb-8 sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-4xl text-center">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-slate-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
          {t.badge}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          {t.titleLine1}
          <span className="mt-2 block bg-gradient-to-r from-[#00F0FF] to-[#7000FF] bg-clip-text text-transparent">
            {t.titleLine2}
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          {t.subtitle}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            className={primaryButtonClass}
            disabled={!joined && quotaFull}
            onClick={onJoin}
          >
            {joined ? t.ctaJoined : quotaFull ? t.ctaQuotaFull : t.ctaJoin}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <a href="#kurallar" className={ghostButtonClass}>
            {t.ctaTopic}
          </a>
        </div>
        <CountdownTimer t={t} timeLeft={timeLeft} />
        <dl className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <div
            className={`rounded-2xl border px-3 py-4 backdrop-blur-md ${
              quotaFull
                ? "border-rose-400/40 bg-rose-400/10"
                : "border-[#00F0FF]/30 bg-[#00F0FF]/5"
            }`}
          >
            <dt className="text-xs text-slate-300">{t.stats.quotaLabel}</dt>
            <dd
              className={`mt-1 font-mono text-2xl font-bold ${
                quotaFull ? "text-rose-300" : "text-[#00F0FF]"
              }`}
            >
              {t.stats.quotaFormat(remainingQuota, MAX_PARTICIPANTS)}
            </dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 backdrop-blur-md">
            <dt className="text-xs text-slate-400">{t.stats.participantsLabel}</dt>
            <dd className="mt-1 font-mono text-2xl text-white">{participantCount}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 backdrop-blur-md">
            <dt className="text-xs text-slate-400">{t.stats.submissionsLabel}</dt>
            <dd className="mt-1 font-mono text-2xl text-white">{submissionCount}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 backdrop-blur-md">
            <dt className="text-xs text-slate-400">{t.stats.prizeLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-[#00F0FF]">{t.stats.prizeValue}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function TopicAndRules({
  topicT,
  rulesT,
}: {
  topicT: Translations["topic"];
  rulesT: Translations["rules"];
}) {
  const cardIcons = [Bot, Crown, Database, Trophy];

  return (
    <>
      <section id="konu" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading eyebrow={topicT.eyebrow} title={topicT.title} text={topicT.text} />
        <div className="grid gap-4 md:grid-cols-2">
          {topicT.cards.map((card, index) => {
            const Icon = cardIcons[index % cardIcons.length];
            return (
              <article
                key={card.id}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-[#00F0FF]/40 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7000FF]/20 text-[#00F0FF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-white">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{card.description}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section id="kurallar" className="scroll-mt-24 mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <SectionHeading eyebrow={rulesT.eyebrow} title={rulesT.title} text={rulesT.text} />
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3">
            <ol className="space-y-3">
              {rulesT.criteria.map((item, index) => (
                <li
                  key={item.title}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
                >
                  <span className="font-mono text-sm text-[#00F0FF]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5 backdrop-blur-md">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold text-amber-200">{rulesT.scoringWarningTitle}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-amber-100/90">
                    {rulesT.scoringWarningText}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <article className="rounded-3xl border border-[#00F0FF]/30 bg-white/5 p-6 backdrop-blur-md shadow-[0_0_30px_rgba(0,240,255,0.12)]">
            <div className="mb-4 flex items-center gap-3 text-[#00F0FF]">
              <FileCode className="h-5 w-5" aria-hidden="true" />
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-semibold text-white">{rulesT.formatTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{rulesT.formatBody}</p>
            <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed text-[#9af7ff]">
              {rulesT.codeSnippetTitle}
            </pre>
            <p className="mt-4 text-xs text-slate-400">{rulesT.formatLimit}</p>
          </article>
        </div>
      </section>
    </>
  );
}

function LeaderboardSection({
  t,
  submissions,
  onRefresh,
  onInspect,
}: {
  t: Translations["leaderboard"];
  submissions: SubmissionRecord[];
  onRefresh: () => Promise<void>;
  onInspect: (submission: SubmissionRecord) => void;
}) {
  const [refreshing, setRefreshing] = useState(false);

  const sorted = useMemo(() => {
    return [...submissions].sort((a, b) => {
      const aScored = a.score !== null && a.score !== undefined;
      const bScored = b.score !== null && b.score !== undefined;
      if (aScored && bScored) {
        if ((b.score as number) !== (a.score as number)) {
          return (b.score as number) - (a.score as number);
        }
      } else if (aScored !== bScored) {
        return aScored ? -1 : 1;
      }
      return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
    });
  }, [submissions]);

  return (
    <section id="siralama" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} text={t.text} />

      <div className="mb-4 flex justify-end">
        <button
          type="button"
          disabled={refreshing}
          onClick={async () => {
            setRefreshing(true);
            await onRefresh();
            setRefreshing(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#00F0FF]/50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          {t.refresh}
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400 backdrop-blur-md">
          {t.empty}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-black/30 font-mono text-xs tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">{t.rankCol}</th>
                  <th className="px-5 py-3.5">{t.participantCol}</th>
                  <th className="px-5 py-3.5">{t.projectCol}</th>
                  <th className="px-5 py-3.5">{t.botCol}</th>
                  <th className="px-5 py-3.5">{t.scoreCol}</th>
                  <th className="px-5 py-3.5 text-right">{t.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {sorted.map((item, idx) => {
                  const hasScore = item.score !== null && item.score !== undefined;
                  const rank = hasScore ? idx + 1 : null;
                  return (
                    <tr key={item.id} className="transition hover:bg-white/5">
                      <td className="px-5 py-4 font-mono">
                        {rank === 1 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-300">
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            #1
                          </span>
                        ) : rank === 2 ? (
                          <span className="inline-flex items-center rounded-full bg-slate-300/20 px-2.5 py-1 text-xs font-bold text-slate-200">
                            #2
                          </span>
                        ) : rank === 3 ? (
                          <span className="inline-flex items-center rounded-full bg-orange-400/20 px-2.5 py-1 text-xs font-bold text-orange-300">
                            #3
                          </span>
                        ) : rank !== null ? (
                          <span className="text-slate-300">#{rank}</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{item.nickname}</span>
                          {item.certificate_granted ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              {t.certifiedBadge}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-200">{item.project_title}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-slate-200">
                          {item.ai_bot}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono">
                        {hasScore ? (
                          <span className="text-base font-bold text-[#00F0FF]">{item.score} / 100</span>
                        ) : (
                          <span className="text-xs text-slate-400">{t.pendingScore}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onInspect(item)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#00F0FF] transition hover:bg-[#00F0FF]/20"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.inspectButton}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function CodeInspectorModal({
  submission,
  t,
  closeAria,
  onClose,
}: {
  submission: SubmissionRecord | null;
  t: Translations["leaderboard"];
  closeAria: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"preview" | "source">("preview");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTab("preview");
    setCopied(false);
  }, [submission?.id]);

  async function handleCopy(): Promise<void> {
    if (!submission) return;
    await navigator.clipboard.writeText(submission.html_content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Modal
      open={Boolean(submission)}
      title={submission ? `${submission.project_title} — ${submission.nickname}` : t.modalTitle}
      titleId="code-inspector-title"
      wide
      closeAria={closeAria}
      onClose={onClose}
    >
      {submission ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-white">
                {submission.ai_bot}
              </span>
              <span className="rounded-md bg-[#7000FF]/25 px-2.5 py-1 font-mono text-[#d7b8ff]">
                {submission.score !== null && submission.score !== undefined
                  ? `${submission.score} / 100`
                  : t.pendingScore}
              </span>
              <span className="font-mono text-slate-400">{submission.file_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab("preview")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === "preview"
                    ? "bg-[#00F0FF] text-[#041018]"
                    : "border border-white/15 bg-white/5 text-slate-200 hover:border-[#00F0FF]/50"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {t.tabPreview}
              </button>
              <button
                type="button"
                onClick={() => setTab("source")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === "source"
                    ? "bg-[#00F0FF] text-[#041018]"
                    : "border border-white/15 bg-white/5 text-slate-200 hover:border-[#00F0FF]/50"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.tabSource}
              </button>
              {tab === "source" ? (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00F0FF]/50"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? t.copiedSource : t.copySource}
                </button>
              ) : null}
            </div>
          </div>

          <p className="text-sm text-slate-300">{submission.description}</p>

          {tab === "preview" ? (
            <iframe
              title={`${submission.project_title} preview`}
              sandbox="allow-scripts allow-modals"
              srcDoc={submission.html_content}
              className="h-[60vh] w-full rounded-2xl border border-white/15 bg-white"
            />
          ) : (
            <pre className="h-[60vh] overflow-auto rounded-2xl border border-white/15 bg-black/60 p-4 font-mono text-xs leading-relaxed text-[#9af7ff]">
              {submission.html_content}
            </pre>
          )}
        </div>
      ) : null}
    </Modal>
  );
}

function Timeline({ t }: { t: Translations["timeline"] }) {
  return (
    <section id="takvim" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} text={t.text} />
      <ol className="relative grid gap-4 lg:grid-cols-4">
        <div className="pointer-events-none absolute top-8 right-8 left-8 hidden h-px bg-gradient-to-r from-transparent via-[#00F0FF]/50 to-transparent lg:block" />
        {t.steps.map((step) => (
          <li
            key={step.id}
            className="relative rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition-all duration-300 hover:border-[#7000FF]/50 hover:shadow-[0_0_20px_rgba(112,0,255,0.35)]"
          >
            <div className="mb-4 flex items-center gap-2 text-[#00F0FF]">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono text-xs tracking-[0.18em]">{step.phase}</span>
            </div>
            <h3 className="text-lg font-semibold text-white">{step.title}</h3>
            <p className="mt-2 font-mono text-xs text-[#00F0FF]">{step.date}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function MemberProfileAndCertificate({
  lang,
  t,
  user,
  submission,
  onRequireAuth,
  onRefresh,
  onViewPdf,
}: {
  lang: Lang;
  t: Translations["profile"];
  user: ParticipantRecord | null;
  submission: SubmissionRecord | null;
  onRequireAuth: () => void;
  onRefresh: () => Promise<void>;
  onViewPdf: (pdfUrl: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isCertificateReady = Boolean(
    user &&
      submission &&
      submission.certificate_granted &&
      submission.score !== null &&
      submission.score !== undefined,
  );

  async function copyCode(): Promise<void> {
    if (!submission?.certificate_code) return;
    await navigator.clipboard.writeText(submission.certificate_code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function handleViewPdf(): void {
    if (!user || !submission || submission.score === null) return;
    const url = createCertificatePdfBlobUrl(
      {
        nickname: user.nickname,
        aiBot: submission.ai_bot || user.ai_bot,
        projectTitle: submission.project_title,
        score: submission.score,
        adminNote: submission.admin_note,
        certificateCode: submission.certificate_code,
        issuedAt: submission.updated_at,
      },
      lang,
    );
    onViewPdf(url);
  }

  function handleDownloadPdf(): void {
    if (!user || !submission || submission.score === null) return;
    downloadCertificatePdf(
      {
        nickname: user.nickname,
        aiBot: submission.ai_bot || user.ai_bot,
        projectTitle: submission.project_title,
        score: submission.score,
        adminNote: submission.admin_note,
        certificateCode: submission.certificate_code,
        issuedAt: submission.updated_at,
      },
      lang,
    );
  }

  return (
    <section id="profil" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} text={t.text} />

      {!user ? (
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-md">
          <User className="mx-auto h-8 w-8 text-[#00F0FF]" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-semibold text-white">{t.notLoggedInTitle}</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            {t.notLoggedInText}
          </p>
          <button type="button" className={`${primaryButtonClass} mt-6`} onClick={onRequireAuth}>
            {t.loginButton}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Member Info Card */}
          <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                <User className="h-5 w-5 text-[#00F0FF]" aria-hidden="true" />
                {t.memberInfoTitle}
              </h3>
              <button
                type="button"
                disabled={refreshing}
                onClick={async () => {
                  setRefreshing(true);
                  await onRefresh();
                  setRefreshing(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#00F0FF]/50 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                {t.refreshButton}
              </button>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.nicknameLabel}</dt>
                <dd className="mt-1 font-semibold text-white">{user.nickname}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.emailLabel}</dt>
                <dd className="mt-1 truncate text-sm text-slate-200">{user.email}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.aiBotLabel}</dt>
                <dd className="mt-1 font-mono text-sm text-[#00F0FF]">
                  {submission?.ai_bot ?? user.ai_bot}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.projectLabel}</dt>
                <dd className="mt-1 text-sm font-medium text-white">
                  {submission ? submission.project_title : t.noSubmissionYet}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.scoreLabel}</dt>
                <dd className="mt-1 font-mono text-lg font-bold text-[#00F0FF]">
                  {submission && submission.score !== null && submission.score !== undefined
                    ? `${submission.score} / 100`
                    : t.scorePending}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                <dt className="text-xs text-slate-400">{t.certificateStatusLabel}</dt>
                <dd
                  className={`mt-1 text-sm font-semibold ${
                    isCertificateReady ? "text-emerald-300" : "text-amber-200"
                  }`}
                >
                  {isCertificateReady ? t.certificateGranted : t.certificatePending}
                </dd>
              </div>
            </dl>
            {submission ? (
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                <p className="text-xs text-slate-400">{t.adminNoteLabel}</p>
                <p className="mt-1 text-sm text-slate-200">
                  {submission.admin_note ? submission.admin_note : t.adminNoteEmpty}
                </p>
              </div>
            ) : null}
          </div>

          {/* Live Certificate Preview */}
          <article className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-[#00F0FF]/40 bg-gradient-to-br from-[#121a2e] via-[#0c1222] to-[#1a1030] p-6 shadow-[0_0_40px_rgba(112,0,255,0.28)] sm:p-12">
            <div className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-white/10" />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <Award className="h-8 w-8 text-[#00F0FF]" aria-hidden="true" />
                <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] tracking-[0.18em] text-slate-300">
                  {t.pdfPreviewTitle}
                </span>
              </div>
              <p className="mt-8 text-center font-mono text-xs tracking-[0.35em] text-[#00F0FF]">
                {t.certHeader}
              </p>
              <h3 className="mt-3 text-center text-2xl font-semibold text-white sm:text-3xl">
                {t.certTitle}
              </h3>
              <p className="mt-1 text-center text-sm text-slate-300">{t.certSubtitle}</p>
              <p className="mx-auto mt-5 max-w-xl text-center text-sm leading-relaxed text-slate-300">
                {t.certBody}
              </p>
              <p className="mt-8 text-center text-3xl font-semibold text-[#00F0FF] sm:text-5xl">
                {user.nickname}
              </p>
              <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-center">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400">
                    {t.certAiBotLabel}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-white">
                    {submission?.ai_bot ?? user.ai_bot}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-center">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400">
                    {t.certScoreLabel}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#00F0FF]">
                    {submission && submission.score !== null && submission.score !== undefined
                      ? `${submission.score}/100`
                      : "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-center">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400">
                    {t.certCodeLabel}
                  </p>
                  <p className="mt-1 font-mono text-xs text-white">
                    {submission?.certificate_code ?? "—"}
                  </p>
                </div>
              </div>
              {submission?.admin_note ? (
                <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#00F0FF]/20 bg-black/25 px-4 py-3 text-center">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#00F0FF]">
                    {t.certNoteLabel}
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{submission.admin_note}</p>
                </div>
              ) : null}
              <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-sm text-slate-400 sm:flex-row sm:items-center">
                <span>{t.certOrganizer}</span>
                <span>
                  {submission?.updated_at ? formatDate(submission.updated_at, lang) : "—"}
                </span>
              </div>
            </div>
          </article>

          {!isCertificateReady ? (
            <p className="mx-auto flex max-w-2xl items-center justify-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-center text-sm text-amber-100">
              <Lock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              {t.pdfLockedNotice}
            </p>
          ) : null}

          <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              className={primaryButtonClass}
              disabled={!isCertificateReady}
              onClick={handleViewPdf}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t.pdfViewButton}
            </button>
            <button
              type="button"
              className={ghostButtonClass}
              disabled={!isCertificateReady}
              onClick={handleDownloadPdf}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t.pdfDownloadButton}
            </button>
            {submission?.certificate_code ? (
              <button
                type="button"
                className={ghostButtonClass}
                onClick={() => void copyCode()}
              >
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copied ? t.copied : t.copyCode}
              </button>
            ) : (
              <a href="#panel" className={ghostButtonClass}>
                {t.goToSubmit}
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function AuthModal({
  open,
  mode,
  t,
  errDict,
  closeAria,
  quotaFull,
  onModeChange,
  onClose,
  onRegister,
  onLogin,
}: {
  open: boolean;
  mode: AuthMode;
  t: Translations["auth"];
  errDict: Translations["errors"];
  closeAria: string;
  quotaFull: boolean;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onRegister: (data: RegisterFormData) => Promise<string | null>;
  onLogin: (data: LoginFormData) => Promise<string | null>;
}) {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [aiBot, setAiBot] = useState<string>(AI_BOT_OPTIONS[0]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<RegisterFormData>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setNickname("");
    setEmail("");
    setAiBot(AI_BOT_OPTIONS[0]);
    setPassword("");
    setErrors({});
    setFormError(null);
    setShowPassword(false);
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 30);
    return () => window.clearTimeout(focusTimer);
  }, [open, mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);
    if (mode === "register") {
      if (quotaFull) {
        setFormError(errDict.quotaFull);
        return;
      }
      const nextErrors = validateRegister({ nickname, email, aiBot, password }, errDict);
      setErrors(nextErrors);
      if (hasErrors(nextErrors)) return;
      setBusy(true);
      const message = await onRegister({ nickname, email, aiBot, password });
      setBusy(false);
      if (message) setFormError(message);
      else onClose();
      return;
    }
    const nextErrors = validateLogin({ email, password }, errDict);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    setBusy(true);
    const message = await onLogin({ email, password });
    setBusy(false);
    if (message) setFormError(message);
    else onClose();
  }

  const registerLocked = mode === "register" && quotaFull;

  return (
    <Modal
      open={open}
      title={mode === "register" ? t.registerTitle : t.loginTitle}
      titleId="auth-title"
      closeAria={closeAria}
      onClose={onClose}
    >
      <p className="mb-6 text-sm leading-relaxed text-slate-300">
        {mode === "register" ? t.registerSubtitle : t.loginSubtitle}
      </p>

      {registerLocked ? (
        <div className="mb-6 rounded-2xl border border-rose-400/40 bg-rose-400/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-rose-200">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.quotaFullTitle}
          </p>
          <p className="mt-2 text-sm text-rose-100/90">{t.quotaFullText}</p>
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {mode === "register" ? (
          <>
            <Field id="nickname" label={t.nicknameLabel} error={errors.nickname} hint={t.nicknameHint}>
              <input
                ref={firstFieldRef}
                id="nickname"
                name="nickname"
                disabled={registerLocked}
                autoComplete="nickname"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                className={fieldClass}
                placeholder={t.nicknamePlaceholder}
                aria-invalid={Boolean(errors.nickname)}
              />
            </Field>
            <Field id="auth-ai-bot" label={t.aiBotLabel} hint={t.aiBotHint}>
              <select
                id="auth-ai-bot"
                disabled={registerLocked}
                value={aiBot}
                onChange={(event) => setAiBot(event.target.value)}
                className={fieldClass}
              >
                {AI_BOT_OPTIONS.map((bot) => (
                  <option key={bot} value={bot} className="bg-[#0d1322] text-white">
                    {bot}
                  </option>
                ))}
              </select>
            </Field>
          </>
        ) : null}
        <Field id="email" label={t.emailLabel} error={errors.email}>
          <input
            ref={mode === "login" ? firstFieldRef : undefined}
            id="email"
            name="email"
            type="email"
            disabled={registerLocked}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
            placeholder={t.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>
        <Field id="password" label={t.passwordLabel} error={errors.password} hint={t.passwordHint}>
          <span className="relative block">
            <input
              id="password"
              name="password"
              disabled={registerLocked}
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${fieldClass} pr-12`}
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </Field>
        {formError ? (
          <p
            className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-100"
            role="alert"
          >
            {formError}
          </p>
        ) : null}
        <button
          type="submit"
          className={`${primaryButtonClass} w-full`}
          disabled={busy || registerLocked}
        >
          {busy ? t.submitting : mode === "register" ? t.submitRegister : t.submitLogin}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-400">
        {mode === "register" ? t.hasAccount : t.noAccount}{" "}
        <button
          type="button"
          className="font-semibold text-[#00F0FF]"
          onClick={() => onModeChange(mode === "register" ? "login" : "register")}
        >
          {mode === "register" ? t.switchToLogin : t.switchToRegister}
        </button>
      </p>
    </Modal>
  );
}

function AdminLoginModal({
  open,
  t,
  closeAria,
  onClose,
  onSuccess,
}: {
  open: boolean;
  t: Translations["admin"];
  closeAria: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setPassword("");
    setError(null);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setError(null);
      onSuccess();
    } else {
      setError(t.wrongPassword);
    }
  }

  return (
    <Modal open={open} title={t.loginTitle} titleId="admin-login-title" closeAria={closeAria} onClose={onClose}>
      <p className="mb-5 text-sm leading-relaxed text-slate-300">{t.loginSubtitle}</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field id="admin-password" label={t.passwordLabel} error={error ?? undefined}>
          <input
            ref={inputRef}
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
            placeholder={t.passwordPlaceholder}
          />
        </Field>
        <button type="submit" className={`${primaryButtonClass} w-full`}>
          {t.loginSubmit}
        </button>
      </form>
    </Modal>
  );
}

function ProjectSubmission({
  lang,
  t,
  errDict,
  user,
  submission,
  deadlineExpired,
  onRequireAuth,
  onSubmitProject,
}: {
  lang: Lang;
  t: Translations["submission"];
  errDict: Translations["errors"];
  user: ParticipantRecord | null;
  submission: SubmissionRecord | null;
  deadlineExpired: boolean;
  onRequireAuth: () => void;
  onSubmitProject: (input: NewSubmissionInput) => Promise<string | null>;
}) {
  const [projectTitle, setProjectTitle] = useState(submission?.project_title ?? "");
  const [aiBot, setAiBot] = useState(submission?.ai_bot ?? user?.ai_bot ?? AI_BOT_OPTIONS[0]);
  const [description, setDescription] = useState(submission?.description ?? "");
  const [selectedFile, setSelectedFile] = useState<HtmlFilePayload | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SubmissionFormData>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProjectTitle(submission?.project_title ?? "");
    setAiBot(submission?.ai_bot ?? user?.ai_bot ?? AI_BOT_OPTIONS[0]);
    setDescription(submission?.description ?? "");
  }, [submission?.id, submission?.updated_at, user?.id, user?.ai_bot]);

  async function acceptFile(file: File | undefined): Promise<void> {
    if (!file) return;
    try {
      const content = await readFileText(file);
      const error = validateHtmlFile(file, content, errDict);
      if (error) {
        setSelectedFile(null);
        setFileError(error);
        return;
      }
      setFileError(null);
      setSelectedFile({ name: file.name, size: file.size, content });
    } catch {
      setSelectedFile(null);
      setFileError(errDict.fileReadFailed);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError(null);
    setNotice(null);
    if (deadlineExpired) {
      setSubmitError(errDict.deadlinePassed);
      return;
    }
    const nextErrors = validateSubmissionFields(projectTitle, description, errDict);
    setFieldErrors(nextErrors);
    if (!selectedFile) setFileError((current) => current ?? errDict.selectFilePrompt);
    if (hasErrors(nextErrors) || !selectedFile) return;

    setBusy(true);
    const err = await onSubmitProject({
      projectTitle: projectTitle.trim(),
      aiBot,
      description: description.trim(),
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      htmlContent: selectedFile.content,
    });
    setBusy(false);

    if (err) {
      setSubmitError(err);
      return;
    }

    setSelectedFile(null);
    setNotice(submission ? t.noticeUpdated : t.noticeCreated);
  }

  return (
    <section id="panel" className="scroll-mt-24 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} text={t.text} />
      {deadlineExpired ? (
        <div className="mx-auto max-w-3xl rounded-3xl border border-amber-400/40 bg-amber-400/10 p-8 text-center backdrop-blur-md">
          <Clock className="mx-auto h-9 w-9 text-amber-300" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-semibold text-amber-200">{t.expiredTitle}</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-amber-100/90">
            {t.expiredText}
          </p>
        </div>
      ) : !user ? (
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-md">
          <Shield className="mx-auto h-8 w-8 text-[#00F0FF]" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-semibold text-white">{t.needAuthTitle}</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            {t.needAuthText}
          </p>
          <button type="button" className={`${primaryButtonClass} mt-6`} onClick={onRequireAuth}>
            {t.authButton}
          </button>
        </div>
      ) : (
        <form
          className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
        >
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <p className="text-sm text-slate-300">
              {t.welcomePrefix} <span className="font-semibold text-white">{user.nickname}</span>.{" "}
              {t.welcomeSuffix}
            </p>
            <Field id="projectTitle" label={t.projectTitleLabel} error={fieldErrors.projectTitle}>
              <input
                id="projectTitle"
                value={projectTitle}
                onChange={(event) => setProjectTitle(event.target.value)}
                className={fieldClass}
                placeholder={t.projectTitlePlaceholder}
                aria-invalid={Boolean(fieldErrors.projectTitle)}
              />
            </Field>
            <Field id="submissionAiBot" label={t.aiBotLabel}>
              <select
                id="submissionAiBot"
                value={aiBot}
                onChange={(event) => setAiBot(event.target.value)}
                className={fieldClass}
              >
                {AI_BOT_OPTIONS.map((bot) => (
                  <option key={bot} value={bot} className="bg-[#0d1322] text-white">
                    {bot}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="description"
              label={t.descriptionLabel}
              error={fieldErrors.description}
              hint={`${description.trim().length}/600`}
            >
              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={`${fieldClass} min-h-32 resize-y`}
                placeholder={t.descriptionPlaceholder}
                aria-invalid={Boolean(fieldErrors.description)}
              />
            </Field>
            {submission ? (
              <p className="rounded-2xl border border-[#00F0FF]/20 bg-[#00F0FF]/5 px-4 py-3 text-sm text-slate-200">
                {t.currentSubmission}{" "}
                <span className="font-semibold text-white">{submission.project_title}</span>
                <span className="mt-1 block font-mono text-xs text-[#00F0FF]">
                  {submission.certificate_code}
                </span>
              </p>
            ) : null}
            {submitError ? (
              <p
                className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100"
                role="alert"
              >
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {submitError}
              </p>
            ) : null}
            {notice ? (
              <p
                className="flex items-start gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100"
                role="status"
              >
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {notice}
              </p>
            ) : null}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" className={primaryButtonClass} disabled={busy}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                {busy ? t.savingButton : submission ? t.updateButton : t.submitButton}
              </button>
              {submission ? (
                <a href="#profil" className={ghostButtonClass}>
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {t.viewProfileButton}
                </a>
              ) : null}
            </div>
          </div>
          <div className="space-y-4">
            <div
              className={`rounded-3xl border border-dashed px-5 py-8 text-center backdrop-blur-md transition-all duration-300 ${dragging ? "border-[#00F0FF] bg-[#00F0FF]/10 shadow-[0_0_20px_rgba(0,240,255,0.35)]" : "border-white/15 bg-white/5"}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void acceptFile(event.dataTransfer.files.item(0) ?? undefined);
              }}
            >
              <Upload className="mx-auto h-8 w-8 text-[#00F0FF]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-white">{t.dropTitle}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{t.dropHint}</p>
              <button
                type="button"
                className={`${ghostButtonClass} mt-5`}
                onClick={() => inputRef.current?.click()}
              >
                {t.chooseFile}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".html"
                className="sr-only"
                onChange={(event) => {
                  void acceptFile(event.target.files?.item(0) ?? undefined);
                  event.target.value = "";
                }}
              />
            </div>
            {fileError ? (
              <p className="flex items-start gap-2 text-sm text-rose-200" role="alert">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {fileError}
              </p>
            ) : null}
            {selectedFile ? (
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-white">
                      <BadgeCheck className="h-4 w-4 text-[#00F0FF]" aria-hidden="true" />
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      {formatBytes(selectedFile.size)} · {t.fileVerified}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-xs text-slate-400 hover:text-white"
                    onClick={() => setSelectedFile(null)}
                  >
                    {t.removeFile}
                  </button>
                </div>
                <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#00F0FF] uppercase">
                    {t.selfCheckTitle}
                  </p>
                  <ul className="space-y-1.5 text-xs">
                    {[
                      {
                        ok: /\blocalStorage\b/i.test(selectedFile.content),
                        okText: t.selfCheckLocalStorageOk,
                        warnText: t.selfCheckLocalStorageWarn,
                      },
                      {
                        ok: /<\s*script\b/i.test(selectedFile.content),
                        okText: t.selfCheckScriptOk,
                        warnText: t.selfCheckScriptWarn,
                      },
                      {
                        ok: /<\s*style\b/i.test(selectedFile.content),
                        okText: t.selfCheckStyleOk,
                        warnText: t.selfCheckStyleWarn,
                      },
                    ].map((check) => (
                      <li
                        key={check.okText}
                        className={`flex items-start gap-2 ${
                          check.ok ? "text-emerald-200" : "text-amber-200"
                        }`}
                      >
                        {check.ok ? (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                        ) : (
                          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                        )}
                        <span>{check.ok ? check.okText : check.warnText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-[#00F0FF]">{t.previewFile}</summary>
                  <iframe
                    title={t.previewFile}
                    sandbox="allow-scripts"
                    srcDoc={selectedFile.content}
                    className="mt-3 h-56 w-full rounded-xl border border-white/10 bg-white"
                  />
                </details>
              </div>
            ) : null}
            {submission ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                <p>
                  {t.savedFile} <span className="font-mono text-white">{submission.file_name}</span>
                </p>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {formatBytes(submission.file_size)} · {formatDate(submission.updated_at, lang)}
                </p>
              </div>
            ) : null}
          </div>
        </form>
      )}
    </section>
  );
}

function FAQ({ t }: { t: Translations["faq"] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  return (
    <section id="sss" className="scroll-mt-24 mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow} title={t.title} text={t.text} />
      <div className="space-y-3">
        {t.items.map((item, index) => {
          const open = activeIndex === index;
          return (
            <div
              key={item.question}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md"
            >
              <button
                type="button"
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                onClick={() => setActiveIndex((current) => (current === index ? null : index))}
              >
                <span className="font-medium text-white">{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#00F0FF] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>
              <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-relaxed text-slate-300">{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const SOCIAL_LINKS: Array<{ label: string; href: string; domain: string }> = [
  {
    label: "Donanım Arşivi Forum",
    href: "https://forum.donanimarsivi.com/uyeler/youraiyourcode.251085/",
    domain: "forum.donanimarsivi.com",
  },
  { label: "X", href: "https://x.com/youraiyourcode", domain: "x.com" },
  { label: "dev.to", href: "https://dev.to/youraiyourcode", domain: "dev.to" },
  {
    label: "Hacker News",
    href: "https://news.ycombinator.com/user?id=youraiyourcode",
    domain: "news.ycombinator.com",
  },
  {
    label: "DonanımHaber",
    href: "https://forum.donanimhaber.com/",
    domain: "forum.donanimhaber.com",
  },
  { label: "GitHub", href: "https://github.com/LinuxPengueni1901", domain: "github.com" },
  { label: "Lichess", href: "https://lichess.org/@/youraiyourcode", domain: "lichess.org" },
  {
    label: "Chess.com",
    href: "https://www.chess.com/member/tahachess1901",
    domain: "www.chess.com",
  },
];

function Footer({
  t,
  adminLabel,
  onOpenAdmin,
}: {
  t: Translations["footer"];
  adminLabel: string;
  onOpenAdmin: () => void;
}) {
  return (
    <footer id="iletisim" className="border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-[#00F0FF]" aria-hidden="true" />
            <p className="font-semibold text-white">{t.brand}</p>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">{t.description}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{t.contactTitle}</p>
          <a
            href="mailto:youraiyourcode@gmail.com"
            className="mt-3 inline-flex items-center gap-2 text-sm text-slate-300 transition-all duration-300 hover:text-[#00F0FF]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            youraiyourcode@gmail.com
          </a>
          <p className="mt-2 text-sm text-slate-500">{t.location}</p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-[#00F0FF]"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {adminLabel}
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t border-white/10 px-4 py-8 sm:px-6">
        <p className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#00F0FF] uppercase">
          <Globe className="h-4 w-4" aria-hidden="true" />
          {t.socialsTitle}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-2xl border border-[#00F0FF]/25 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00F0FF]/75 hover:bg-[#00F0FF]/10 hover:text-[#00F0FF] hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]"
            >
              <img
                src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`}
                alt=""
                width={20}
                height={20}
                loading="lazy"
                className="h-5 w-5 shrink-0 rounded-md bg-white/10 p-0.5 object-contain"
              />
              <span className="truncate">{item.label}</span>
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-500">
        {t.copyright}
      </div>
    </footer>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>("tr");
  const t = useMemo(() => TRANSLATIONS[lang], [lang]);

  const [currentPage, setCurrentPage] = useState<"home" | "forum">(() =>
    window.location.hash === "#/forum" ? "forum" : "home"
  );

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(window.location.hash === "#/forum" ? "forum" : "home");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigateTo = useCallback((page: "home" | "forum", scrollTargetId?: string) => {
    window.location.hash = page === "forum" ? "#/forum" : "";
    setCurrentPage(page);
    setMobileOpen(false);
    if (scrollTargetId) {
      setTimeout(() => scrollToId(scrollTargetId), 50);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const [participantCount, setParticipantCount] = useState<number>(0);
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [leaderboardSubmissions, setLeaderboardSubmissions] = useState<SubmissionRecord[]>([]);
  const [inspectedSubmission, setInspectedSubmission] = useState<SubmissionRecord | null>(null);
  const [currentUser, setCurrentUser] = useState<ParticipantRecord | null>(null);
  const [currentSubmission, setCurrentSubmission] = useState<SubmissionRecord | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminParticipants, setAdminParticipants] = useState<ParticipantRecord[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<SubmissionRecord[]>([]);
  const [adminBusy, setAdminBusy] = useState(false);

  const [pdfModalUrl, setPdfModalUrl] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(SUBMISSION_DEADLINE));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t.meta.description);
  }, [lang, t.meta.title, t.meta.description]);

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setTimeLeft(getTimeLeft(SUBMISSION_DEADLINE));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const refreshCounts = useCallback(async () => {
    if (!supabase) return;
    const [{ count: pCount }, { data: sData }] = await Promise.all([
      supabase.from("participants").select("id", { count: "exact", head: true }),
      supabase.from("submissions").select("*").order("updated_at", { ascending: false }),
    ]);
    if (typeof pCount === "number") setParticipantCount(pCount);
    if (sData) {
      const list = sData as SubmissionRecord[];
      setLeaderboardSubmissions(list);
      setSubmissionCount(list.length);
    }
  }, []);

  const loadUserSession = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data: user } = await supabase
      .from("participants")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (!user) {
      saveSessionId(null);
      setCurrentUser(null);
      setCurrentSubmission(null);
      return;
    }

    setCurrentUser(user as ParticipantRecord);

    const { data: sub } = await supabase
      .from("submissions")
      .select("*")
      .eq("participant_id", user.id)
      .maybeSingle();

    setCurrentSubmission((sub as SubmissionRecord | null) ?? null);
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!supabase) return;
    setAdminBusy(true);
    const [{ data: pData }, { data: sData }] = await Promise.all([
      supabase.from("participants").select("*").order("created_at", { ascending: false }),
      supabase.from("submissions").select("*").order("updated_at", { ascending: false }),
    ]);
    if (pData) setAdminParticipants(pData as ParticipantRecord[]);
    if (sData) setAdminSubmissions(sData as SubmissionRecord[]);
    setAdminBusy(false);
    await refreshCounts();
  }, [refreshCounts]);

  useEffect(() => {
    void refreshCounts();
    const savedId = getSavedSessionId();
    if (savedId) {
      void loadUserSession(savedId);
    }
  }, [refreshCounts, loadUserSession]);

  useEffect(() => {
    function onFocus() {
      const savedId = getSavedSessionId();
      if (savedId) {
        void loadUserSession(savedId);
      }
      void refreshCounts();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadUserSession, refreshCounts]);

  function openAuth(): void {
    setAuthMode(participantCount >= MAX_PARTICIPANTS ? "login" : "register");
    setAuthOpen(true);
    setMobileOpen(false);
  }

  function openAdmin(): void {
    setMobileOpen(false);
    if (adminAuthed) {
      setAdminPanelOpen(true);
      void refreshAdminData();
    } else {
      setAdminLoginOpen(true);
    }
  }

  function join(): void {
    if (currentUser) scrollToId("panel");
    else openAuth();
  }

  async function handleRegister(data: RegisterFormData): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;

    const { count } = await supabase
      .from("participants")
      .select("id", { count: "exact", head: true });
    if (typeof count === "number") {
      setParticipantCount(count);
      if (count >= MAX_PARTICIPANTS) {
        return t.errors.quotaFull;
      }
    }

    const nickname = data.nickname.trim().replace(/\s+/g, " ");
    const email = data.email.trim().toLowerCase();

    const [{ data: existingNick }, { data: existingEmail }] = await Promise.all([
      supabase.from("participants").select("id").ilike("nickname", nickname).maybeSingle(),
      supabase.from("participants").select("id").eq("email", email).maybeSingle(),
    ]);

    if (existingNick) return t.errors.nicknameTaken;
    if (existingEmail) return t.errors.emailTaken;

    let passwordHash: string;
    try {
      passwordHash = await hashPassword(data.password);
    } catch {
      return t.errors.cryptoUnavailable;
    }

    const { data: inserted, error } = await supabase
      .from("participants")
      .insert({
        nickname,
        email,
        password_hash: passwordHash,
        ai_bot: data.aiBot,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return error?.message ?? t.errors.genericError;
    }

    const createdUser = inserted as ParticipantRecord;
    saveSessionId(createdUser.id);
    setCurrentUser(createdUser);
    setCurrentSubmission(null);
    await refreshCounts();
    window.setTimeout(() => scrollToId("panel"), 60);
    return null;
  }

  async function handleLogin(data: LoginFormData): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;

    const email = data.email.trim().toLowerCase();
    let passwordHash: string;
    try {
      passwordHash = await hashPassword(data.password);
    } catch {
      return t.errors.cryptoUnavailable;
    }

    const { data: user, error } = await supabase
      .from("participants")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) return error.message;
    const participant = user as ParticipantRecord | null;
    if (!participant || participant.password_hash !== passwordHash) {
      return t.errors.loginFailed;
    }

    saveSessionId(participant.id);
    await loadUserSession(participant.id);
    window.setTimeout(() => scrollToId("profil"), 60);
    return null;
  }

  async function handleSubmitProject(input: NewSubmissionInput): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;
    if (!currentUser) return t.errors.genericError;
    if (timeLeft.expired) return t.errors.deadlinePassed;

    const now = new Date().toISOString();

    if (currentSubmission) {
      const { data: updated, error } = await supabase
        .from("submissions")
        .update({
          nickname: currentUser.nickname,
          ai_bot: input.aiBot,
          project_title: input.projectTitle,
          description: input.description,
          file_name: input.fileName,
          file_size: input.fileSize,
          html_content: input.htmlContent,
          updated_at: now,
        })
        .eq("id", currentSubmission.id)
        .select("*")
        .single();

      if (error || !updated) return error?.message ?? t.errors.genericError;
      setCurrentSubmission(updated as SubmissionRecord);
    } else {
      const certificateCode = createCertificateCode();
      const { data: created, error } = await supabase
        .from("submissions")
        .insert({
          participant_id: currentUser.id,
          nickname: currentUser.nickname,
          ai_bot: input.aiBot,
          project_title: input.projectTitle,
          description: input.description,
          file_name: input.fileName,
          file_size: input.fileSize,
          html_content: input.htmlContent,
          certificate_code: certificateCode,
          score: null,
          certificate_granted: false,
          submitted_at: now,
          updated_at: now,
        })
        .select("*")
        .single();

      if (error || !created) return error?.message ?? t.errors.genericError;
      setCurrentSubmission(created as SubmissionRecord);
    }

    await refreshCounts();
    return null;
  }

  async function handleAdminUpdateScore(
    submissionId: string,
    score: number,
    adminNote: string,
  ): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;
    const { data, error } = await supabase
      .from("submissions")
      .update({
        score,
        admin_note: adminNote || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", submissionId)
      .select("*")
      .maybeSingle();

    if (error) return error.message;
    if (!data) {
      return lang === "tr"
        ? "Supabase güncelleme izni (RLS UPDATE policy) eksik görünüyor. SQL Editor'de UPDATE politikasını ekleyin."
        : "Supabase update permission (RLS UPDATE policy) appears missing. Please add the UPDATE policy in SQL Editor.";
    }
    const updated = data as SubmissionRecord;
    setAdminSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
    setLeaderboardSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
    if (currentSubmission?.id === submissionId) {
      setCurrentSubmission(updated);
    }
    return null;
  }

  async function handleAdminToggleCertificate(
    submissionId: string,
    granted: boolean,
  ): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;
    const { data, error } = await supabase
      .from("submissions")
      .update({ certificate_granted: granted, updated_at: new Date().toISOString() })
      .eq("id", submissionId)
      .select("*")
      .maybeSingle();

    if (error) return error.message;
    if (!data) {
      return lang === "tr"
        ? "Supabase güncelleme izni (RLS UPDATE policy) eksik görünüyor. SQL Editor'de UPDATE politikasını ekleyin."
        : "Supabase update permission (RLS UPDATE policy) appears missing. Please add the UPDATE policy in SQL Editor.";
    }
    const updated = data as SubmissionRecord;
    setAdminSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
    setLeaderboardSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
    if (currentSubmission?.id === submissionId) {
      setCurrentSubmission(updated);
    }
    return null;
  }

  async function handleAdminDeleteParticipant(participantId: string): Promise<string | null> {
    if (!supabase) return t.errors.supabaseNotConfigured;
    const { data, error } = await supabase
      .from("participants")
      .delete()
      .eq("id", participantId)
      .select("id")
      .maybeSingle();

    if (error) return error.message;
    if (!data) {
      return lang === "tr"
        ? "Supabase silme izni (RLS DELETE policy) eksik görünüyor. SQL Editor'de DELETE politikasını ekleyin."
        : "Supabase delete permission (RLS DELETE policy) appears missing. Please add the DELETE policy in SQL Editor.";
    }

    setAdminParticipants((prev) => prev.filter((p) => p.id !== participantId));
    setAdminSubmissions((prev) => prev.filter((s) => s.participant_id !== participantId));
    setLeaderboardSubmissions((prev) => prev.filter((s) => s.participant_id !== participantId));

    if (currentUser?.id === participantId) {
      saveSessionId(null);
      setCurrentUser(null);
      setCurrentSubmission(null);
    }

    await refreshCounts();
    return null;
  }

  function closePdfModal(): void {
    if (pdfModalUrl) {
      URL.revokeObjectURL(pdfModalUrl);
    }
    setPdfModalUrl(null);
  }

  return (
    <div id="top" className="relative min-h-screen font-sans text-slate-200">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[#0A0E17]" />
        <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(0,240,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(112,0,255,0.08)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]" />
        <div className="absolute -top-24 left-[12%] h-80 w-80 rounded-full bg-[#7000FF]/25 blur-3xl" />
        <div className="absolute top-[28%] -right-16 h-72 w-72 rounded-full bg-[#00F0FF]/10 blur-3xl" />
      </div>
      <div className="relative z-10">
        <Navbar
          lang={lang}
          onLangChange={setLang}
          t={t.nav}
          user={currentUser}
          mobileOpen={mobileOpen}
          onToggleMobile={() => setMobileOpen((open) => !open)}
          onCloseMobile={() => setMobileOpen(false)}
          onOpenAuth={openAuth}
          onOpenAdmin={openAdmin}
          onLogout={() => {
            saveSessionId(null);
            setCurrentUser(null);
            setCurrentSubmission(null);
            setMobileOpen(false);
          }}
          onGoToProfile={() => navigateTo("home", "profil")}
          onGoToSubmit={() => navigateTo("home", "panel")}
          currentPage={currentPage}
          onNavigateHome={(hashHref) =>
            navigateTo("home", hashHref ? hashHref.replace("#", "") : undefined)
          }
          onGoToForum={() => navigateTo("forum")}
        />
        {!isSupabaseConfigured ? (
          <p className="bg-amber-400/15 px-4 py-2 text-center text-xs text-amber-100 sm:text-sm" role="status">
            {t.errors.supabaseNotConfigured}
          </p>
        ) : null}
        {currentPage === "forum" ? (
          <main>
            <ForumPage
              participant={currentUser}
              uiLang={lang}
              onBackHome={() => navigateTo("home")}
              onRequireAuth={openAuth}
            />
          </main>
        ) : (
          <main>
            <Hero
              t={t.hero}
              participantCount={participantCount}
              submissionCount={submissionCount}
              joined={Boolean(currentUser)}
              timeLeft={timeLeft}
              onJoin={join}
            />
            <TopicAndRules topicT={t.topic} rulesT={t.rules} />
            <LeaderboardSection
              t={t.leaderboard}
              submissions={leaderboardSubmissions}
              onRefresh={refreshCounts}
              onInspect={(sub) => setInspectedSubmission(sub)}
            />
            <Timeline t={t.timeline} />
            <MemberProfileAndCertificate
              lang={lang}
              t={t.profile}
              user={currentUser}
              submission={currentSubmission}
              onRequireAuth={openAuth}
              onRefresh={async () => {
                if (currentUser) await loadUserSession(currentUser.id);
              }}
              onViewPdf={(url) => setPdfModalUrl(url)}
            />
            <ProjectSubmission
              lang={lang}
              t={t.submission}
              errDict={t.errors}
              user={currentUser}
              submission={currentSubmission}
              deadlineExpired={timeLeft.expired}
              onRequireAuth={openAuth}
              onSubmitProject={handleSubmitProject}
            />
            <FAQ t={t.faq} />
          </main>
        )}
        <Footer t={t.footer} adminLabel={t.admin.buttonLabel} onOpenAdmin={openAdmin} />

        <AuthModal
          open={authOpen}
          mode={authMode}
          t={t.auth}
          errDict={t.errors}
          closeAria={t.modal.closeAria}
          quotaFull={participantCount >= MAX_PARTICIPANTS}
          onModeChange={setAuthMode}
          onClose={() => setAuthOpen(false)}
          onRegister={handleRegister}
          onLogin={handleLogin}
        />

        <AdminLoginModal
          open={adminLoginOpen}
          t={t.admin}
          closeAria={t.modal.closeAria}
          onClose={() => setAdminLoginOpen(false)}
          onSuccess={() => {
            setAdminAuthed(true);
            setAdminLoginOpen(false);
            setAdminPanelOpen(true);
            void refreshAdminData();
          }}
        />

        <AdminPanelModal
          open={adminPanelOpen && adminAuthed}
          lang={lang}
          t={t.admin}
          participants={adminParticipants}
          submissions={adminSubmissions}
          busy={adminBusy}
          onClose={() => setAdminPanelOpen(false)}
          onLogout={() => {
            setAdminAuthed(false);
            setAdminPanelOpen(false);
          }}
          onRefresh={refreshAdminData}
          onUpdateScore={handleAdminUpdateScore}
          onToggleCertificate={handleAdminToggleCertificate}
          onDeleteParticipant={handleAdminDeleteParticipant}
        />

        <Modal
          open={Boolean(pdfModalUrl)}
          title={t.profile.pdfPreviewTitle}
          titleId="pdf-preview-title"
          wide
          closeAria={t.modal.closeAria}
          onClose={closePdfModal}
        >
          {pdfModalUrl ? (
            <iframe
              title={t.profile.pdfPreviewTitle}
              src={pdfModalUrl}
              className="h-[70vh] w-full rounded-2xl border border-white/15 bg-black"
            />
          ) : null}
        </Modal>

        <CodeInspectorModal
          submission={inspectedSubmission}
          t={t.leaderboard}
          closeAria={t.modal.closeAria}
          onClose={() => setInspectedSubmission(null)}
        />
      </div>
    </div>
  );
}