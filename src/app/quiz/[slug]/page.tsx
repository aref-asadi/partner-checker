import { notFound } from "next/navigation";
import { getSystemQuizBySlug } from "@/data/defaultQuizzes";
import { createClient } from "@/lib/supabase/server";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import type { Quiz } from "@/types/database";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let quiz: Quiz | undefined = getSystemQuizBySlug(slug);

  if (!quiz) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from("quizzes")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (data) {
        quiz = data as Quiz;
      }
    }
  }

  if (!quiz) {
    notFound();
  }

  return <QuizRunner quiz={quiz} />;
}
