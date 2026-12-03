import type {
  QuizQuestion,
  VibeDimension,
  VibeSummary,
} from "@/types/database";

const ALL_DIMENSIONS: VibeDimension[] = [
  "date_energy",
  "chat_rhythm",
  "conflict_style",
  "personal_space",
  "planning_money",
  "affection_humor",
];

/**
 * Computes normalized 0-100 dimension scores and a human-readable Persian VibeSummary
 * purely from the user's answers (100% system-analyzed, no manual red/green flags).
 */
export function analyzeQuizSubmission(
  questions: QuizQuestion[],
  answers: Record<string, string | string[] | number>
): {
  dimensionScores: Record<VibeDimension, number>;
  vibeSummary: VibeSummary;
} {
  const buckets: Record<VibeDimension, number[]> = {
    date_energy: [],
    chat_rhythm: [],
    conflict_style: [],
    personal_space: [],
    planning_money: [],
    affection_humor: [],
  };

  const collectedTags: string[] = [];

  for (const q of questions) {
    const answer = answers[q.id];
    if (answer === undefined || answer === null) continue;

    if (q.type === "slider" && typeof answer === "number") {
      const min = q.sliderConfig?.min ?? 1;
      const max = q.sliderConfig?.max ?? 5;
      let normalized = Math.round(((answer - min) / Math.max(1, max - min)) * 100);
      // For q16 (Me-Time slider), higher Me-Time = lower personal_space entanglement
      if (q.id === "q16") {
        normalized = 100 - normalized;
      }
      buckets[q.dimension].push(normalized);
    } else if (
      (q.type === "single_choice" || q.type === "scenario") &&
      typeof answer === "string"
    ) {
      const opt = q.options?.find((o) => o.id === answer);
      if (opt) {
        if (typeof opt.dimensionValue === "number") {
          buckets[q.dimension].push(opt.dimensionValue);
        }
        if (opt.tag) collectedTags.push(opt.tag);
      }
    } else if (q.type === "multi_choice" && Array.isArray(answer)) {
      const values: number[] = [];
      for (const optId of answer) {
        const opt = q.options?.find((o) => o.id === optId);
        if (opt) {
          if (typeof opt.dimensionValue === "number") {
            values.push(opt.dimensionValue);
          }
          if (opt.tag) collectedTags.push(opt.tag);
        }
      }
      if (values.length > 0) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        buckets[q.dimension].push(Math.round(avg));
      }
    }
  }

  const dimensionScores = {} as Record<VibeDimension, number>;
  for (const dim of ALL_DIMENSIONS) {
    const vals = buckets[dim];
    if (vals.length > 0) {
      dimensionScores[dim] = Math.round(
        vals.reduce((sum, v) => sum + v, 0) / vals.length
      );
    } else {
      dimensionScores[dim] = 50; // Neutral baseline if dimension wasn't covered in a short pack
    }
  }

  const vibeSummary = buildVibeSummary(dimensionScores, collectedTags);
  return { dimensionScores, vibeSummary };
}

