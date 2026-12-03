"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Mail, Sparkles, Loader2, CheckCircle2 } from "lucide-react";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) throw authError;
      setMessage("لینک ورود به ایمیلت ارسال شد! صندوق ورودی یا اسپم رو چک کن.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطایی در ارسال لینک ورود رخ داد."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) throw authError;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ورود با گوگل در حال حاضر در دسترس نیست."
      );
      setLoading(false);
    }
  };

  return (
    <div className="px-5 pt-10 pb-8 flex flex-col justify-center min-h-[80dvh]">
      <div className="text-center space-y-2 mb-8">
        <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
          <Sparkles className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          ورود به وایب‌چک
        </h1>
        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
          برای ساخت لینک دعوت اختصاصی، طراحی آزمون سفارشی و دیدن جواب‌های
          پارتنرت وارد شو.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft space-y-4">
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition disabled:opacity-60"
        >
          <span>ادامه با حساب گوگل</span>
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="shrink-0 mx-3 text-[11px] text-slate-400">
            یا ورود سریع با ایمیل
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleMagicLink} className="space-y-3">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              آدرس ایمیل
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pr-10 pl-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/20 active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>ارسال لینک ورود بدون رمز</span>
            )}
          </button>
        </form>

        {message && (
          <div className="flex items-start gap-2 p-3 rounded-2xl bg-emerald-50 text-emerald-700 text-xs leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs leading-relaxed">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
