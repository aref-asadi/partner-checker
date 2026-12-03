"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Copy,
  Check,
  Trash2,
  Globe,
  Lock,
  Link2,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
  Wand2,
  EyeOff,
  Eye,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { VibeSummary } from "@/types/database";

interface DashboardSubmission {
  id: string;
  match_code: string;
  respondent_name: string;
  vibe_summary: VibeSummary;
  created_at: string;
}

interface DashboardInvite {
  id: string;
  code: string;
  is_active: boolean;
  created_at: string;
  quiz_id: string;
}

interface DashboardQuiz {
  id: string;
  slug: string;
  title: string;
  is_public: boolean;
  created_at: string;
}

interface ProfileDashboardProps {
  userEmail: string;
  displayName: string;
  initialSubmissions: DashboardSubmission[];
  initialInvites: DashboardInvite[];
  initialQuizzes: DashboardQuiz[];
}

export function ProfileDashboard({
  userEmail,
  displayName,
  initialSubmissions,
  initialInvites,
  initialQuizzes,
}: ProfileDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"responses" | "invites" | "quizzes">(
    "responses"
  );
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [invites, setInvites] = useState(initialInvites);
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleInviteActive = async (inv: DashboardInvite) => {
    const nextState = !inv.is_active;
    setInvites((prev) =>
      prev.map((i) => (i.id === inv.id ? { ...i, is_active: nextState } : i))
    );
    await fetch(`/api/invites/${inv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: nextState }),
    });
  };

  const deleteInvite = async (id: string) => {
    setInvites((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/invites/${id}`, { method: "DELETE" });
  };

  const deleteSubmission = async (id: string) => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/submissions/${id}`, { method: "DELETE" });
  };

  const toggleQuizPublic = async (quiz: DashboardQuiz) => {
    const nextState = !quiz.is_public;
    setQuizzes((prev) =>
      prev.map((q) => (q.id === quiz.id ? { ...q, is_public: nextState } : q))
    );
    await fetch(`/api/quizzes/${quiz.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_public: nextState }),
    });
  };

  const deleteQuiz = async (id: string) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
    await fetch(`/api/quizzes/${id}`, { method: "DELETE" });
  };

  return (
    <div className="px-5 pt-6 pb-10 space-y-5">
      {/* User Header */}
      <header className="rounded-3xl bg-gradient-to-br from-slate-900 to-brand-950 p-5 text-white flex items-center justify-between shadow-soft">
        <div>
          <span className="text-[11px] text-brand-200 block">خوش اومدی</span>
          <h1 className="text-lg font-extrabold">{displayName}</h1>
          <p className="text-[11px] text-slate-300 mt-0.5" dir="ltr">
            {userEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white active:scale-95 transition"
          aria-label="خروج از حساب"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-200/70">
        <button
          type="button"
          onClick={() => setTab("responses")}
          className={`py-2.5 rounded-xl text-xs font-bold transition ${
            tab === "responses"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600"
          }`}
        >
          نتایج ({submissions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("invites")}
          className={`py-2.5 rounded-xl text-xs font-bold transition ${
            tab === "invites"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600"
          }`}
        >
          لینک‌ها ({invites.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("quizzes")}
          className={`py-2.5 rounded-xl text-xs font-bold transition ${
            tab === "quizzes"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600"
          }`}
        >
          آزمون‌ها ({quizzes.length})
        </button>
      </div>

      {/* Tab 1: Received Responses */}
      {tab === "responses" && (
        <section className="space-y-3">
          {submissions.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 border border-slate-100 text-center space-y-3">
              <Sparkles className="w-7 h-7 mx-auto text-brand-500" />
              <p className="text-xs font-bold text-slate-700">
                هنوز نتیجه‌ای روی لینک‌های دعوتت ثبت نشده
              </p>
              <Link
                href="/quizzes"
                className="inline-block px-4 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold"
              >
                ساخت لینک دعوت جدید
              </Link>
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">
                      {sub.vibe_summary?.archetypeEmoji ?? "✨"}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {sub.respondent_name}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {sub.vibe_summary?.archetypeTitle ?? "وایب ثبت‌شده"} • کد{" "}
                        <span className="font-mono font-bold text-slate-700">
                          {sub.match_code}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSubmission(sub.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                    aria-label="حذف این نتیجه"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/result/${sub.match_code}`}
                    className="py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold text-center"
                  >
                    مشاهده تحلیل کامل
                  </Link>
                  <Link
                    href={`/match?codeA=${sub.match_code}`}
                    className="py-2 rounded-xl bg-brand-50 text-brand-700 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>مچ‌چک</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Tab 2: Invite Links & Privacy Toggle */}
      {tab === "invites" && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 text-emerald-800 text-[11px]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              هر وقت بخوای می‌تونی لینک دعوت رو موقتاً غیرفعال کنی تا دیگه کسی
              نتونه باهاش آزمون بده.
            </span>
          </div>

          {invites.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 border border-slate-100 text-center space-y-3">
              <Link2 className="w-7 h-7 mx-auto text-slate-400" />
              <p className="text-xs font-bold text-slate-700">
                هنوز لینک دعوتی نساختی
              </p>
              <Link
                href="/quizzes"
                className="inline-block px-4 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold"
              >
                برو به صفحه آزمون‌ها
              </Link>
            </div>
          ) : (
            invites.map((inv) => {
              const fullUrl =
                typeof window !== "undefined"
                  ? `${window.location.origin}/invite/${inv.code}`
                  : `/invite/${inv.code}`;
              return (
                <div
                  key={inv.id}
                  className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          inv.is_active ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      />
                      <span
                        dir="ltr"
                        className="text-xs font-mono font-bold text-slate-800"
                      >
                        /invite/{inv.code}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inv.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {inv.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(inv.id, fullUrl)}
                      className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      {copiedId === inv.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>کپی لینک</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleInviteActive(inv)}
                      className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1"
                    >
                      {inv.is_active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>توقف</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>فعال‌سازی</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteInvite(inv.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                      aria-label="حذف لینک"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Tab 3: My Custom Quizzes */}
      {tab === "quizzes" && (
        <section className="space-y-3">
          <Link
            href="/quizzes/create"
            className="w-full py-3 rounded-2xl bg-violet-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Wand2 className="w-4 h-4" />
            <span>ساخت آزمون سفارشی جدید</span>
          </Link>

          {quizzes.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 border border-slate-100 text-center space-y-2">
              <p className="text-xs font-bold text-slate-700">
                هنوز آزمون سفارشی نساختی
              </p>
              <p className="text-[11px] text-slate-400">
                می‌تونی آزمون اختصاصی خودت رو طراحی کنی و با بقیه به اشتراک
                بذاری.
              </p>
            </div>
          ) : (
            quizzes.map((q) => (
              <div
                key={q.id}
                className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {q.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                      {q.is_public ? (
                        <>
                          <Globe className="w-3 h-3 text-emerald-600" />
                          <span>عمومی (در اکسپلور)</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3 text-slate-400" />
                          <span>خصوصی</span>
                        </>
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteQuiz(q.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                    aria-label="حذف آزمون"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/quiz/${q.slug}`}
                    className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold text-center"
                  >
                    باز کردن آزمون
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleQuizPublic(q)}
                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    {q.is_public ? "خصوصی کردن" : "عمومی کردن"}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
