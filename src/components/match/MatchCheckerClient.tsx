"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  HeartHandshake,
  Sparkles,
  Loader2,
  AlertTriangle,
  MessageCircleQuestion,
  Download,
  Share2,
  Check,
  Compass,
  RotateCcw,
  ArrowLeft,
  Clock,
} from "lucide-react";
import type { MatchAnalysisResult } from "@/lib/matchAnalyzer";
import { downloadMatchStoryCard } from "@/lib/storyCardGenerator";
import type { QuizSubmission } from "@/types/database";

interface RecommendedPost {
  slug: string;
  title: string;
  excerpt: string;
  emoji: string;
  readMinutes: number;
  budget: string;
}

const TAG_LABELS: Record<string, string> = {
  cozy_cafe: "کافه‌های دنج و آروم",
  street_walk: "پیاده‌روی و غذای خیابانی",
  home_chill: "دیت خونگی و فیلم",
  adventure: "تجربه‌های هیجان‌انگیز",
  nature: "طبیعت‌گردی دو نفره",
  creative_date: "عکاسی و دیت‌های خلاقانه",
  night_out: "شب‌گردی و موزیک",
  planned_date: "دیت‌های برنامه‌ریزی‌شده",
  spontaneous: "دیت‌های بداهه و یهویی",
};