function buildVibeSummary(
  scores: Record<VibeDimension, number>,
  tags: string[]
): VibeSummary {
  // Pick archetype based on strongest signals
  let archetypeTitle = "متعادل و منعطف";
  let archetypeEmoji = "✨";
  let tagline = "هم پایه جمع و هیجانه، هم قدر یه شب آروم و صمیمی رو می‌دونه.";

  if (scores.date_energy <= 40 && scores.conflict_style >= 60) {
    archetypeTitle = "دنج‌بازِ رک و صمیمی";
    archetypeEmoji = "☕";
    tagline =
      "عاشق فضاهای آروم و مکالمه‌های عمیقه؛ اهل بازی دادن نیست و حرفش رو مستقیم می‌زنه.";
  } else if (scores.date_energy >= 68 && scores.affection_humor <= 45) {
    archetypeTitle = "پایه ماجراجویی و کل‌کل";
    archetypeEmoji = "⚡";
    tagline =
      "انرژی بالایی داره، باهاش حوصله‌ت سر نمیره و رابطه رو با شوخی و تجربه‌های جدید زنده نگه می‌داره.";
  } else if (scores.chat_rhythm >= 68 && scores.affection_humor >= 65) {
    archetypeTitle = "گرم، پیگیر و رمانتیک";
    archetypeEmoji = "💌";
    tagline =
      "حضور و توجه براش خیلی مهمه؛ جزئیات رو یادش می‌مونه و دوست داره حسش رو واضح نشون بده.";
  } else if (scores.personal_space <= 38 && scores.planning_money <= 45) {
    archetypeTitle = "آزاد، بی‌تکلف و مستقل";
    archetypeEmoji = "🌿";
    tagline =
      "دنبال رابطه بدون فشار و کنترل‌گریه؛ فضای شخصی خودش و پارتنرش رو خیلی جدی می‌گیره.";
  } else if (scores.planning_money >= 68 && scores.conflict_style >= 60) {
    archetypeTitle = "منظم، شفاف و قابل‌اعتماد";
    archetypeEmoji = "🎯";
    tagline =
      "تکلیفش با خودش معلومه؛ روی وقت‌شناسی و شفافیت توی رابطه حساب باز می‌کنه.";
  } else if (scores.date_energy <= 42 && scores.personal_space <= 45) {
    archetypeTitle = "آرام، انتخاب‌گر و عمیق";
    archetypeEmoji = "🌙";
    tagline =
      "برای هر کسی انرژی نمی‌ذاره؛ توی فضای آروم و بدون هیاهو بهترین نسخه خودشه.";
  }

  const highlights: string[] = [];
  const watchouts: string[] = [];

  // Date Energy
  if (scores.date_energy >= 65) {
    highlights.push("پایه تجربه‌های جدید، گشت‌وگذار و دیت‌های پرانرژی");
  } else if (scores.date_energy <= 40) {
    highlights.push("طرفدار دیت‌های دنج، کافه‌های آروم و وقت‌گذرانی بی‌استرس");
  } else {
    highlights.push("تعادل خوب بین شب‌های آرام و برنامه‌های هیجان‌انگیز");
  }

  // Chat Rhythm
  if (scores.chat_rhythm >= 68) {
    highlights.push("در طول روز ارتباط فعال و پیوسته رو دوست داره");
    watchouts.push("دیر جواب دادن بدون اطلاع دادن می‌تونه سریع تو ذوقش بزنه");
  } else if (scores.chat_rhythm <= 38) {
    highlights.push("کیفیت دیدار حضوری رو به چت کردن مداوم ترجیح میده");
    watchouts.push("انتظار پیام لحظه‌به‌لحظه ممکنه بهش حس فشار بده");
  }

  // Conflict Style
  if (scores.conflict_style >= 68) {
    highlights.push("توی دلخوری‌ها رک و مستقیمه و دنبال حل کردن موضوعه");
    watchouts.push("سکوت طولانی یا بی‌تفاوتی وسط بحث اذیتش می‌کنه");
  } else if (scores.conflict_style <= 38) {
    highlights.push("موقع ناراحتی ترجیح میده اول آروم شه تا حرف اشتباهی نزنه");
    watchouts.push("اگه وسط ناراحتی بهش فضا داده نشه، ممکنه گارد بگیره");
  }

  // Personal Space
  if (scores.personal_space <= 38) {
    highlights.push("به حریم شخصی و استقلال هر دو طرف احترام می‌ذاره");
    watchouts.push("کنترل‌گری یا نداشتن زمان تنهایی سریع خسته‌ش می‌کنه");
  } else if (scores.personal_space >= 68) {
    highlights.push("اهل شفافیت بالا و شریک کردن پارتنر توی دنیای خودشه");
  }

  // Planning & Money
  if (scores.planning_money >= 68) {
    watchouts.push("روی بدقولی و بی‌برنامگی حساسیت نسبی داره");
  } else if (scores.planning_money <= 35) {
    highlights.push("آدم راحت و بداهه‌ست و سخت‌گیری بی‌مورد روی جزئیات نداره");
  }

  // Affection & Humor
  if (scores.affection_humor <= 40) {
    highlights.push("شوخ‌طبعی، کل‌کل و فضای رفاقتی براش ستون رابطه‌ست");
  } else if (scores.affection_humor >= 68) {
    highlights.push("همدلی، توجه به جزئیات و ابراز محبت براش اولویت داره");
  }

  if (watchouts.length === 0) {
    watchouts.push("شفافیت در انتظارات از روز اول بهترین راه ارتباط با این فرده");
  }

  const uniqueTags = Array.from(new Set(tags)).slice(0, 4);

  return {
    archetypeTitle,
    archetypeEmoji,
    tagline,
    highlights: highlights.slice(0, 3),
    watchouts: watchouts.slice(0, 2),
    idealDateTags: uniqueTags.length > 0 ? uniqueTags : ["cozy_cafe", "street_walk"],
  };
}

export function generateMatchCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
