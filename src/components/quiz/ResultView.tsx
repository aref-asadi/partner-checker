"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy,
  Check,
  HeartHandshake,
  Sparkles,
  AlertCircle,
  Share2,
  RotateCcw,
  QrCode,
  Download,
  Loader2,
} from "lucide-react";
import { DIMENSION_META } from "@/data/defaultQuizzes";
import { downloadVibeStoryCard } from "@/lib/storyCardGenerator";
import type { QuizSubmission, VibeDimension } from "@/types/database";

interface ResultViewProps {
  code: string;
  initialSubmission: QuizSubmission | null;
}

export function ResultView({ code, initialSubmission }: ResultViewProps) {
  const [submission, setSubmission] = useState<QuizSubmission | null>(
    initialSubmission
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [downloadingStory, setDownloadingStory] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    if (!submission) {
      try {
        const raw = localStorage.getItem(
          `vibecheck_result_${code.toUpperCase()}`
        );
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.submission) {
            setSubmission(parsed.submission);
          }
        }
      } catch {
        // Ignore
      }
    }
  }, [code, submission]);

  if (!submission) {
    return (
      <div className="px-5 pt-16 text-center space-y-4">
        <h1 className="text-lg font-extrabold text-slate-900">
          نتیجه‌ای با کد {code.toUpperCase()} پیدا نشد
        </h1>
        <p className="text-xs text-slate-500">
          مطمئن شو کد ۶ رقمی رو درست وارد کردی یا دوباره آزمون رو انجام بده.
        </p>
        <Link
          href="/quizzes"
          className="inline-block px-5 py-3 rounded-2xl bg-brand-500 text-white text-xs font-bold"
        >
          شروع آزمون جدید
        </Link>
      </div>
    );
  }

  const { vibe_summary: summary, dimension_scores: scores } = submission;
  const qrMatchUrl = `${origin}/match?codeA=${submission.match_code}`;

  const copyCode = async () => {
    await navigator.clipboard.writeText(submission.match_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const shareResult = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `وایب ${submission.respondent_name} در وایب‌چک`,
          text: `وایب من «${summary.archetypeTitle}» شد! کد مچ من: ${submission.match_code}`,
          url,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleStoryDownload = async () => {
    setDownloadingStory(true);
    try {
      await downloadVibeStoryCard(submission);
    } finally {
      setDownloadingStory(false);
    }
  };

  const dimensions = Object.keys(DIMENSION_META) as VibeDimension[];

  return (
    <div className="px-5 pt-6 pb-10 space-y-5">
      {/* Vibe Hero Card */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 p-6 text-white shadow-soft text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-medium text-brand-200">
          <Sparkles className="w-3.5 h-3.5" />
          <span>تحلیل وایب {submission.respondent_name}</span>
        </div>

        <div className="text-5xl py-1">{summary.archetypeEmoji}</div>

        <h1 className="text-2xl font-extrabold">{summary.archetypeTitle}</h1>
        <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
          {summary.tagline}
        </p>

        {/* Match Code + QR Toggle Box */}
        <div className="pt-3 space-y-2.5">
          <div className="rounded-2xl bg-white/10 backdrop-blur-md p-3.5 flex items-center justify-between border border-white/10">
            <div className="text-right">
              <span className="text-[10px] text-slate-300 block">
                کد مچ ۶ رقمی برای مقایسه دو نفره
              </span>
              <span
                dir="ltr"
                className="text-lg font-extrabold tracking-widest text-white font-mono"
              >
                {submission.match_code}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowQr((prev) => !prev)}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white active:scale-95 transition"
                aria-label="نمایش QR Code"
              >
                <QrCode className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={copyCode}
                className="px-3 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی کد</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {showQr && origin && (
            <div className="rounded-2xl bg-white p-4 text-slate-900 flex flex-col items-center gap-2.5">
              <QRCodeSVG value={qrMatchUrl} size={152} level="M" />
              <p className="text-[11px] text-slate-500">
                پارتنرت کنارته؟ با دوربین گوشیش اسکن کنه تا مستقیم بریم صفحه مچ!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Primary CTAs */}
      <div className="space-y-2.5">
        <Link
          href={`/match?codeA=${submission.match_code}`}
          className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>سنجش درصد مچ با پارتنر</span>
        </Link>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleStoryDownload}
            disabled={downloadingStory}
            className="py-3 px-3 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            {downloadingStory ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>کارت استوری ۹:۱۶</span>
          </button>

          <button
            type="button"
            onClick={shareResult}
            className="py-3 px-3 rounded-2xl bg-white border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>لینک کپی شد</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>اشتراک‌گذاری لینک</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Highlights */}
      <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          ویژگی‌های پررنگ در ارتباط
        </h2>
        <ul className="space-y-2.5">
          {summary.highlights.map((item, idx) => (
            <li
              key={idx}
              className="text-xs text-slate-700 leading-relaxed flex items-start gap-2"
            >
              <span className="text-emerald-500 font-bold mt-0.5">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Watchouts */}
      <section className="rounded-3xl bg-amber-50/70 p-5 border border-amber-100 space-y-3">
        <h2 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          نکات مهم برای شناخت بهتر {submission.respondent_name}
        </h2>
        <ul className="space-y-2">
          {summary.watchouts.map((item, idx) => (
            <li
              key={idx}
              className="text-xs text-amber-900/90 leading-relaxed flex items-start gap-2"
            >
              <span className="text-amber-600 font-bold mt-0.5">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 6 Dimensions Breakdown */}
      <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900">
          نمودار ۶ بُعد وایب
        </h2>
        <div className="space-y-4">
          {dimensions.map((dimKey) => {
            const meta = DIMENSION_META[dimKey];
            const val = scores[dimKey] ?? 50;
            return (
              <div key={dimKey} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{meta.title}</span>
                  <span className="font-mono text-[11px] font-bold text-slate-500">
                    {val}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-l ${meta.color}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>{meta.lowLabel}</span>
                  <span>{meta.highLabel}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="text-center pt-2">
        <Link
          href="/quizzes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>انجام یک آزمون دیگه</span>
        </Link>
      </div>
    </div>
  );
}