function readLocalSubmission(code: string): QuizSubmission | undefined {
  try {
    const raw = localStorage.getItem(`vibecheck_result_${code.toUpperCase()}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return parsed?.submission as QuizSubmission | undefined;
  } catch {
    return undefined;
  }
}

export function MatchCheckerClient() {
  const searchParams = useSearchParams();
  const initialA = searchParams.get("codeA")?.toUpperCase() ?? "";
  const initialB = searchParams.get("codeB")?.toUpperCase() ?? "";

  const [codeA, setCodeA] = useState(initialA);
  const [codeB, setCodeB] = useState(initialB);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<MatchAnalysisResult | null>(null);
  const [recommendedPosts, setRecommendedPosts] = useState<RecommendedPost[]>(
    []
  );
  const [downloadingStory, setDownloadingStory] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [recentCodes, setRecentCodes] = useState<
    { code: string; name: string }[]
  >([]);

  useEffect(() => {
    try {
      const found: { code: string; name: string }[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("vibecheck_result_")) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.submission?.match_code) {
              found.push({
                code: parsed.submission.match_code,
                name: parsed.submission.respondent_name,
              });
            }
          }
        }
      }
      setRecentCodes(found.slice(0, 4));
    } catch {
      // Ignore
    }
  }, []);

  const runMatch = useCallback(async (cA: string, cB: string) => {
    const cleanA = cA.trim().toUpperCase();
    const cleanB = cB.trim().toUpperCase();
    if (!cleanA || !cleanB) {
      setError("هر دو کد ۶ رقمی رو وارد کن.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codeA: cleanA,
          codeB: cleanB,
          fallbackA: readLocalSubmission(cleanA),
          fallbackB: readLocalSubmission(cleanB),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "خطا در بررسی تطابق.");
        setReport(null);
        return;
      }
      setReport(data.report);

      // Fetch smart blog date ideas matching their combined tags
      const tagsQuery = (data.report.recommendedBlogTags ?? []).join(",");
      if (tagsQuery) {
        fetch(`/api/blog?tags=${encodeURIComponent(tagsQuery)}`)
          .then((r) => r.json())
          .then((bData) => setRecommendedPosts(bData.posts ?? []))
          .catch(() => undefined);
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialA && initialB) {
      runMatch(initialA, initialB);
    }
  }, [initialA, initialB, runMatch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runMatch(codeA, codeB);
  };

  const handleDownloadStory = async () => {
    if (!report) return;
    setDownloadingStory(true);
    try {
      await downloadMatchStoryCard(report);
    } finally {
      setDownloadingStory(false);
    }
  };

  const handleShareMatch = async () => {
    if (!report) return;
    const shareUrl = `${window.location.origin}/match?codeA=${report.personA.matchCode}&codeB=${report.personB.matchCode}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `نتیجه مچ ${report.personA.name} و ${report.personB.name}`,
          text: `درصد تطابق ما توی وایب‌چک شد ${report.overallScore}% (${report.matchTitle})!`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="px-5 pt-6 pb-10 space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-600 bg-brand-50 px-3 py-1 rounded-full">
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>تحلیل ۱۰۰٪ سیستمی تطابق</span>
        </div>
        <h1 className="text-xl font-extrabold text-slate-900 pt-1">
          مچ‌چکر دو نفره
        </h1>
        <p className="text-xs text-slate-500 leading-relaxed">
          کد ۶ رقمی خودت و پارتنرت رو وارد کن تا سیستم ببینه کجاها هم‌فرکانسین و
          کجاها ممکنه به چالش بخورین.
        </p>
      </header>

      {/* Input Form */}
      {!report && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-5 border border-slate-100 shadow-soft space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="codeA"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                کد نفر اول
              </label>
              <input
                id="codeA"
                type="text"
                dir="ltr"
                maxLength={8}
                value={codeA}
                onChange={(e) => setCodeA(e.target.value.toUpperCase())}
                placeholder="K8P4M2"
                className="w-full px-3 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center font-mono font-extrabold tracking-widest text-base uppercase focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
            <div>
              <label
                htmlFor="codeB"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                کد نفر دوم
              </label>
              <input
                id="codeB"
                type="text"
                dir="ltr"
                maxLength={8}
                value={codeB}
                onChange={(e) => setCodeB(e.target.value.toUpperCase())}
                placeholder="R7N2X9"
                className="w-full px-3 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center font-mono font-extrabold tracking-widest text-base uppercase focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
          </div>

          {recentCodes.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400">
                کدهای اخیر روی این گوشی (برای پر کردن بزن روشون):
              </span>
              <div className="flex flex-wrap gap-2">
                {recentCodes.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      if (!codeA) setCodeA(item.code);
                      else if (codeA !== item.code) setCodeB(item.code);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-xs font-medium text-slate-700 transition"
                  >
                    {item.name} ({item.code})
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !codeA.trim() || !codeB.trim()}
            className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>بررسی درصد تطابق</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            هنوز کد نداری؟{" "}
            <Link href="/quizzes" className="text-brand-600 font-bold">
              اول یه آزمون کوتاه بده
            </Link>
          </p>
        </form>
      )}

      {/* Match Report View */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Score Hero Card */}
          <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 p-6 text-white shadow-soft text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-brand-200">
              <span>{report.personA.name}</span>
              <span className="text-brand-400">×</span>
              <span>{report.personB.name}</span>
            </div>

            <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="10"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={326.7}
                  initial={{ strokeDashoffset: 326.7 }}
                  animate={{
                    strokeDashoffset:
                      326.7 - (326.7 * report.overallScore) / 100,
                  }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold font-mono">
                  {report.overallScore}%
                </span>
                <span className="text-[10px] text-brand-200">تطابق کلی</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-3xl">{report.matchEmoji}</div>
              <h2 className="text-xl font-extrabold">{report.matchTitle}</h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
                {report.matchVerdict}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
              <div className="rounded-2xl bg-white/10 p-2.5">
                <span className="text-slate-300 block">{report.personA.name}</span>
                <span className="font-bold text-white">
                  {report.personA.archetypeEmoji} {report.personA.archetypeTitle}
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 p-2.5">
                <span className="text-slate-300 block">{report.personB.name}</span>
                <span className="font-bold text-white">
                  {report.personB.archetypeEmoji} {report.personB.archetypeTitle}
                </span>
              </div>
            </div>
          </section>

          {/* Story Card + Share Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadStory}
              disabled={downloadingStory}
              className="py-3.5 px-3 rounded-2xl bg-brand-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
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
              onClick={handleShareMatch}
              className="py-3.5 px-3 rounded-2xl bg-white border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>لینک کپی شد</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>ارسال این گزارش</span>
                </>
              )}
            </button>
          </div>

          {/* 6 Dimensions Side-by-Side Spectrum */}
          <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                مقایسه در ۶ بُعد ارتباطی
              </h3>
              <div className="flex items-center gap-3 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-brand-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                  {report.personA.name}
                </span>
                <span className="flex items-center gap-1 text-indigo-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  {report.personB.name}
                </span>
              </div>
            </div>

            <div className="space-y-5">
              {report.dimensionComparisons.map((item) => (
                <div key={item.dimension} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{item.title}</span>
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        item.status === "great"
                          ? "bg-emerald-50 text-emerald-700"
                          : item.status === "watchout"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.compatibility}% مچ
                    </span>
                  </div>

                  <div className="relative h-3 rounded-full bg-slate-100 my-2">
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-brand-500 border-2 border-white shadow-sm z-10"
                      style={{ right: `calc(${item.scoreA}% - 8px)` }}
                      title={`${report.personA.name}: ${item.scoreA}%`}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-indigo-500 border-2 border-white shadow-sm z-20"
                      style={{ right: `calc(${item.scoreB}% - 8px)` }}
                      title={`${report.personB.name}: ${item.scoreB}%`}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{item.lowLabel}</span>
                    <span>{item.highLabel}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed pt-0.5">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Strengths */}
          <section className="rounded-3xl bg-emerald-50/70 p-5 border border-emerald-100 space-y-3">
            <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              کجاها عالی به هم می‌خورین؟
            </h3>
            <ul className="space-y-2">
              {report.strengths.map((s, idx) => (
                <li
                  key={idx}
                  className="text-xs text-emerald-900/90 leading-relaxed flex items-start gap-2"
                >
                  <span className="text-emerald-600 font-bold mt-0.5">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Friction Points */}
          <section className="rounded-3xl bg-amber-50/70 p-5 border border-amber-100 space-y-3">
            <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              کجاها ممکنه به چالش بخورین؟
            </h3>
            <ul className="space-y-2">
              {report.frictionPoints.map((f, idx) => (
                <li
                  key={idx}
                  className="text-xs text-amber-900/90 leading-relaxed flex items-start gap-2"
                >
                  <span className="text-amber-600 font-bold mt-0.5">•</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3 Icebreakers */}
          <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <MessageCircleQuestion className="w-4 h-4 text-brand-500" />
              ۳ سوال که توی دیت بعدی‌تون حتماً بپرسین
            </h3>
            <div className="space-y-2.5">
              {report.icebreakers.map((q, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed flex gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{q}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Smart Blog Recommendations connected to Match Result */}
          <section className="rounded-3xl bg-sky-50/80 p-5 border border-sky-100 space-y-3.5">
            <div className="flex items-center gap-2 text-sky-950">
              <Compass className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-extrabold">
                پیشنهاد دیت هوشمند مخصوص شما دو تا
              </h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {report.recommendedBlogTags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${tag}`}
                  className="px-2.5 py-1 rounded-xl bg-white/90 border border-sky-200/80 text-sky-800 text-[11px] font-bold hover:bg-sky-100 transition"
                >
                  # {TAG_LABELS[tag] ?? tag}
                </Link>
              ))}
            </div>

            {recommendedPosts.length > 0 && (
              <div className="space-y-2.5 pt-1">
                {recommendedPosts.slice(0, 2).map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-sky-100 shadow-sm active:scale-[0.99] transition"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-xl shrink-0">{post.emoji}</span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 leading-snug">
                          {post.title}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                          <Clock className="w-3 h-3" />
                          {post.readMinutes} دقیقه مطالعه • {post.budget}
                        </span>
                      </div>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-sky-600 shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Reset button */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setReport(null);
                setRecommendedPosts([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>مقایسه دو کد دیگه</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
