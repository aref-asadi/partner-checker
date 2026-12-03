import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeMatch } from "@/lib/matchAnalyzer";
import type { QuizSubmission } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const codeA = String(body.codeA ?? "").trim().toUpperCase();
    const codeB = String(body.codeB ?? "").trim().toUpperCase();
    const fallbackA = body.fallbackA as QuizSubmission | undefined;
    const fallbackB = body.fallbackB as QuizSubmission | undefined;

    if (!codeA || !codeB) {
      return NextResponse.json(
        { error: "لطفاً هر دو کد ۶ رقمی رو وارد کن." },
        { status: 400 }
      );
    }

    if (codeA === codeB) {
      return NextResponse.json(
        { error: "دو تا کد یکسان وارد کردی! کد خودت و کد پارتنرت رو وارد کن." },
        { status: 400 }
      );
    }

    let subA: QuizSubmission | null = fallbackA ?? null;
    let subB: QuizSubmission | null = fallbackB ?? null;

    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from("quiz_submissions")
        .select("*")
        .in("match_code", [codeA, codeB]);

      if (data && data.length > 0) {
        const foundA = data.find((r) => r.match_code === codeA);
        const foundB = data.find((r) => r.match_code === codeB);
        if (foundA) subA = foundA as QuizSubmission;
        if (foundB) subB = foundB as QuizSubmission;
      }
    }

    if (!subA || !subB) {
      const missing = !subA && !subB ? `${codeA} و ${codeB}` : !subA ? codeA : codeB;
      return NextResponse.json(
        {
          error: `نتیجه‌ای برای کد ${missing} پیدا نشد. مطمئن شو کد رو درست وارد کردی.`,
        },
        { status: 404 }
      );
    }

    const report = analyzeMatch(subA, subB);

    // Best-effort save to match_reports if both records exist in Supabase
    if (supabase && subA.id && subB.id) {
      await supabase
        .from("match_reports")
        .insert({
          submission_a_id: subA.id,
          submission_b_id: subB.id,
          overall_score: report.overallScore,
          dimension_comparison: report.dimensionComparisons,
          strengths: report.strengths,
          friction_points: report.frictionPoints,
          icebreakers: report.icebreakers,
          recommended_blog_tags: report.recommendedBlogTags,
        })
        .then(() => undefined, () => undefined);
    }

    return NextResponse.json({ report });
  } catch (err) {
    console.error("Match API error:", err);
    return NextResponse.json(
      { error: "خطای سرور هنگام بررسی تطابق." },
      { status: 500 }
    );
  }
}
