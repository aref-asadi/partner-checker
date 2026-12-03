import { Suspense } from "react";
import { MatchCheckerClient } from "@/components/match/MatchCheckerClient";

export const metadata = {
  title: "مچ‌چکر دو نفره",
  description:
    "کد ۶ رقمی خودت و پارتنرت رو وارد کن و درصد تطابق، نقاط قوت و چالش‌های احتمالی رو ببین.",
};

export default function MatchPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 pt-16 text-center text-xs text-slate-400">
          در حال بارگذاری مچ‌چکر...
        </div>
      }
    >
      <MatchCheckerClient />
    </Suspense>
  );
}
