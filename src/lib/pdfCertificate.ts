import { jsPDF } from "jspdf";
import { TRANSLATIONS, type Lang } from "./i18n";

export interface CertificatePdfInput {
  nickname: string;
  aiBot: string;
  projectTitle: string;
  score: number;
  adminNote?: string | null;
  certificateCode: string;
  issuedAt: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function renderCertificateCanvas(input: CertificatePdfInput, lang: Lang): HTMLCanvasElement {
  const t = TRANSLATIONS[lang].profile;
  const width = 1754;
  const height = 1240;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0a0e17");
  bg.addColorStop(0.55, "#11192e");
  bg.addColorStop(1, "#180f2e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle grid lines
  ctx.strokeStyle = "rgba(0, 240, 255, 0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer border
  ctx.strokeStyle = "rgba(0, 240, 255, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Inner border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Header kicker
  ctx.textAlign = "center";
  ctx.fillStyle = "#00F0FF";
  ctx.font = "700 22px 'JetBrains Mono', Consolas, monospace";
  ctx.fillText(t.certHeader, width / 2, 160);

  // Main Title
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 54px 'Outfit', 'Segoe UI', Arial, sans-serif";
  ctx.fillText(t.certTitle, width / 2, 232);

  // Subtitle
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "500 26px 'Outfit', 'Segoe UI', Arial, sans-serif";
  ctx.fillText(t.certSubtitle, width / 2, 282);

  // Divider line
  const divGrad = ctx.createLinearGradient(width / 2 - 260, 0, width / 2 + 260, 0);
  divGrad.addColorStop(0, "rgba(0,240,255,0)");
  divGrad.addColorStop(0.5, "rgba(0,240,255,0.7)");
  divGrad.addColorStop(1, "rgba(0,240,255,0)");
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 260, 315);
  ctx.lineTo(width / 2 + 260, 315);
  ctx.stroke();

  // Body description
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "400 24px 'Outfit', 'Segoe UI', Arial, sans-serif";
  const bodyLines = wrapText(ctx, t.certBody, 1220);
  bodyLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, 385 + idx * 36);
  });

  // Participant Nickname
  ctx.fillStyle = "#00F0FF";
  ctx.font = "800 72px 'Outfit', 'Segoe UI', Arial, sans-serif";
  ctx.fillText(input.nickname, width / 2, 565);

  // Project Title
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "600 28px 'Outfit', 'Segoe UI', Arial, sans-serif";
  ctx.fillText(`${t.projectLabel}: ${input.projectTitle}`, width / 2, 625);

  // Info Cards (AI Bot + Score + Code)
  const cardY = 695;
  const cardH = 195;
  const cardW = 420;
  const gap = 44;
  const startX = (width - (cardW * 3 + gap * 2)) / 2;

  const cards = [
    { label: t.certAiBotLabel, value: input.aiBot, accent: "#FFFFFF" },
    { label: t.certScoreLabel, value: `${input.score} / 100`, accent: "#00F0FF" },
    { label: t.certCodeLabel, value: input.certificateCode, accent: "#E2E8F0" },
  ];

  cards.forEach((card, idx) => {
    const cx = startX + idx * (cardW + gap);
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(cx, cardY, cardW, cardH);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cardY, cardW, cardH);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 18px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText(card.label, cx + cardW / 2, cardY + 58);

    ctx.fillStyle = card.accent;
    ctx.font =
      idx === 1
        ? "800 48px 'JetBrains Mono', Consolas, monospace"
        : "700 28px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText(card.value, cx + cardW / 2, cardY + 130);
  });

  // Judge / Admin Note (if present)
  const trimmedNote = input.adminNote?.trim();
  if (trimmedNote) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#00F0FF";
    ctx.font = "700 16px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText(t.certNoteLabel, width / 2, 932);

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "400 21px 'Outfit', 'Segoe UI', Arial, sans-serif";
    const noteLines = wrapText(ctx, trimmedNote, 1280).slice(0, 2);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, 966 + idx * 28);
    });
  }

  // Footer metadata
  const formattedDate = new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", {
    dateStyle: "long",
    timeZone: "Europe/Istanbul",
  }).format(new Date(input.issuedAt));

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(130, 1025);
  ctx.lineTo(width - 130, 1025);
  ctx.stroke();

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 22px 'Outfit', 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(t.certOrganizer, 130, 1085);

  ctx.textAlign = "right";
  ctx.fillText(`${t.certDateLabel}: ${formattedDate}`, width - 130, 1085);

  return canvas;
}

function buildPdfDocument(input: CertificatePdfInput, lang: Lang): jsPDF {
  const canvas = renderCertificateCanvas(input, lang);
  const imgData = canvas.toDataURL("image/png");
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);
  return doc;
}

export function createCertificatePdfBlobUrl(input: CertificatePdfInput, lang: Lang): string {
  const doc = buildPdfDocument(input, lang);
  const blob = doc.output("blob");
  return URL.createObjectURL(blob);
}

export function downloadCertificatePdf(input: CertificatePdfInput, lang: Lang): void {
  const doc = buildPdfDocument(input, lang);
  const safeSlug =
    input.nickname
      .trim()
      .toLowerCase()
      .replaceAll(/\s+/g, "-")
      .replaceAll(/[^a-z0-9-]/g, "") || "participant";
  doc.save(`syzk-result-${safeSlug}.pdf`);
}
