import { createClient } from "@/lib/supabase/server";
import { ResultView } from "@/components/quiz/ResultView";
import type { QuizSubmission } from "@/types/database";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = code.trim().toUpperCase();

  let submission: QuizSubmission | null = null;
  const supabase = await createClient();

  if (supabase) {
    const { data } = await supabase
      .from("quiz_submissions")
      .select("*")
      .eq("match_code", normalizedCode)
      .maybeSingle();

    if (data) {
      submission = data as QuizSubmission;
    }
  }

  return <ResultView code={normalizedCode} initialSubmission={submission} />;
}
