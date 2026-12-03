import Link from "next/link";
import { UserCheck, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";

export const metadata = {
  title: "پروفایل و داشبورد",
};

export default async function ProfilePage() {
  const supabase = await createClient();

  if (!supabase) {
    return (
      <div className="px-5 pt-16 text-center space-y-4">
        <h1 className="text-lg font-extrabold text-slate-900">پروفایل کاربری</h1>
        <p className="text-xs text-slate-500">
          بعد از وارد کردن کلیدهای Supabase، اینجا می‌تونی وارد حسابت بشی و
          لینک‌ها و نتایجت رو مدیریت کنی.
        </p>
        <Link
          href="/auth"
          className="inline-block px-5 py-3 rounded-2xl bg-brand-500 text-white text-xs font-bold"
        >
          صفحه ورود
        </Link>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="px-5 pt-14 pb-10 min-h-[75dvh] flex flex-col justify-center">
        <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-soft text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <UserCheck className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            داشبورد اختصاصی وایب‌چک
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            با ورود به حسابت می‌تونی لینک دعوت شخصی بسازی، جواب‌های پارتنرت رو
            یه جا ببینی، آزمون سفارشی طراحی کنی و هر وقت خواستی لینک‌ها یا
            نتیجه‌ها رو پاک کنی.
          </p>
          <Link
            href="/auth"
            className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 text-white font-bold text-sm block shadow-md shadow-brand-500/20"
          >
            ورود یا ثبت‌نام سریع
          </Link>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>پارتنرت برای جواب دادن نیازی به ثبت‌نام نداره</span>
          </div>
        </div>
      </div>
    );
  }

  const [profileRes, submissionsRes, invitesRes, quizzesRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("quiz_submissions")
        .select("id, match_code, respondent_name, vibe_summary, created_at")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("invite_links")
        .select("id, code, is_active, created_at, quiz_id")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("quizzes")
        .select("id, slug, title, is_public, created_at")
        .eq("creator_id", user.id)
        .eq("is_system", false)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

  const displayName =
    profileRes.data?.display_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "کاربر وایب‌چک";

  return (
    <ProfileDashboard
      userEmail={user.email ?? ""}
      displayName={displayName}
      initialSubmissions={submissionsRes.data ?? []}
      initialInvites={invitesRes.data ?? []}
      initialQuizzes={quizzesRes.data ?? []}
    />
  );
}
