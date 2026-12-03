"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Copy, Check, Eye, PenLine } from "lucide-react";

const TAG_OPTIONS = [
  { id: "cozy_cafe", label: "کافه دنج" },
  { id: "street_walk", label: "پیاده‌روی و غذای خیابانی" },
  { id: "home_chill", label: "دیت خونگی" },
  { id: "adventure", label: "هیجان و ماجراجویی" },
  { id: "nature", label: "طبیعت‌گردی" },
  { id: "creative_date", label: "دیت خلاقانه" },
  { id: "night_out", label: "شب‌گردی" },
  { id: "planned_date", label: "برنامه‌ریزی‌شده" },
  { id: "spontaneous", label: "بداهه و یهویی" },
];

export default function BlogStudioPage() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [excerpt, setExcerpt] = useState("");
  const [budget, setBudget] = useState("اقتصادی تا متوسط");
  const [readMinutes, setReadMinutes] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>(["cozy_cafe"]);
  const [body, setBody] = useState(
    "## ایده اول\nاینجا توضیح بده چرا این دیت جذابه...\n\n> **نکته طلایی:** یه ترفند کوچیک بنویس."
  );
  const [copied, setCopied] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const today = new Date().toISOString().slice(0, 10);
  const safeSlug =
    slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || `date-idea-${today}`;

  const markdownOutput = `---
title: "${title.replace(/"/g, '\\"') || "عنوان مقاله"}"
excerpt: "${excerpt.replace(/"/g, '\\"') || "خلاصه کوتاه مقاله"}"
emoji: "${emoji || "✨"}"
readMinutes: ${readMinutes}
date: "${today}"
budget: "${budget}"
tags:
${selectedTags.map((t) => `  - ${t}`).join("\n")}
---

${body}
`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdownOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdownOutput], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeSlug}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-5 pt-5 pb-12 space-y-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/blog"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">
              استودیو نوشتن مقاله
            </h1>
            <p className="text-[11px] text-slate-500">
              مقاله رو بنویس و فایلش رو توی content/blog بذار
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
        >
          {previewMode ? (
            <>
              <PenLine className="w-3.5 h-3.5" />
              <span>ویرایش</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>خروجی</span>
            </>
          )}
        </button>
      </header>

      {previewMode ? (
        <section className="rounded-3xl bg-slate-900 text-slate-100 p-4 space-y-3">
          <p className="text-[11px] text-brand-300 font-mono" dir="ltr">
            content/blog/{safeSlug}.md
          </p>
          <pre
            dir="rtl"
            className="text-xs leading-relaxed whitespace-pre-wrap font-sans bg-white/5 p-3 rounded-2xl max-h-[55dvh] overflow-y-auto"
          >
            {markdownOutput}
          </pre>
        </section>
      ) : (
        <section className="rounded-3xl bg-white p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="grid grid-cols-4 gap-2">
            <div className="col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                عنوان مقاله
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: ۵ کافه دنج برای قرار اول"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ایموجی
              </label>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full px-2 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center text-base"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نام فایل انگلیسی (slug)
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="first-date-cafes"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-left"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                بودجه تقریبی
              </label>
              <input
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              خلاصه کوتاه (برای کارت وبلاگ و سئو)
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="توضیح ۱-۲ خطی جذاب درباره این ایده دیت..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              تگ‌های وایب (برای پیشنهاد هوشمند بعد از مچ شدن)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map((t) => {
                const active = selectedTags.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition ${
                      active
                        ? "bg-brand-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                متن مقاله (پشتیبانی از ## تیتر و **بولد**)
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={readMinutes}
                onChange={(e) => setReadMinutes(Number(e.target.value) || 3)}
                className="w-16 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-center"
                title="زمان مطالعه (دقیقه)"
              />
            </div>
            <textarea
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed"
            />
          </div>
        </section>
      )}

      {/* Export Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          className="py-3.5 px-3 rounded-2xl bg-brand-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-500/20"
        >
          <Download className="w-4 h-4" />
          <span>دانلود فایل .md</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="py-3.5 px-3 rounded-2xl bg-white border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span>کپی شد!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>کپی متن Markdown</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
