import { DIMENSION_META } from "@/data/defaultQuizzes";
import type { QuizSubmission, VibeDimension } from "@/types/database";

export interface DimensionComparisonItem {
  dimension: VibeDimension;
  title: string;
  lowLabel: string;
  highLabel: string;
  scoreA: number;
  scoreB: number;
  compatibility: number;
  status: "great" | "balanced" | "watchout";
  note: string;
}

export interface MatchAnalysisResult {
  overallScore: number;
  matchTitle: string;
  matchEmoji: string;
  matchVerdict: string;
  personA: {
    name: string;
    matchCode: string;
    archetypeTitle: string;
    archetypeEmoji: string;
  };
  personB: {
    name: string;
    matchCode: string;
    archetypeTitle: string;
    archetypeEmoji: string;
  };
  dimensionComparisons: DimensionComparisonItem[];
  strengths: string[];
  frictionPoints: string[];
  icebreakers: string[];
  recommendedBlogTags: string[];
}

const ALL_DIMENSIONS: VibeDimension[] = [
  "date_energy",
  "chat_rhythm",
  "conflict_style",
  "personal_space",
  "planning_money",
  "affection_humor",
];

/**
 * 100% system-driven compatibility engine comparing two QuizSubmissions.
 * Evaluates similarity on alignment-sensitive dimensions (chat, space, humor)
 * and healthy complementarity on planning & energy dimensions.
 */
export function analyzeMatch(
  subA: QuizSubmission,
  subB: QuizSubmission
): MatchAnalysisResult {
  const nameA = subA.respondent_name;
  const nameB = subB.respondent_name;

  const dimensionComparisons: DimensionComparisonItem[] = [];
  const strengths: string[] = [];
  const frictionPoints: string[] = [];
  const icebreakers: string[] = [];

  for (const dim of ALL_DIMENSIONS) {
    const meta = DIMENSION_META[dim];
    const scoreA = subA.dimension_scores?.[dim] ?? 50;
    const scoreB = subB.dimension_scores?.[dim] ?? 50;
    const diff = Math.abs(scoreA - scoreB);
    const avg = (scoreA + scoreB) / 2;

    // Slight bonus for moderate complementarity in planning & date energy
    let compatibility = Math.max(15, Math.round(100 - diff * 1.05));
    if (
      (dim === "planning_money" || dim === "date_energy") &&
      diff >= 15 &&
      diff <= 38
    ) {
      compatibility = Math.min(96, compatibility + 10);
    }

    let status: "great" | "balanced" | "watchout" = "balanced";
    if (compatibility >= 76) status = "great";
    else if (compatibility <= 52) status = "watchout";

    const note = buildDimensionNote(dim, nameA, nameB, scoreA, scoreB, diff, avg);

    dimensionComparisons.push({
      dimension: dim,
      title: meta.title,
      lowLabel: meta.lowLabel,
      highLabel: meta.highLabel,
      scoreA,
      scoreB,
      compatibility,
      status,
      note,
    });

    // Populate strengths, friction points, and targeted icebreakers
    if (status === "great") {
      strengths.push(buildStrengthText(dim, avg));
    } else if (status === "watchout") {
      frictionPoints.push(buildFrictionText(dim, nameA, nameB, scoreA, scoreB));
      icebreakers.push(buildIcebreakerForDimension(dim));
    }
  }

  // Weighted overall score
  const weights: Record<VibeDimension, number> = {
    chat_rhythm: 1.15,
    conflict_style: 1.2,
    personal_space: 1.15,
    date_energy: 1.0,
    planning_money: 0.9,
    affection_humor: 1.1,
  };

  let weightedSum = 0;
  let totalWeight = 0;
  for (const item of dimensionComparisons) {
    const w = weights[item.dimension];
    weightedSum += item.compatibility * w;
    totalWeight += w;
  }

  const overallScore = Math.round(weightedSum / totalWeight);

  // Fill fallbacks if very high or very low match
  if (strengths.length === 0) {
    const best = [...dimensionComparisons].sort(
      (a, b) => b.compatibility - a.compatibility
    )[0];
    strengths.push(
      `بهترین نقطه اشتراکتون توی «${best.title}» هست که می‌تونه پایه خوبی برای شناخت بیشتر باشه.`
    );
  }

  if (frictionPoints.length === 0) {
    frictionPoints.push(
      "تفاوت حاد و نگران‌کننده‌ای دیده نمیشه؛ فقط مراقب باشین توی روزهای شلوغ انتظاراتتون رو شفاف بگین."
    );
  }

  const fallbackIcebreakers = [
    "اگه همین الان بگن تا ۲ ساعت دیگه باید یه دیت غیرمنتظره بچینیم، اولین جایی که به ذهنت میرسه کجاست؟",
    "کوچیک‌ترین کاری که یه پارتنر می‌تونه بکنه و کل روزت رو بسازه چیه؟",
    "توی یه رابطه چه چیزی برات خط قرمزه که شاید خیلی از آدم‌های دیگه اصلاً بهش توجه نکنن؟",
  ];
  for (const fb of fallbackIcebreakers) {
    if (icebreakers.length >= 3) break;
    if (!icebreakers.includes(fb)) icebreakers.push(fb);
  }

  const { matchTitle, matchEmoji, matchVerdict } = getVerdict(
    overallScore,
    nameA,
    nameB
  );

  // Combine ideal date tags from both profiles for Step 5 Blog recommendations
  const combinedTags = Array.from(
    new Set([
      ...(subA.vibe_summary?.idealDateTags ?? []),
      ...(subB.vibe_summary?.idealDateTags ?? []),
    ])
  ).slice(0, 4);

  return {
    overallScore,
    matchTitle,
    matchEmoji,
    matchVerdict,
    personA: {
      name: nameA,
      matchCode: subA.match_code,
      archetypeTitle: subA.vibe_summary?.archetypeTitle ?? "وایب خاص",
      archetypeEmoji: subA.vibe_summary?.archetypeEmoji ?? "✨",
    },
    personB: {
      name: nameB,
      matchCode: subB.match_code,
      archetypeTitle: subB.vibe_summary?.archetypeTitle ?? "وایب خاص",
      archetypeEmoji: subB.vibe_summary?.archetypeEmoji ?? "✨",
    },
    dimensionComparisons,
    strengths: strengths.slice(0, 3),
    frictionPoints: frictionPoints.slice(0, 3),
    icebreakers: icebreakers.slice(0, 3),
    recommendedBlogTags:
      combinedTags.length > 0 ? combinedTags : ["cozy_cafe", "street_walk"],
  };
}

