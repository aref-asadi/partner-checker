import { CustomQuizBuilder } from "@/components/quiz/CustomQuizBuilder";

export const metadata = {
  title: "ساخت آزمون سفارشی",
  description:
    "آزمون اختصاصی خودت رو با سوال‌های دلخواه یا بانک سوال آماده بساز و اگه دوست داشتی عمومی کن.",
};

export default function CreateQuizPage() {
  return <CustomQuizBuilder />;
}
