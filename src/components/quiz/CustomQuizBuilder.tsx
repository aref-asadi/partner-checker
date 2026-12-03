"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Library,
  Globe,
  Lock,
  Sparkles,
  Check,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { QUESTION_BANK } from "@/data/questionBank";
import { DIMENSION_META } from "@/data/defaultQuizzes";
import type {
  QuestionType,
  QuizQuestion,
  VibeDimension,
} from "@/types/database";

const DIMENSIONS = Object.values(DIMENSION_META);

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "single_choice", label: "چندگزینه‌ای (تک‌انتخاب)" },
  { value: "scenario", label: "سناریوی واقعی" },
  { value: "multi_choice", label: "انتخاب چندتایی (چیپ)" },
  { value: "slider", label: "اسلایدر طیف ۱ تا ۵" },
];

function createEmptyQuestion(index: number): QuizQuestion {
  return {
    id: `custom_q_${Date.now()}_${index}`,
    type: "single_choice",
    dimension: "date_energy",
    prompt: "",
    options: [
      { id: `opt_${Date.now()}_1`, label: "" },
      { id: `opt_${Date.now()}_2`, label: "" },
      { id: `opt_${Date.now()}_3`, label: "" },
    ],
  };
}

export function CustomQuizBuilder() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [showBank, setShowBank] = useState(true);
  const [activeBankCat, setActiveBankCat] = useState(QUESTION_BANK[0].id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addFromBank = (bankQ: QuizQuestion) => {
    const alreadyAdded = questions.some((q) => q.prompt === bankQ.prompt);
    if (alreadyAdded) return;
    setQuestions((prev) => [
      ...prev,
      {
        ...bankQ,
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        options: bankQ.options?.map((o, idx) => ({
          ...o,
          id: `o_${Date.now()}_${idx}`,
        })),
      },
    ]);
  };

  const addBlankQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length + 1)]);
    setShowBank(false);
  };

  const removeQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: string, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const next = { ...q, ...patch };
        if (patch.type === "slider" && !next.sliderConfig) {
          next.sliderConfig = {
            min: 1,
            max: 5,
            minLabel: "خیلی کم",
            maxLabel: "خیلی زیاد",
          };
        }
        if (
          patch.type &&
          patch.type !== "slider" &&
          (!next.options || next.options.length < 2)
        ) {
          next.options = [
            { id: `opt_${Date.now()}_1`, label: "" },
            { id: `opt_${Date.now()}_2`, label: "" },
            { id: `opt_${Date.now()}_3`, label: "" },
          ];
        }
        if (patch.type === "multi_choice" && !next.maxSelections) {
          next.maxSelections = 2;
        }
        return next;
      })
    );
  };

  const updateOptionLabel = (qId: string, optId: string, label: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId || !q.options) return q;
        return {
          ...q,
          options: q.options.map((o) => (o.id === optId ? { ...o, label } : o)),
        };
      })
    );
  };

  const addOption = (qId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId) return q;
        const opts = q.options ?? [];
        if (opts.length >= 5) return q;
        return {
          ...q,
          options: [
            ...opts,
            { id: `opt_${Date.now()}_${opts.length + 1}`, label: "" },
          ],
        };
      })
    );
  };

  const removeOption = (qId: string, optId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId || !q.options || q.options.length <= 2) return q;
        return {
          ...q,
          options: q.options.filter((o) => o.id !== optId),
        };
      })
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError("یه عنوان جذاب (حداقل ۳ کاراکتر) برای آزمونت بنویس.");
      return;
    }

    if (questions.length < 3) {
      setError("حداقل ۳ سوال اضافه کن (می‌تونی از بانک سوال آماده هم برداری).");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.prompt.trim()) {
        setError(`متن سوال شماره ${i + 1} خالیه.`);
        return;
      }
      if (q.type !== "slider") {
        const filled = (q.options ?? []).filter((o) => o.label.trim().length > 0);
        if (filled.length < 2) {
          setError(`سوال شماره ${i + 1} باید حداقل ۲ گزینه پر داشته باشه.`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          isPublic,
          questions,
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        setError("برای ذخیره آزمون سفارشی، اول باید وارد حسابت بشی.");
        setSaving(false);
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "خطا در ساخت آزمون.");
        setSaving(false);
        return;
      }

      router.push(`/quiz/${data.quiz.slug}`);
    } catch {
      setError("خطا در ارتباط با سرور.");
      setSaving(false);
    }
  };

  const currentBank =
    QUESTION_BANK.find((c) => c.id === activeBankCat) ?? QUESTION_BANK[0];

  return (
    <div className="px-5 pt-5 pb-12 space-y-6">
      {/* Header */}
      <header className="flex items-center gap-3">
        <Link
          href="/quizzes"
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-lg font-extrabold text-slate-900">
            ساخت آزمون سفارشی
          </h1>
          <p className="text-[11px] text-slate-500">
            سوال‌ها رو انتخاب کن یا خودت بنویس؛ تحلیل خروجی با سیستمه!
          </p>
        </div>
      </header>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Quiz Metadata Card */}
        <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              عنوان آزمون
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: وایب دیت ایده‌آل از نظر من"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              توضیح کوتاه (اختیاری)
            </label>
            <textarea
              rows={2}
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="چند تا سوال واقعی برای اینکه ببینم چقدر هم‌فرکانسیم..."
              className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none"
            />
          </div>

          {/* Public / Private Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2.5">
              {isPublic ? (
                <Globe className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <Lock className="w-5 h-5 text-slate-500 shrink-0" />
              )}
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {isPublic
                    ? "آزمون عمومی (نمایش در اکسپلور)"
                    : "آزمون خصوصی (فقط با لینک تو)"}
                </p>
                <p className="text-[10px] text-slate-500">
                  {isPublic
                    ? "بقیه کاربرا هم می‌تونن از این آزمون استفاده کنن"
                    : "فقط کسایی که لینکش رو براشون بفرستی می‌بیننش"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPublic((p) => !p)}
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
                isPublic ? "bg-emerald-500" : "bg-slate-300"
              }`}
              aria-label="تغییر وضعیت عمومی یا خصوصی"
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  isPublic ? "-translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </section>

        {/* Question Bank Drawer */}
        <section className="rounded-3xl bg-violet-50/70 border border-violet-100 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-violet-950">
              <Library className="w-4 h-4 text-violet-600" />
              <h2 className="text-xs font-extrabold">بانک سوال آماده</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowBank((p) => !p)}
              className="text-[11px] font-bold text-violet-700"
            >
              {showBank ? "بستن بانک" : "باز کردن بانک"}
            </button>
          </div>

          {showBank && (
            <div className="space-y-3">
              {/* Category pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {QUESTION_BANK.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveBankCat(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition ${
                      activeBankCat === cat.id
                        ? "bg-violet-600 text-white"
                        : "bg-white text-slate-600 border border-violet-100"
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>

              {/* Questions in selected category */}
              <div className="space-y-2">
                {currentBank.questions.map((bq) => {
                  const added = questions.some((q) => q.prompt === bq.prompt);
                  return (
                    <div
                      key={bq.id}
                      className="p-3 rounded-2xl bg-white border border-violet-100 flex items-center justify-between gap-2.5"
                    >
                      <div className="space-y-0.5 flex-1">
                        <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                          {bq.prompt}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {DIMENSION_META[bq.dimension].title}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => addFromBank(bq)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 flex items-center gap-1 transition ${
                          added
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-violet-100 text-violet-700 hover:bg-violet-200"
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>اضافه شد</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>افزودن</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Added / Custom Questions List */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold text-slate-800">
              سوال‌های آزمون تو ({questions.length})
            </h2>
            <button
              type="button"
              onClick={addBlankQuestion}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>سوال دلخواه جدید</span>
            </button>
          </div>

          {questions.length === 0 && (
            <div className="rounded-3xl border-2 border-dashed border-slate-200 p-6 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                هنوز سوالی اضافه نکردی!
              </p>
              <p className="text-[11px] text-slate-400">
                از بانک سوال بالا با یک کلیک سوال بردار یا دکمه «سوال دلخواه
                جدید» رو بزن.
              </p>
            </div>
          )}

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-3xl bg-white p-4 border border-slate-100 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-brand-600">
                  سوال {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                  aria-label="حذف سوال"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                value={q.prompt}
                onChange={(e) =>
                  updateQuestion(q.id, { prompt: e.target.value })
                }
                placeholder="متن سوال رو اینجا بنویس..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
              />

              {/* Type & Dimension selectors */}
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={q.type}
                  onChange={(e) =>
                    updateQuestion(q.id, {
                      type: e.target.value as QuestionType,
                    })
                  }
                  className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <select
                  value={q.dimension}
                  onChange={(e) =>
                    updateQuestion(q.id, {
                      dimension: e.target.value as VibeDimension,
                    })
                  }
                  className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                >
                  {DIMENSIONS.map((d) => (
                    <option key={d.key} value={d.key}>
                      بُعد: {d.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Options or Slider config */}
              {q.type === "slider" ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="text"
                    value={q.sliderConfig?.minLabel ?? ""}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        sliderConfig: {
                          min: 1,
                          max: 5,
                          minLabel: e.target.value,
                          maxLabel: q.sliderConfig?.maxLabel ?? "زیاد",
                        },
                      })
                    }
                    placeholder="برچسب عدد ۱ (کم)"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px]"
                  />
                  <input
                    type="text"
                    value={q.sliderConfig?.maxLabel ?? ""}
                    onChange={(e) =>
                      updateQuestion(q.id, {
                        sliderConfig: {
                          min: 1,
                          max: 5,
                          minLabel: q.sliderConfig?.minLabel ?? "کم",
                          maxLabel: e.target.value,
                        },
                      })
                    }
                    placeholder="برچسب عدد ۵ (زیاد)"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px]"
                  />
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  {(q.options ?? []).map((opt, oIdx) => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400 w-4">
                        {oIdx + 1}.
                      </span>
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) =>
                          updateOptionLabel(q.id, opt.id, e.target.value)
                        }
                        placeholder={`گزینه ${oIdx + 1}`}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-brand-500"
                      />
                      {(q.options?.length ?? 0) > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(q.id, opt.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {(q.options?.length ?? 0) < 5 && (
                    <button
                      type="button"
                      onClick={() => addOption(q.id)}
                      className="text-[11px] font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 pt-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>اضافه کردن گزینه (تا ۵ گزینه)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </section>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs leading-relaxed">
            {error}{" "}
            {error.includes("وارد حسابت") && (
              <Link href="/auth" className="underline font-bold mr-1">
                ورود به حساب
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>انتشار آزمون سفارشی</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
