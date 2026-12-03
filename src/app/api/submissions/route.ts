import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      matchCode,
      quizId,
      inviteLinkId,
      ownerId,
      respondentName,
      answers,
      dimensionScores,
      vibeSummary,
    } = body;

    if (!matchCode || !quizId || !respondentName) {
      return NextResponse.json(
        { error: "اطلاعات ارسالی ناقص است." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      // Allow local/offline preview when Supabase env vars are not set yet
      return NextResponse.json({
        savedToDb: false,
        match_code: matchCode,
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("quiz_submissions")
      .insert({
        match_code: matchCode,
        quiz_id: quizId,
        invite_link_id: inviteLinkId ?? null,
        owner_id: ownerId ?? null,
        respondent_user_id: user?.id ?? null,
        respondent_name: respondentName.trim(),
        answers,
        dimension_scores: dimensionScores,
        vibe_summary: vibeSummary,
      })
      .select("id, match_code")
      .single();

    if (error) {
      console.error("Supabase submission insert error:", error);
      return NextResponse.json(
        { savedToDb: false, match_code: matchCode, warning: error.message },
        { status: 200 }
      );
    }

    return NextResponse.json({
      savedToDb: true,
      id: data.id,
      match_code: data.match_code,
    });
  } catch (err) {
    console.error("Submission API error:", err);
    return NextResponse.json(
      { error: "خطای سرور هنگام ذخیره نتیجه." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (!code) {
    return NextResponse.json({ error: "کد مچ ارسال نشده است." }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ submission: null, dbConfigured: false });
  }

  const { data, error } = await supabase
    .from("quiz_submissions")
    .select("*")
    .eq("match_code", code)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ submission: data, dbConfigured: true });
}
