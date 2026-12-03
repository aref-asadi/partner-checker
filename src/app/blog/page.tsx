import Link from "next/link";
import { Clock, Wallet, ArrowLeft, PenLine, Compass } from "lucide-react";
import { getAllPosts, BLOG_TAG_LABELS } from "@/lib/blog";

export const metadata = {
  title: "وبلاگ و ایده‌های دیت",
  description:
    "ایده‌های واقعی، اقتصادی و غیرتکراری برای دیت رفتن بر اساس وایب و شخصیت هر دو پارتنر.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag: activeTag } = await searchParams;
  const allPosts = getAllPosts();

  const filteredPosts = activeTag
    ? allPosts.filter((p) => p.tags.includes(activeTag))
    : allPosts;

  const availableTags = Array.from(
    new Set(allPosts.flatMap((p) => p.tags))
  );

  return (
    <div className="px-5 pt-6 pb-10 space-y-5">
      <header className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
            <Compass className="w-3.5 h-3.5" />
            <span>راهنمای دیت‌های غیرکلیشه‌ای</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 pt-1">
            ایده‌های دیت و وبلاگ
          </h1>
          <p className="text-xs text-slate-500">
            بر اساس وایب خودت و پارتنرت، بهترین قرار بعدی رو انتخاب کن.
          </p>
        </div>

        <Link
          href="/blog/studio"
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 shrink-0 active:scale-95 transition"
          title="پنل نوشتن مقاله جدید"
        >
          <PenLine className="w-3.5 h-3.5 text-brand-500" />
          <span>استودیو</span>
        </Link>
      </header>

      {/* Vibe Tag Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <Link
          href="/blog"
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            !activeTag
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-600"
          }`}
        >
          همه ایده‌ها
        </Link>
        {availableTags.map((tag) => (
          <Link
            key={tag}
            href={`/blog?tag=${tag}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTag === tag
                ? "bg-brand-500 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {BLOG_TAG_LABELS[tag] ?? tag}
          </Link>
        ))}
      </div>

      {/* Posts List */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 border border-slate-100 text-center space-y-3">
          <p className="text-xs font-bold text-slate-700">
            مقاله‌ای با این فیلتر پیدا نشد.
          </p>
          <Link
            href="/blog"
            className="inline-block px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-bold"
          >
            مشاهده همه مقاله‌ها
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block rounded-3xl bg-white p-5 border border-slate-100 shadow-sm hover:border-brand-200 active:scale-[0.99] transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{post.emoji}</span>
                <div className="flex items-center gap-2.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="w-3.5 h-3.5" />
                    {post.budget}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readMinutes} دقیقه
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600"
                    >
                      {BLOG_TAG_LABELS[t] ?? t}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-bold text-brand-600 inline-flex items-center gap-1 shrink-0">
                  <span>بخون</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
