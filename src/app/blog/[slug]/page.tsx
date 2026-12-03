import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Wallet, Sparkles } from "lucide-react";
import {
  getAllPosts,
  getPostBySlug,
  BLOG_TAG_LABELS,
} from "@/lib/blog";

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "مقاله پیدا نشد" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function renderMarkdownBlocks(content: string) {
  const blocks = content
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const trimmed = block.trim();

    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-base font-extrabold text-slate-900 pt-3 pb-1"
        >
          {trimmed.slice(3)}
        </h2>
      );
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={idx} className="text-sm font-extrabold text-slate-800 pt-2">
          {trimmed.slice(4)}
        </h3>
      );
    }

    if (trimmed.startsWith("> ")) {
      return (
        <blockquote
          key={idx}
          className="p-4 rounded-2xl bg-brand-50/70 border-r-4 border-brand-500 text-xs text-brand-950 leading-relaxed"
        >
          {renderInline(trimmed.replace(/^>\s*/gm, ""))}
        </blockquote>
      );
    }

    if (trimmed.split("\n").every((line) => line.trim().startsWith("- "))) {
      const items = trimmed.split("\n").map((l) => l.trim().slice(2));
      return (
        <ul key={idx} className="space-y-2 pr-1">
          {items.map((item, i) => (
            <li
              key={i}
              className="text-sm text-slate-700 leading-relaxed flex items-start gap-2"
            >
              <span className="text-brand-500 font-bold mt-0.5">•</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p key={idx} className="text-sm text-slate-700 leading-7">
        {renderInline(trimmed)}
      </p>
    );
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="px-5 pt-5 pb-12 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به ایده‌های دیت</span>
        </Link>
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

      {/* Article Hero */}
      <header className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-3">
        <div className="text-4xl">{post.emoji}</div>
        <h1 className="text-xl font-extrabold text-slate-900 leading-snug">
          {post.title}
        </h1>
        <p className="text-xs text-slate-500 leading-relaxed">{post.excerpt}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {post.tags.map((t) => (
            <Link
              key={t}
              href={`/blog?tag=${t}`}
              className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700"
            >
              # {BLOG_TAG_LABELS[t] ?? t}
            </Link>
          ))}
        </div>
      </header>

      {/* Article Content */}
      <div className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-3.5">
        {renderMarkdownBlocks(post.content)}
      </div>

      {/* Bottom CTA */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-brand-950 p-5 text-white space-y-3">
        <div className="flex items-center gap-2 text-brand-300 text-xs font-bold">
          <Sparkles className="w-4 h-4" />
          <span>می‌خوای ببینی کدوم دیت به وایب جفتتون می‌خوره؟</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          آزمون وایب‌چک رو با پارتنرت انجام بدین تا سیستم دقیقاً ایده دیت مناسب
          خودتون رو پیشنهاد بده.
        </p>
        <Link
          href="/quizzes"
          className="inline-block w-full py-3 rounded-2xl bg-brand-500 text-white text-xs font-bold text-center"
        >
          شروع آزمون وایب‌چک
        </Link>
      </section>
    </article>
  );
}
