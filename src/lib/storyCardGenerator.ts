import type { MatchAnalysisResult } from "@/lib/matchAnalyzer";
import type { QuizSubmission } from "@/types/database";

/**
 * Generates a crisp 1080x1920 (9:16 Instagram Story) PNG using native browser Canvas
 * so Persian RTL typography (Vazirmatn) renders cleanly with zero letter-shaping bugs.
 */

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawBaseBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(0.55, "#1e1b4b");
  grad.addColorStop(1, "#4c0519");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft decorative glow circles
  const glow1 = ctx.createRadialGradient(200, 320, 20, 200, 320, 420);
  glow1.addColorStop(0, "rgba(244, 63, 94, 0.28)");
  glow1.addColorStop(1, "rgba(244, 63, 94, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(880, 1520, 20, 880, 1520, 460);
  glow2.addColorStop(0, "rgba(139, 92, 246, 0.25)");
  glow2.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);
}

async function triggerDownloadOrShare(canvas: HTMLCanvasElement, filename: string) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png", 1)
  );
  if (!blob) return;

  const file = new File([blob], filename, { type: "image/png" });
  if (
    typeof navigator !== "undefined" &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: "کارت استوری وایب‌چک",
      });
      return;
    } catch {
      // User cancelled or fallback to download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function downloadMatchStoryCard(report: MatchAnalysisResult) {
  if (typeof document === "undefined") return;
  await document.fonts.ready;

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.direction = "rtl";
  drawBaseBackground(ctx, width, height);

  const fontFamily = "Vazirmatn, system-ui, sans-serif";

  // Top Pill Badge
  drawRoundedRect(ctx, 340, 110, 400, 74, 37);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();
  ctx.fillStyle = "#fda4af";
  ctx.font = `700 30px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.fillText("وایب‌چک • نتیجه مچ دو نفره", width / 2, 158);

  // Names
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 54px ${fontFamily}`;
  ctx.fillText(
    `${report.personA.name}  ×  ${report.personB.name}`,
    width / 2,
    290
  );

  // Big Score Circle
  ctx.beginPath();
  ctx.arc(width / 2, 540, 185, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#f43f5e";
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 120px ${fontFamily}`;
  ctx.fillText(`${report.overallScore}%`, width / 2, 565);

  ctx.fillStyle = "#fda4af";
  ctx.font = `600 32px ${fontFamily}`;
  ctx.fillText("درصد تطابق وایب", width / 2, 635);

  // Verdict Title & Emoji
  ctx.font = `700 64px ${fontFamily}`;
  ctx.fillText(report.matchEmoji, width / 2, 815);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 56px ${fontFamily}`;
  ctx.fillText(report.matchTitle, width / 2, 900);

  // Verdict Body
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `500 34px ${fontFamily}`;
  const verdictLines = wrapText(ctx, report.matchVerdict, 860);
  verdictLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, 980 + idx * 52);
  });

  // Top 3 Dimensions Card
  drawRoundedRect(ctx, 84, 1170, 912, 430, 42);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = `700 34px ${fontFamily}`;
  ctx.textAlign = "right";
  ctx.fillText("نقاط کلیدی مقایسه شما:", 930, 1245);

  const topDims = [...report.dimensionComparisons]
    .sort((a, b) => b.compatibility - a.compatibility)
    .slice(0, 3);

  topDims.forEach((dim, idx) => {
    const y = 1320 + idx * 92;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `600 30px ${fontFamily}`;
    ctx.textAlign = "right";
    ctx.fillText(dim.title, 930, y);

    ctx.fillStyle = "#fb7185";
    ctx.font = `800 30px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.fillText(`${dim.compatibility}%`, 150, y);

    // Bar bg
    drawRoundedRect(ctx, 150, y + 20, 780, 18, 9);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fill();

    // Bar fill (RTL from right)
    const fillW = Math.max(24, Math.round((dim.compatibility / 100) * 780));
    drawRoundedRect(ctx, 150 + (780 - fillW), y + 20, fillW, 18, 9);
    ctx.fillStyle = "#f43f5e";
    ctx.fill();
  });

  // Footer Branding
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `600 30px ${fontFamily}`;
  ctx.fillText("تست وایب‌چک رو با پارتنرت امتحان کن ✨", width / 2, 1730);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 34px ${fontFamily}`;
  ctx.fillText(
    `${report.personA.matchCode}  •  ${report.personB.matchCode}`,
    width / 2,
    1795
  );

  await triggerDownloadOrShare(
    canvas,
    `vibecheck-match-${report.personA.matchCode}-${report.personB.matchCode}.png`
  );
}

export async function downloadVibeStoryCard(submission: QuizSubmission) {
  if (typeof document === "undefined") return;
  await document.fonts.ready;

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.direction = "rtl";
  drawBaseBackground(ctx, width, height);

  const fontFamily = "Vazirmatn, system-ui, sans-serif";
  const summary = submission.vibe_summary;

  // Top Pill
  drawRoundedRect(ctx, 330, 120, 420, 74, 37);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();
  ctx.fillStyle = "#fda4af";
  ctx.font = `700 30px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.fillText(`کارت وایب ${submission.respondent_name}`, width / 2, 168);

  // Emoji
  ctx.font = `700 140px ${fontFamily}`;
  ctx.fillText(summary.archetypeEmoji, width / 2, 410);

  // Archetype Title
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 68px ${fontFamily}`;
  ctx.fillText(summary.archetypeTitle, width / 2, 540);

  // Tagline
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `500 36px ${fontFamily}`;
  const taglineLines = wrapText(ctx, summary.tagline, 860);
  taglineLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, 635 + idx * 56);
  });

  // Highlights Card
  drawRoundedRect(ctx, 84, 860, 912, 540, 42);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "right";
  ctx.fillStyle = "#6ee7b7";
  ctx.font = `700 34px ${fontFamily}`;
  ctx.fillText("ویژگی‌های پررنگ من:", 930, 945);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = `500 32px ${fontFamily}`;
  let curY = 1025;
  summary.highlights.slice(0, 3).forEach((item) => {
    const lines = wrapText(ctx, `• ${item}`, 820);
    lines.forEach((l) => {
      ctx.fillText(l, 930, curY);
      curY += 50;
    });
    curY += 22;
  });

  // Match Code Box
  drawRoundedRect(ctx, 210, 1520, 660, 190, 36);
  ctx.fillStyle = "rgba(244, 63, 94, 0.22)";
  ctx.fill();
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#fecdd3";
  ctx.font = `600 30px ${fontFamily}`;
  ctx.fillText("کد مچ من (وارد کن ببین چقدر مچیم!)", width / 2, 1585);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 68px monospace`;
  ctx.fillText(submission.match_code, width / 2, 1675);

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = `600 28px ${fontFamily}`;
  ctx.fillText("ساخته‌شده با وایب‌چک", width / 2, 1810);

  await triggerDownloadOrShare(
    canvas,
    `vibecheck-${submission.match_code}.png`
  );
}
