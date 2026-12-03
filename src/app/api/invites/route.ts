import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMatchCode } from "@/lib/vibeAnalyzer";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "اتصال دیتابیس هنوز تنظیم نشده است." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "برای ساخت لینک دعوت اختصاصی ابتدا وارد حسابت شو." },
        { status: 401 }
      );
    }

    const { quizId, customNote } = await request.json();
    if (!quizId) {
      return NextResponse.json({ error: "شناسه آزمون مشخص نیست." }, { status: 400 });
    }

    const code = generateMatchCode().toLowerCase();

    const { data, error } = await supabase
      .from("invite_links")
      .insert({
        code,
        owner_id: user.id,
        quiz_id: quizId,
        custom_note: customNote?.trim() || null,
        is_active: true,
      })
      .select("id, code")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      id: data.id,
      code: data.code,
      url: `/invite/${data.code}`,
    });
  } catch (err) {
    console.error("Invite API error:", err);
    return NextResponse.json(
      { error: "خطا در ساخت لینک دعوت." },
      { status: 500 }
    );
  }
}
