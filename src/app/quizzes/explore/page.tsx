"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Globe,
  Clock,
  ArrowLeft,
  ArrowRight,
  Wand2,
  Loader2,
  User,
} from "lucide-react";

interface PublicQuizItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  estimated_minutes: number;
  questions: unknown[];
  created_at: string;
  profiles?: { display_name?: string | null } | { display_name?: string | null }[] | null;
}

export default function ExploreQuizzesPage() {
  const [quizzes, setQuizzes] = useState<PublicQuizItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("q", search.trim());
        const res = await fetch(`/api/quizzes?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setQuizzes(data.quizzes ?? []);
      } catch {
        // Ignore abort
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  return (
    <div className="px-5 pt-5 pb-10 space-y-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/quizzes"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">
              اکسپلور آزمون‌های کاربرا
            </h1>
            <p className="text-[11px] text-slate-500">
              آزمون‌های عمومی که بقیه ساختن رو امتحان کن
            </p>
          </div>
        </div>
        <Link
          href="/quizzes/create"
          className="px-3 py-2 rounded-xl bg-brand-500 text-white text-xs font-bold flex items-center gap-1 active:scale-95 transition"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>بساز</span>
        </Link>
      </header>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو توی آزمون‌های عمومی..."
          className="w-full pr-10 pl-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
        />
      </div>

      {loading ? (
        <div className="py-16 flex justify-center text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 border border-slate-100 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-800">
            هنوز آزمون عمومی اینجا نیست!
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            اولین نفری باش که یه آزمون جذاب می‌سازه و برای بقیه عمومی می‌کنه.
          </p>
          <Link
            href="/quizzes/create"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>ساخت اولین آزمون</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => {
            const creatorObj = Array.isArray(quiz.profiles)
              ? quiz.profiles[0]
              : quiz.profiles;
            const creatorName = creatorObj?.display_name || "کاربر وایب‌چک";

            return (
              <div
                key={quiz.id}
                className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                    <User className="w-3.5 h-3.5 text-brand-500" />
                    {creatorName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {quiz.questions?.length ?? 0} سوال • {quiz.estimated_minutes}{" "}
                    دقیقه
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {quiz.title}
                  </h3>
                  {quiz.description && (
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {quiz.description}
                    </p>
                  )}
                </div>

                <Link
                  href={`/quiz/${quiz.slug}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                >
                  <span>شرکت در این آزمون</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