function getVerdict(score: number, nameA: string, nameB: string) {
  if (score >= 82) {
    return {
      matchTitle: "هم‌فرکانسِ کمیاب!",
      matchEmoji: "🔥",
      matchVerdict: `${nameA} و ${nameB} توی ریتم روزمره و جنس ارتباط خیلی شبیه هم فکر می‌کنن؛ بدون نیاز به نقش بازی کردن کنار هم راحتین.`,
    };
  }
  if (score >= 68) {
    return {
      matchTitle: "مچ جذاب و مکمل",
      matchEmoji: "✨",
      matchVerdict: `ترکیب ${nameA} و ${nameB} تعادل خیلی خوبی داره؛ اشتراکاتتون زیاده و تفاوت‌های کوچیکتون رابطه رو از یکنواختی درمیاره.`,
    };
  }
  if (score >= 52) {
    return {
      matchTitle: "جذاب ولی نیازمند گفتگو",
      matchEmoji: "⚖️",
      matchVerdict: `بین ${nameA} و ${nameB} کشش و کنجکاوی هست، اما توی چند تا عادت روزمره فرق دارین که اگه از اول روشون توافق کنین، عالی پیش میره.`,
    };
  }
  return {
    matchTitle: "دو دنیای متفاوت!",
    matchEmoji: "🌗",
    matchVerdict: `${nameA} و ${nameB} سبک زندگی و ارتباط خیلی متفاوتی دارن؛ این رابطه می‌تونه تجربه جدیدی باشه به شرطی که هر دو حوصله شناخت دنیای هم رو داشته باشین.`,
  };
}

function buildDimensionNote(
  dim: VibeDimension,
  nameA: string,
  nameB: string,
  scoreA: number,
  scoreB: number,
  diff: number,
  avg: number
): string {
  if (diff <= 18) {
    switch (dim) {
      case "date_energy":
        return avg >= 55
          ? "هر دو پایه گشت‌وگذار و دیت‌های پرانرژی هستین."
          : "هر دو فضاهای دنج، آروم و بی‌تکلف رو ترجیح میدین.";
      case "chat_rhythm":
        return avg >= 55
          ? "هر دو از چت و در جریان بودن روزمره هم انرژی می‌گیرین."
          : "هیچ‌کدوم روی پیام لحظه‌ای حساس نیستین و دیدار حضوری رو ترجیح میدین.";
      case "conflict_style":
        return avg >= 55
          ? "هر دو اهل حرف زدن مستقیم و حل کردن سریع دلخوری‌ها هستین."
          : "هر دو موقع ناراحتی اول یه کم فضا و آرامش لازم دارین.";
      case "personal_space":
        return avg >= 55
          ? "نگاهتون به شفافیت و اشتراک گذاشتن جزئیات خیلی به هم نزدیکه."
          : "هر دو روی استقلال و زمان تنهایی ارزش زیادی می‌ذارین.";
      case "planning_money":
        return "توقعتون از هماهنگی دیت، وقت‌شناسی و تقسیم هزینه هم‌راستاست.";
      case "affection_humor":
        return avg >= 55
          ? "هر دو زبان محبت صمیمی، توجه به جزئیات و همدلی رو می‌فهمین."
          : "شوخی، کل‌کل و رفاقت بینتون به شکل طبیعی جریان داره.";
    }
  }

  const higher = scoreA > scoreB ? nameA : nameB;
  const lower = scoreA > scoreB ? nameB : nameA;

  switch (dim) {
    case "date_energy":
      return `${higher} بیشتر پایه هیجان و جاهای جدیده، در حالی که ${lower} دیت‌های آروم‌تر رو ترجیح میده.`;
    case "chat_rhythm":
      return `${higher} به چت و پیگیری روزمره بیشتر نیاز داره، ولی ${lower} ریتم کم‌چت‌تری داره.`;
    case "conflict_style":
      return `${higher} می‌خواد همون لحظه حرف بزنه و حلش کنه، اما ${lower} اول به زمان برای آروم شدن نیاز داره.`;
    case "personal_space":
      return `${lower} به زمان تنهایی و حریم شخصی بیشتری نیاز داره نسبت به ${higher}.`;
    case "planning_money":
      return `${higher} روی نظم و برنامه‌ریزی دیت حساس‌تره، و ${lower} راحت‌تر و بداهه‌تر پیش میره.`;
    case "affection_humor":
      return `${higher} بیشتر دنبال ابراز محبت و همدلیه، در حالی که ${lower} از مسیر شوخی و کل‌کل صمیمی میشه.`;
  }
}

