import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateMatchCode } from "@/lib/vibeAnalyzer";
import type { QuizQuestion } from "@/types/database";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = searchParams.get("q")?.trim();

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ quizzes: [], dbConfigured: false });
  }

  let dbQuery = supabase
    .from("quizzes")
    .select(
      `
      id,
      slug,
      title,
      description,
      category,
      estimated_minutes,
      is_system,
      is_public,
      questions,
      usage_count,
      created_at,
      creator_id,
      profiles:creator_id ( display_name )
    `
    )
    .eq("is_public", true)
    .eq("is_system", false)
    .order("created_at", { ascending: false })
    .limit(40);

  if (category && category !== "all") {
    dbQuery = dbQuery.eq("category", category);
  }

  if (query) {
    dbQuery = dbQuery.ilike("title", `%${query}%`);
  }

  const { data, error } = await dbQuery;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ quizzes: data ?? [], dbConfigured: true });
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "دیتابیس هنوز متصل نشده است." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "برای ساخت و ذخیره آزمون سفارشی، اول وارد حسابت شو." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const isPublic = Boolean(body.isPublic);
    const rawQuestions = (body.questions ?? []) as QuizQuestion[];

    if (!title || title.length < 3) {
      return NextResponse.json(
        { error: "عنوان آزمون باید حداقل ۳ کاراکتر باشد." },
        { status: 400 }
      );
    }

    if (!Array.isArray(rawQuestions) || rawQuestions.length < 3) {
      return NextResponse.json(
        { error: "آزمون سفارشی باید حداقل ۳ سوال داشته باشد." },
        { status: 400 }
      );
    }

    // Auto-distribute dimensionValue for options that don't have one (100% system-driven)
    const normalizedQuestions: QuizQuestion[] = rawQuestions.map((q, qIdx) => {
      if (q.type === "slider") {
        return {
          ...q,
          id: q.id || `cq_${qIdx + 1}`,
          sliderConfig: q.sliderConfig ?? {
            min: 1,
            max: 5,
            minLabel: "کم",
            maxLabel: "زیاد",
          },
        };
      }

      const opts = (q.options ?? []).filter((o) => o.label.trim().length > 0);
      const count = Math.max(1, opts.length);
      const normalizedOptions = opts.map((opt, oIdx) => ({
        ...opt,
        id: opt.id || `cq_${qIdx + 1}_opt_${oIdx + 1}`,
        label: opt.label.trim(),
        dimensionValue:
          typeof opt.dimensionValue === "number"
            ? opt.dimensionValue
            : count === 1
            ? 50
            : Math.round(15 + (oIdx / (count - 1)) * 75),
      }));

      return {
        ...q,
        id: q.id || `cq_${qIdx + 1}`,
        prompt: q.prompt.trim(),
        options: normalizedOptions,
      };
    });

    const slug = `custom-${generateMatchCode().toLowerCase()}`;
    const estimatedMinutes = Math.max(
      1,
      Math.ceil(normalizedQuestions.length / 5)
    );

    const { data, error } = await supabase
      .from("quizzes")
      .insert({
        creator_id: user.id,
        slug,
        title,
        description: description || null,
        category: "custom",
        estimated_minutes: estimatedMinutes,
        is_system: false,
        is_public: isPublic,
        questions: normalizedQuestions,
      })
      .select("id, slug, title, is_public")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ quiz: data }, { status: 201 });
  } catch (err) {
    console.error("Create quiz error:", err);
    return NextResponse.json(
      { error: "خطا در ذخیره آزمون سفارشی." },
      { status: 500 }
    );
  }
}
