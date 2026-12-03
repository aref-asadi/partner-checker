import Link from "next/link";
import {
  Sparkles,
  HeartHandshake,
  Compass,
  ArrowLeft,
  Link2,
  ShieldCheck,
  Wand2,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="px-5 pt-6 pb-8 space-y-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              وایب‌چک
            </span>
            <p className="text-[11px] text-slate-500 leading-none mt-0.5">
              شناخت واقعی، نه تست‌های کلیشه‌ای
            </p>
          </div>
        </div>
        <Link
          href="/auth"
          className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 active:scale-95 transition"
        >
          ورود / ثبت‌نام
        </Link>
      </header>

      {/* Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 p-6 text-white shadow-soft">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-medium text-brand-200 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          <span>نسل جدید شناخت پارتنر</span>
        </div>

        <h1 className="text-2xl font-extrabold leading-snug mb-3">
          قبل از اینکه وقتت بره، بفهم واقعاً چه وایبی داره!
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          لینک دعوت اختصاصی‌ت رو بفرست تا با چند تا سوال روزمره و واقعی درباره
          دیت، چت و موقعیت‌های روزمره، تحلیل دقیق شخصیتش رو بگیری و میزان مچ
          بودنتون رو بسنجی.
        </p>

        <div className="flex flex-col gap-2.5">
          <Link
            href="/quizzes"
            className="w-full py-3.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-500/25 active:scale-[0.98] transition"
          >
            <span>شروع آزمون وایب‌چک</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link
            href="/match"
            className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 backdrop-blur-md active:scale-[0.98] transition"
          >
            <HeartHandshake className="w-4 h-4 text-brand-300" />
            <span>کد مچ داریم؟ بررسی تطابق دو نفر</span>
          </Link>
        </div>
      </section>

      {/* How it works (3 compact mobile cards) */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-800 px-1">
          چطور کار می‌کنه؟
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm text-center space-y-2">
            <div className="w-9 h-9 mx-auto rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Link2 className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">۱. لینک بفرست</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              پارتنرت بدون نیاز به ثبت‌نام جواب میده
            </p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm text-center space-y-2">
            <div className="w-9 h-9 mx-auto rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">۲. تحلیل بگیر</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              وایب، خط‌قرمزها و سبک رفتارش درمیاد
            </p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-100 shadow-sm text-center space-y-2">
            <div className="w-9 h-9 mx-auto rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">۳. مچ رو بسنج</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              درصد تطابق + ایده دیت مخصوص شما دو تا
            </p>
          </div>
        </div>
      </section>

      {/* Main Feature Cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-800 px-1">
          بخش‌های وایب‌چک
        </h2>

        <Link
          href="/quizzes"
          className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                آزمون پیش‌فرض و آزمون سفارشی
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                از پک‌های آماده استفاده کن یا آزمون خودت رو بساز و عمومی کن
              </p>
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          href="/blog"
          className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                وبلاگ و ایده‌های دیت
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                کجا بریم؟ چیکار کنیم؟ راهنمای دیت‌های متفاوت و غیرتکراری
              </p>
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>
      </section>

      {/* Privacy badge */}
      <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-slate-100/80 text-slate-600 text-xs">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          هر زمان بخوای می‌تونی لینک دعوتت رو غیرفعال کنی یا نتیجه‌ها رو پاک کنی.
        </span>
      </div>
    </div>
  );
}