function buildStrengthText(dim: VibeDimension, avg: number): string {
  switch (dim) {
    case "date_energy":
      return avg >= 55
        ? "سلیقه دیت مشابه: هر دو از کشف جاهای جدید و برنامه‌های پرانرژی لذت می‌برین."
        : "سلیقه دیت مشابه: هر دو عاشق دیت‌های دنج، کافه‌های آروم و وقت‌گذرانی بی‌استرسین.";
    case "chat_rhythm":
      return "ریتم پیام دادن هماهنگ: احتمال سوءتفاهم روی سین کردن و دیر جواب دادن خیلی کمه.";
    case "conflict_style":
      return "سبک هم‌راستا در حل اختلاف: موقع دلخوری مدل برخوردتون همدیگه رو تشدید نمی‌کنه.";
    case "personal_space":
      return "درک متقابل از مرزها: نگاهتون به فضای شخصی و سوشال مدیا خیلی نزدیکه.";
    case "planning_money":
      return "هماهنگی توی برنامه‌ریزی دیت: روی قرار گذاشتن و مدیریت هزینه‌ها راحت به توافق می‌رسین.";
    case "affection_humor":
      return "هم‌زبانی در توجه و شوخ‌طبعی: روش ابراز علاقه و شوخی کردن هم رو خوب درک می‌کنین.";
  }
}

function buildFrictionText(
  dim: VibeDimension,
  nameA: string,
  nameB: string,
  scoreA: number,
  scoreB: number
): string {
  const higher = scoreA > scoreB ? nameA : nameB;
  const lower = scoreA > scoreB ? nameB : nameA;

  switch (dim) {
    case "chat_rhythm":
      return `تفاوت در ریتم چت: ممکنه ${higher} دیر جواب دادن ${lower} رو به پای بی‌توجهی بذاره، در حالی که فقط سبک چتش فرق داره.`;
    case "conflict_style":
      return `تله بحث و دلخوری: ${higher} اصرار به حل فوری داره و ${lower} ممکنه عقب بکشه؛ بهتره قبلش روی یه «زمان استراحت مشخص» توافق کنین.`;
    case "personal_space":
      return `تعادل تنهایی و نزدیکی: ${lower} برای شارژ شدن به زمان تنهایی بیشتری نیاز داره که نباید برای ${higher} حس فاصله ایجاد کنه.`;
    case "date_energy":
      return `تفاوت انرژی بیرون رفتن: بهتره یه در میون بین دیت‌های دنج و برنامه‌های پرانرژی چرخش بدین تا هر دو راضی باشین.`;
    case "planning_money":
      return `نظم و وقت‌شناسی: ${higher} روی برنامه‌ریزی و سر وقت رسیدن حساس‌تر از ${lower} هست.`;
    case "affection_humor":
      return `تفاوت در زبان محبت: گاهی شوخی‌های ${lower} ممکنه برای ${higher} کافی به نظر نرسه، یا جدی بودن ${higher} فضا رو سنگین کنه.`;
  }
}

function buildIcebreakerForDimension(dim: VibeDimension): string {
  switch (dim) {
    case "chat_rhythm":
      return "وقتی وسط روز سرت شلوغه، یه پیام کوتاه «بعداً حرف می‌زنیم» برات کافیه یا کلاً چت روزانه برات مهم نیست؟";
    case "conflict_style":
      return "وقتی از دستم دلخور میشی، دوست داری همون لحظه بشینیم حرف بزنیم یا اول چند ساعت تنها باشی؟";
    case "personal_space":
      return "توی هفته چقدر زمان تنهایی برای خودت لازم داری تا حس نکنی تحت فشاری؟";
    case "date_energy":
      return "یه شب روتین آروم رو بیشتر ترجیح میدی یا اینکه هر هفته یه جای جدید رو کشف کنیم؟";
    case "planning_money":
      return "سر قرارها چقدر روی وقت‌شناسی و از قبل برنامه‌ریزی کردن حساسی؟";
    case "affection_humor":
      return "چه موقعی از شوخی و کل‌کل حس می‌کنی دیگه از خط قرمزش رد شده؟";
  }
}
