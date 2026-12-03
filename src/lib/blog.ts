import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  emoji: string;
  readMinutes: number;
  date: string;
  budget: string;
  tags: string[];
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

export const BLOG_TAG_LABELS: Record<string, string> = {
  cozy_cafe: "کافه دنج",
  street_walk: "پیاده‌روی و غذای خیابانی",
  home_chill: "دیت خونگی",
  adventure: "هیجان و ماجراجویی",
  nature: "طبیعت‌گردی",
  creative_date: "دیت خلاقانه",
  night_out: "شب‌گردی",
  planned_date: "برنامه‌ریزی‌شده",
  spontaneous: "بداهه و یهویی",
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export function getAllPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  const posts = files.map((filename) => {
    const slug = filename.replace(/\.mdx?$/, "");
    const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8");
    const { data } = matter(raw);

    return {
      slug,
      title: String(data.title ?? slug),
      excerpt: String(data.excerpt ?? ""),
      emoji: String(data.emoji ?? "✨"),
      readMinutes: Number(data.readMinutes ?? 3),
      date: String(data.date ?? "2026-01-01"),
      budget: String(data.budget ?? "متوسط"),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    };
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string): BlogPost | null {
  const candidates = [
    path.join(BLOG_DIR, `${slug}.md`),
    path.join(BLOG_DIR, `${slug}.mdx`),
  ];

  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: String(data.title ?? slug),
    excerpt: String(data.excerpt ?? ""),
    emoji: String(data.emoji ?? "✨"),
    readMinutes: Number(data.readMinutes ?? 3),
    date: String(data.date ?? "2026-01-01"),
    budget: String(data.budget ?? "متوسط"),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    content,
  };
}

export function getRecommendedPostsByTags(
  tags: string[],
  limit = 3
): BlogPostMeta[] {
  const all = getAllPosts();
  if (tags.length === 0) return all.slice(0, limit);

  const scored = all.map((post) => {
    const overlap = post.tags.filter((t) => tags.includes(t)).length;
    return { post, overlap };
  });

  scored.sort((a, b) => b.overlap - a.overlap);
  return scored.slice(0, limit).map((s) => s.post);
}
