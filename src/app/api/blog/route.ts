import { NextResponse } from "next/server";
import { getAllPosts, getRecommendedPostsByTags } from "@/lib/blog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tagsParam = searchParams.get("tags");

  if (tagsParam) {
    const tags = tagsParam
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const posts = getRecommendedPostsByTags(tags, 3);
    return NextResponse.json({ posts });
  }

  return NextResponse.json({ posts: getAllPosts() });
}
