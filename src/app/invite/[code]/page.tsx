import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSystemQuizById } from "@/data/defaultQuizzes";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import type { Quiz } from "@/types/database";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = await createClient();

  if (!supabase) {
    return (
      <div className="px-5 pt-16 text-center space-y-4">
        <p className="text-sm text-slate-600">
          دیتابیس هنوز متصل نشده است.
        </p>
        <Link
          href="/quizzes"
          className="inline-block px-5 py-3 rounded-2xl bg-brand-500 text-white text-xs font-bold"
        >
          مشاهده آزمون‌های آماده
        </Link>
      </div>
    );
  }

  const { data: invite } = await supabase
    .from("invite_links")
    .select(
      `
      id,
      code,
      owner_id,
      quiz_id,
      custom_note,
      is_active,
      profiles:owner_id ( display_name )
    `
    )
    .eq("code", code.toLowerCase())
    .maybeSingle();

  if (!invite || !invite.is_active) {
    return (
      <div className="px-5 pt-16 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-3xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-extrabold text-slate-900">
          این لینک دعوت دیگه فعال نیست
        </h1>
        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
          ممکنه سازنده لینک اون رو غیرفعال کرده باشه یا آدرس اشتباه باشه.
        </p>
        <Link
          href="/quizzes"
          className="inline-block px-5 py-3 rounded-2xl bg-brand-500 text-white text-xs font-bold"
        >
          برو به آزمون‌های وایب‌چک
        </Link>
      </div>
    );
  }

  // Load quiz (system fallback or custom DB quiz)
  let quiz: Quiz | undefined = getSystemQuizById(invite.quiz_id);
  if (!quiz) {
    const { data: dbQuiz } = await supabase
      .from("quizzes")
      .select("*")
      .eq("id", invite.quiz_id)
      .maybeSingle();
    if (dbQuiz) quiz = dbQuiz as Quiz;
  }

  if (!quiz) {
    return (
      <div className="px-5 pt-16 text-center space-y-4">
        <p className="text-sm text-slate-600">آزمون مرتبط با این لینک پیدا نشد.</p>
      </div>
    );
  }

  const profileObj = Array.isArray(invite.profiles)
    ? invite.profiles[0]
    : invite.profiles;

  const inviterName =
    (profileObj as { display_name?: string | null } | null)?.display_name ||
    "پارتنرت";

  return (
    <QuizRunner
      quiz={quiz}
      inviteContext={{
        inviteLinkId: invite.id,
        ownerId: invite.owner_id,
        inviterName,
        customNote: invite.custom_note,
      }}
    />
  );
}
