"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Clock,
  Share2,
  Check,
  ArrowLeft,
  Wand2,
  Globe,
  Loader2,
} from "lucide-react";
import { SYSTEM_QUIZZES } from "@/data/defaultQuizzes";

const categoryBadge: Record<string, { label: string; style: string }> = {
  main: { label: "پیشنهاد اصلی", style: "bg-brand-500 text-white" },
  early_stage: { label: "روزهای اول", style: "bg-amber-100 text-amber-700" },
  first_date: { label: "ویژه دیت", style: "bg-sky-100 text-sky-700" },
  serious: { label: "فاز جدی‌تر", style: "bg-violet-100 text-violet-700" },
};

export default function QuizzesPage() {
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const mainQuiz = SYSTEM_QUIZZES[0];
  const shortPacks = SYSTEM_QUIZZES.slice(1);

  const handleCreateInvite = async (quizId: string, slug: string) => {
    setCreatingId(quizId);
    setInviteError(null);
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId }),
      });
      const data = await res.json();

      if (res.status === 401) {
        const fallbackUrl = `${window.location.origin}/quiz/${slug}`;
        await navigator.clipboard.writeText(fallbackUrl);
        setCopiedId(quizId);
        setInviteError(
          "لینک عمومی آزمون کپی شد! برای اینکه جواب پارتنرت مستقیم تو داشبوردت بیاد، اول وارد حسابت شو."
        );
        setTimeout(() => setCopiedId(null), 2500);
        return;
      }

      if (!res.ok) {
        const fallbackUrl = `${window.location.origin}/quiz/${slug}`;
        await navigator.clipboard.writeText(fallbackUrl);
        setCopiedId(quizId);
        setTimeout(() => setCopiedId(null), 2500);
        return;
      }

      const shareUrl = `${window.location.origin}${data.url}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(quizId);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setInviteError("مشکلی در کپی کردن لینک پیش اومد.");
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-extrabold text-slate-900">
          آزمون‌های وایب‌چک
        </h1>
        <p className="text-xs text-slate-500">
          خودت جواب بده تا کد مچ بگیری، یا لینکش رو برای پارتنرت بفرست.
        </p>
      </header>

      {/* Quick Actions: Custom Builder & Community Explore */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/quizzes/create"
          className="p-3.5 rounded-2xl bg-violet-600 text-white shadow-sm flex items-center gap-2.5 active:scale-[0.98] transition"
        >
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold">آزمون سفارشی</p>
            <p className="text-[10px] text-violet-100">خودت طراحی کن</p>
          </div>
        </Link>

        <Link
          href="/quizzes/explore"
          className="p-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 shadow-sm flex items-center gap-2.5 active:scale-[0.98] transition"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold">اکسپلور عمومی</p>
            <p className="text-[10px] text-slate-500">آزمون‌های بقیه</p>
          </div>
        </Link>
      </div>

      {inviteError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-800 text-xs leading-relaxed">
          {inviteError}
        </div>
      )}

      {/* Main Comprehensive Quiz */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 p-5 text-white shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-brand-500 text-white">
            پیشنهاد اصلی
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-300">
            <Clock className="w-3.5 h-3.5" />
            {mainQuiz.estimated_minutes} دقیقه • {mainQuiz.questions.length} سوال
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-extrabold">{mainQuiz.title}</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            {mainQuiz.description}
          </p>
        </div>

        <div className="flex gap-2.5 pt-1">
          <Link
            href={`/quiz/${mainQuiz.slug}`}
            className="flex-1 py-3 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>شروع آزمون</span>
          </Link>
          <button
            type="button"
            onClick={() => handleCreateInvite(mainQuiz.id, mainQuiz.slug)}
            disabled={creatingId === mainQuiz.id}
            className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 backdrop-blur-md active:scale-[0.98] transition"
          >
            {creatingId === mainQuiz.id ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : copiedId === mainQuiz.id ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>کپی شد!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>ارسال به پارتنر</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Short Thematic Packs */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-800 px-1">
          پک‌های موضوعی کوتاه
        </h2>
        <div className="space-y-3">
          {shortPacks.map((pack) => {
            const badge = categoryBadge[pack.category] ?? categoryBadge.main;
            return (
              <div
                key={pack.id}
                className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badge.style}`}
                  >
                    {badge.label}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {pack.questions.length} سوال • {pack.estimated_minutes} دقیقه
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {pack.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {pack.description}
                  </p>
                </div>

                <div className="flex gap-2 pt-1">
                  <Link
                    href={`/quiz/${pack.slug}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                  >
                    <span>شرکت در آزمون</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleCreateInvite(pack.id, pack.slug)}
                    disabled={creatingId === pack.id}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs flex items-center gap-1.5 active:scale-[0.98] transition"
                  >
                    {copiedId === pack.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>لینک دعوت</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
