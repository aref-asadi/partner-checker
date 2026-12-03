"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check,
  Loader2,
  MessageCircleHeart,
} from "lucide-react";
import type { Quiz, QuizSubmission } from "@/types/database";
import { analyzeQuizSubmission, generateMatchCode } from "@/lib/vibeAnalyzer";

interface QuizRunnerProps {
  quiz: Quiz;
  inviteContext?: {
    inviteLinkId: string;
    ownerId: string;
    inviterName: string;
    customNote?: string | null;
  };
}

export function QuizRunner({ quiz, inviteContext }: QuizRunnerProps) {
  const router = useRouter();
  const questions = quiz.questions;

  // step = -1 is the welcome/name screen, 0..N-1 are questions
  const [step, setStep] = useState<number>(-1);
  const [respondentName, setRespondentName] = useState("");
  const [answers, setAnswers] = useState<
    Record<string, string | string[] | number>
  >({});
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitting, setSubmitting] = useState(false);

  const currentQuestion = step >= 0 ? questions[step] : null;
  const progress =
    step < 0 ? 0 : Math.round(((step + 1) / questions.length) * 100);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!respondentName.trim()) return;
    setDirection(1);
    setStep(0);
  };

  const handleSingleSelect = (questionId: string, optionId: string) => {
    const updated = { ...answers, [questionId]: optionId };
    setAnswers(updated);

    // Smooth auto-advance after short tactile delay
    setTimeout(() => {
      if (step < questions.length - 1) {
        setDirection(1);
        setStep((prev) => prev + 1);
      } else {
        finishQuiz(updated);
      }
    }, 240);
  };

  const handleMultiToggle = (
    questionId: string,
    optionId: string,
    maxSelections: number
  ) => {
    const prev = (answers[questionId] as string[]) ?? [];
    if (prev.includes(optionId)) {
      setAnswers({
        ...answers,
        [questionId]: prev.filter((id) => id !== optionId),
      });
    } else if (prev.length < maxSelections) {
      setAnswers({
        ...answers,
        [questionId]: [...prev, optionId],
      });
    }
  };

  const handleSliderChange = (questionId: string, val: number) => {
    setAnswers({ ...answers, [questionId]: val });
  };

  const handleNext = () => {
    if (!currentQuestion) return;
    // Ensure slider has a default value if untouched
    let nextAnswers = answers;
    if (
      currentQuestion.type === "slider" &&
      answers[currentQuestion.id] === undefined
    ) {
      nextAnswers = { ...answers, [currentQuestion.id]: 3 };
      setAnswers(nextAnswers);
    }

    if (step < questions.length - 1) {
      setDirection(1);
      setStep((prev) => prev + 1);
    } else {
      finishQuiz(nextAnswers);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setStep((prev) => Math.max(-1, prev - 1));
  };

  const finishQuiz = async (
    finalAnswers: Record<string, string | string[] | number>
  ) => {
    if (submitting) return;
    setSubmitting(true);

    const { dimensionScores, vibeSummary } = analyzeQuizSubmission(
      questions,
      finalAnswers
    );
    const matchCode = generateMatchCode();

    const localSubmission: QuizSubmission = {
      id: crypto.randomUUID(),
      match_code: matchCode,
      quiz_id: quiz.id,
      invite_link_id: inviteContext?.inviteLinkId ?? null,
      owner_id: inviteContext?.ownerId ?? null,
      respondent_user_id: null,
      respondent_name: respondentName.trim(),
      answers: finalAnswers,
      dimension_scores: dimensionScores,
      vibe_summary: vibeSummary,
      created_at: new Date().toISOString(),
    };

    // Save locally so the result page works instantaneously & offline/before DB setup
    try {
      localStorage.setItem(
        `vibecheck_result_${matchCode}`,
        JSON.stringify({
          submission: localSubmission,
          quizTitle: quiz.title,
          quizSlug: quiz.slug,
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    try {
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchCode,
          quizId: quiz.id,
          inviteLinkId: inviteContext?.inviteLinkId ?? null,
          ownerId: inviteContext?.ownerId ?? null,
          respondentName: respondentName.trim(),
          answers: finalAnswers,
          dimensionScores,
          vibeSummary,
        }),
      });
    } catch {
      // Fallback already persisted in localStorage
    }

    router.push(`/result/${matchCode}`);
  };

  // ======================== Welcome / Name Screen ========================
  if (step === -1) {
    return (
      <div className="px-5 pt-8 pb-10 min-h-[82dvh] flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft space-y-5"
        >
          {inviteContext && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-brand-50 text-brand-700">
              <MessageCircleHeart className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">
                  {inviteContext.inviterName} برات لینک وایب‌چک فرستاده!
                </p>
                {inviteContext.customNote && (
                  <p className="mt-1 text-brand-600/90">
                    «{inviteContext.customNote}»
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              {questions.length} سوال • حدود {quiz.estimated_minutes} دقیقه
            </span>
            <h1 className="text-xl font-extrabold text-slate-900">
              {quiz.title}
            </h1>
            {quiz.description && (
              <p className="text-xs text-slate-500 leading-relaxed">
                {quiz.description}
              </p>
            )}
          </div>

          <form onSubmit={handleStart} className="space-y-4 pt-1">
            <div>
              <label
                htmlFor="respondentName"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                اسمت یا لقبت چیه؟
              </label>
              <input
                id="respondentName"
                type="text"
                required
                maxLength={32}
                value={respondentName}
                onChange={(e) => setRespondentName(e.target.value)}
                placeholder="مثلاً: سارا، علی، ممد..."
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                نیازی به ثبت‌نام نیست؛ فقط برای نمایش روی کارت نتیجه لازمه.
              </p>
            </div>

            <button
              type="submit"
              disabled={!respondentName.trim()}
              className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
            >
              <span>شروع کنیم</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // ======================== Active Question Screen ========================
  if (!currentQuestion) return null;

  const isMulti = currentQuestion.type === "multi_choice";
  const isSlider = currentQuestion.type === "slider";
  const isScenario = currentQuestion.type === "scenario";
  const currentAnswer = answers[currentQuestion.id];
  const selectedMulti = Array.isArray(currentAnswer) ? currentAnswer : [];
  const sliderVal =
    typeof currentAnswer === "number"
      ? currentAnswer
      : Math.ceil(
          ((currentQuestion.sliderConfig?.min ?? 1) +
            (currentQuestion.sliderConfig?.max ?? 5)) /
            2
        );

  const canProceedManual =
    (isMulti && selectedMulti.length > 0) || isSlider;

  return (
    <div className="px-5 pt-5 pb-10 min-h-[82dvh] flex flex-col">
      {/* Top Progress Header */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 active:scale-95 transition"
            aria-label="سوال قبلی"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center">
            {currentQuestion.round && (
              <span className="text-[11px] font-bold text-brand-600 block">
                راند {currentQuestion.round}
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500">
              سوال {step + 1} از {questions.length}
            </span>
          </div>

          <div className="w-9 text-left text-xs font-bold text-slate-400">
            {progress}%
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-l from-brand-500 to-rose-400"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          />
        </div>
      </div>

      {/* Animated Question Body */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentQuestion.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
            transition={{ duration: 0.22 }}
            className="space-y-5 flex-1"
          >
            {/* Question Prompt Card */}
            <div
              className={`rounded-3xl p-5 border ${
                isScenario
                  ? "bg-slate-900 text-white border-slate-800 shadow-soft"
                  : "bg-white text-slate-900 border-slate-100 shadow-sm"
              }`}
            >
              {currentQuestion.subtitle && (
                <span
                  className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-2.5 ${
                    isScenario
                      ? "bg-brand-500/20 text-brand-300"
                      : "bg-brand-50 text-brand-600"
                  }`}
                >
                  {currentQuestion.subtitle}
                </span>
              )}
              <h2 className="text-base font-extrabold leading-relaxed">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* Single Choice & Scenario Options */}
            {(currentQuestion.type === "single_choice" || isScenario) &&
              currentQuestion.options && (
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = currentAnswer === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          handleSingleSelect(currentQuestion.id, opt.id)
                        }
                        className={`w-full text-right p-4 rounded-2xl border transition-all flex items-center gap-3 active:scale-[0.98] ${
                          isSelected
                            ? "bg-brand-50 border-brand-500 text-brand-900 shadow-sm"
                            : "bg-white border-slate-200/80 text-slate-800 hover:border-brand-300"
                        }`}
                      >
                        {opt.emoji && (
                          <span className="text-xl shrink-0">{opt.emoji}</span>
                        )}
                        <span className="text-sm font-medium leading-relaxed flex-1">
                          {opt.label}
                        </span>
                        {isSelected && (
                          <span className="w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Multi Choice Chips */}
            {isMulti && currentQuestion.options && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = selectedMulti.includes(opt.id);
                    const max = currentQuestion.maxSelections ?? 2;
                    const isDisabled = !isSelected && selectedMulti.length >= max;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() =>
                          handleMultiToggle(currentQuestion.id, opt.id, max)
                        }
                        className={`px-4 py-3 rounded-2xl border text-sm font-medium flex items-center gap-2 transition active:scale-95 ${
                          isSelected
                            ? "bg-brand-500 border-brand-500 text-white shadow-sm"
                            : isDisabled
                            ? "bg-slate-100 border-slate-200 text-slate-400 opacity-60"
                            : "bg-white border-slate-200 text-slate-800"
                        }`}
                      >
                        {opt.emoji && <span>{opt.emoji}</span>}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 px-1">
                  انتخاب‌شده: {selectedMulti.length} از{" "}
                  {currentQuestion.maxSelections ?? 2}
                </p>
              </div>
            )}

            {/* Slider Input */}
            {isSlider && currentQuestion.sliderConfig && (
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <div className="flex justify-center">
                  <span className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 text-2xl font-extrabold flex items-center justify-center border border-brand-100">
                    {sliderVal}
                  </span>
                </div>

                <div className="space-y-3">
                  <input
                    type="range"
                    min={currentQuestion.sliderConfig.min}
                    max={currentQuestion.sliderConfig.max}
                    step={1}
                    value={sliderVal}
                    onChange={(e) =>
                      handleSliderChange(
                        currentQuestion.id,
                        Number(e.target.value)
                      )
                    }
                    className="w-full accent-brand-500 h-2 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-medium text-slate-500 gap-4">
                    <span className="max-w-[45%]">
                      {currentQuestion.sliderConfig.minLabel}
                    </span>
                    <span className="max-w-[45%] text-left">
                      {currentQuestion.sliderConfig.maxLabel}
                    </span>
                  </div>
                </div>

                {/* Quick tap numbers for easier mobile selection */}
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSliderChange(currentQuestion.id, n)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition ${
                        sliderVal === n
                          ? "bg-brand-500 text-white shadow-sm"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Action Button for Multi-choice & Slider */}
        {(isMulti || isSlider) && (
          <div className="pt-6 mt-auto">
            <button
              type="button"
              disabled={!canProceedManual || submitting}
              onClick={handleNext}
              className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {step === questions.length - 1
                      ? "مشاهده تحلیل وایب"
                      : "سوال بعدی"}
                  </span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        {submitting && !isMulti && !isSlider && (
          <div className="pt-6 flex items-center justify-center gap-2 text-brand-600 text-sm font-bold">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>در حال تحلیل وایب...</span>
          </div>
        )}
      </div>
    </div>
  );
}
