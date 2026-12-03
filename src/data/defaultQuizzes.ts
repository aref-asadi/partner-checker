import type { Quiz, QuizQuestion, VibeDimension } from "@/types/database";

export interface DimensionMeta {
  key: VibeDimension;
  title: string;
  lowLabel: string;
  highLabel: string;
  color: string;
}

export const DIMENSION_META: Record<VibeDimension, DimensionMeta> = {
  date_energy: {
    key: "date_energy",
    title: "انرژی دیت و لایف‌استایل",
    lowLabel: "آرام و دنج",
    highLabel: "پرانرژی و ماجراجو",
    color: "from-rose-400 to-pink-500",
  },
  chat_rhythm: {
    key: "chat_rhythm",
    title: "ریتم چت و حضور دیجیتال",
    lowLabel: "کم‌چت و حضوری",
    highLabel: "آنلاین و لحظه‌به‌لحظه",
    color: "from-sky-400 to-indigo-500",
  },
  conflict_style: {
    key: "conflict_style",
    title: "برخورد با ناراحتی",
    lowLabel: "نیاز به فاصله و آرامش",
    highLabel: "حل فوری و مستقیم",
    color: "from-amber-400 to-orange-500",
  },
  personal_space: {
    key: "personal_space",
    title: "مرز شخصی و استقلال",
    lowLabel: "فضای شخصی بالا",
    highLabel: "اشتراک و نزدیکی بالا",
    color: "from-emerald-400 to-teal-500",
  },
  planning_money: {
    key: "planning_money",
    title: "برنامه‌ریزی و سبک دیت",
    lowLabel: "راحت و بداهه",
    highLabel: "برنامه‌ریزی‌شده و دقیق",
    color: "from-violet-400 to-purple-500",
  },
  affection_humor: {
    key: "affection_humor",
    title: "جنس توجه و شوخ‌طبعی",
    lowLabel: "کل‌کل و رفاقتی",
    highLabel: "رمانتیک و مراقبتی",
    color: "from-fuchsia-400 to-rose-500",
  },
};

export const MAIN_QUESTIONS: QuizQuestion[] = [
  // ======================== راند ۱: وایب دیت و لایف‌استایل ========================
  {
    id: "q1",
    round: 1,
    type: "single_choice",
    dimension: "date_energy",
    prompt: "دیت ایده‌آل یه پنج‌شنبه شب بعد از یه هفته کاری سنگین چیه؟",
    options: [
      {
        id: "q1_a",
        label: "پیاده‌روی بی‌هدف + قهوه یا غذای خیابانی",
        emoji: "🚶‍♂️",
        dimensionValue: 65,
        tag: "street_walk",
      },
      {
        id: "q1_b",
        label: "یه کافه دنج و کم‌نور با موزیک آروم و حرف زدن طولانی",
        emoji: "☕",
        dimensionValue: 35,
        tag: "cozy_cafe",
      },
      {
        id: "q1_c",
        label: "فیلم و پیتزا توی خونه، بدون لباس رسمی و استرس",
        emoji: "🍕",
        dimensionValue: 15,
        tag: "home_chill",
      },
      {
        id: "q1_d",
        label: "یه جای جدید و هیجان‌انگیز (ایونت، بولینگ، رستوران شلوغ یا جاده)",
        emoji: "🎡",
        dimensionValue: 95,
        tag: "adventure",
      },
    ],
  },
  {
    id: "q2",
    round: 1,
    type: "single_choice",
    dimension: "planning_money",
    prompt: "برای دیت اول، برنامه‌ریزی چطوری باشه بیشتر حال می‌کنی؟",
    options: [
      {
        id: "q2_a",
        label: "یکی از ما همه‌چیز رو از قبل رزرو و هماهنگ کنه، بریم فقط لذت ببریم",
        emoji: "📅",
        dimensionValue: 90,
        tag: "planned_date",
      },
      {
        id: "q2_b",
        label: "یه قرار کلی بذاریم، بقیه‌ش رو همون لحظه ببینیم حس و حالمون چی میگه",
        emoji: "🎲",
        dimensionValue: 20,
        tag: "spontaneous",
      },
      {
        id: "q2_c",
        label: "هر دو قبلش لوکیشن و جزئیات رو با هم چک کنیم و تصمیم بگیریم",
        emoji: "🤝",
        dimensionValue: 65,
        tag: "collaborative",
      },
    ],
  },
  {
    id: "q3",
    round: 1,
    type: "single_choice",
    dimension: "planning_money",
    prompt: "وقتی می‌رید رستوران یا کافه، با کدوم مدل حساب کردن راحت‌تری؟",
    options: [
      {
        id: "q3_a",
        label: "هر کی غذای خودش رو سفارش بده و دنگ رو دقیقاً نصف کنیم",
        emoji: "🧾",
        dimensionValue: 80,
        tag: "split_bill",
      },
      {
        id: "q3_b",
        label: "یکی این دفعه حساب کنه، دفعه بعد نفر بعدی (نوبتی)",
        emoji: "🔄",
        dimensionValue: 45,
        tag: "take_turns",
      },
      {
        id: "q3_c",
        label: "کل غذاها رو اشتراکی سفارش بدیم تا همه‌چیز رو تست کنیم",
        emoji: "🍽️",
        dimensionValue: 30,
        tag: "shared_food",
      },
      {
        id: "q3_d",
        label: "برام مهمه طرف مقابل حداقل روی دیت اول خودش پیش‌قدم شه",
        emoji: "✨",
        dimensionValue: 70,
        tag: "traditional_first",
      },
    ],
  },
  {
    id: "q4",
    round: 1,
    type: "slider",
    dimension: "date_energy",
    prompt: "چقدر اهل امتحان کردن چیزهای جدیدی؟ (غذا، مکان، تجربه)",
    subtitle: "از پاتوق همیشگی تا تجربه‌های عجیب و جدید",
    sliderConfig: {
      min: 1,
      max: 5,
      minLabel: "پاتوق و غذای همیشگی خودم",
      maxLabel: "هر چی جدیدتر، پایه‌ترم",
    },
  },
  {
    id: "q5",
    round: 1,
    type: "multi_choice",
    dimension: "date_energy",
    prompt: "دو تا تفریحی که توی یه سفر دو نفره حتماً باید باشه؟",
    subtitle: "حداکثر ۲ مورد رو انتخاب کن",
    maxSelections: 2,
    options: [
      {
        id: "q5_a",
        label: "کافه‌گردی و کشف جاهای محلی",
        emoji: "🥐",
        dimensionValue: 55,
        tag: "cozy_cafe",
      },
      {
        id: "q5_b",
        label: "خواب و ریلکس کردن بدون آلارم",
        emoji: "🛌",
        dimensionValue: 15,
        tag: "home_chill",
      },
      {
        id: "q5_c",
        label: "طبیعت‌گردی و پیاده‌روی",
        emoji: "🌲",
        dimensionValue: 80,
        tag: "nature",
      },
      {
        id: "q5_d",
        label: "عکاسی و ساختن خاطره",
        emoji: "📸",
        dimensionValue: 60,
        tag: "creative_date",
      },
      {
        id: "q5_e",
        label: "موزیک و شب‌گردی",
        emoji: "🌃",
        dimensionValue: 90,
        tag: "night_out",
      },
    ],
  },
  {
    id: "q6",
    round: 1,
    type: "single_choice",
    dimension: "date_energy",
    prompt: "توی جمع دوستای پارتنرت که اولین بار می‌بینیشون، معمولاً چه مدلی هستی؟",
    options: [
      {
        id: "q6_a",
        label: "اولش ساکت و مشاهده‌گرم تا یخم آب شه",
        emoji: "👀",
        dimensionValue: 25,
      },
      {
        id: "q6_b",
        label: "خیلی سریع باهاشون گرم می‌گیرم و شوخی می‌کنم",
        emoji: "⚡",
        dimensionValue: 90,
      },
      {
        id: "q6_c",
        label: "بیشتر کنار پارتنرم می‌مونم ولی با بقیه هم محترمانه همراه میشم",
        emoji: "🙂",
        dimensionValue: 55,
      },
    ],
  },

  // ======================== راند ۲: چت، گوشی و سوشال مدیا ========================
  {
    id: "q7",
    round: 2,
    type: "slider",
    dimension: "chat_rhythm",
    prompt: "ریتم پیام دادن ایده‌آلت توی طول روز چطوریه؟",
    subtitle: "انتظار واقعیت از چت روزمره با پارتنرت",
    sliderConfig: {
      min: 1,
      max: 5,
      minLabel: "چند ساعت یه بار چک‌این کوتاه",
      maxLabel: "ریز اتفاقای روز رو لحظه‌ای بگیم",
    },
  },
  {
    id: "q8",
    round: 2,
    type: "scenario",
    dimension: "chat_rhythm",
    prompt:
      "پارتنرت ۶ ساعت آنلاین بوده ولی پیام تو رو سین نکرده و بعدش میگه «سرم شلوغ بود». حس واقعیت چیه؟",
    subtitle: "سناریوی واقعی",
    options: [
      {
        id: "q8_a",
        label: "کاملاً اوکیه، آدم‌ها وسط کار حواسشون پرت میشه",
        emoji: "😌",
        dimensionValue: 20,
      },
      {
        id: "q8_b",
        label: "ناراحت نمیشم ولی ترجیح میدم یه پیام کوتاه «الان شلوغم» بده",
        emoji: "💬",
        dimensionValue: 60,
      },
      {
        id: "q8_c",
        label: "راستش یه کم تو ذوقم می‌خوره و حس می‌کنم اولویتش نبودم",
        emoji: "😕",
        dimensionValue: 90,
      },
      {
        id: "q8_d",
        label: "منم همون‌قدر دیر جواب میدم تا بالانس حفظ شه",
        emoji: "⚖️",
        dimensionValue: 75,
      },
    ],
  },
  {
    id: "q9",
    round: 2,
    type: "single_choice",
    dimension: "chat_rhythm",
    prompt: "تلفن و ویس یا تکست؟",
    options: [
      {
        id: "q9_a",
        label: "فقط تکست؛ زنگ یهویی برام استرس‌زاست",
        emoji: "⌨️",
        dimensionValue: 30,
      },
      {
        id: "q9_b",
        label: "ویس‌های طولانی مثل پادکست، بهترین مدل ارتباطه",
        emoji: "🎙️",
        dimensionValue: 65,
      },
      {
        id: "q9_c",
        label: "یه تماس ۱۰ دقیقه‌ای آخر شب می‌ارزه به دو ساعت چت",
        emoji: "📞",
        dimensionValue: 85,
      },
      {
        id: "q9_d",
        label: "بسته به مودمه؛ وسط روز تکست، شب‌ها تماس یا ویس",
        emoji: "🌗",
        dimensionValue: 55,
      },
    ],
  },
  {
    id: "q10",
    round: 2,
    type: "single_choice",
    dimension: "personal_space",
    prompt: "رابطه توی اینستاگرام و سوشال مدیا از نظرت باید چطوری باشه؟",
    options: [
      {
        id: "q10_a",
        label: "کاملاً خصوصی (Private)؛ نیازی نیست بقیه چیزی بدونن",
        emoji: "🔒",
        dimensionValue: 15,
      },
      {
        id: "q10_b",
        label: "سافت‌لانچ (یه عکس دست یا قهوه دو نفره بدون تگ کردن) کافیه",
        emoji: "🫧",
        dimensionValue: 50,
      },
      {
        id: "q10_c",
        label: "دوست دارم راحت استوری و پست بذاریم و همدیگه رو نشون بدیم",
        emoji: "📱",
        dimensionValue: 90,
      },
      {
        id: "q10_d",
        label: "اصلاً برام مهم نیست، هر کی هر مدلی راحته",
        emoji: "🤷",
        dimensionValue: 40,
      },
    ],
  },
  {
    id: "q11",
    round: 2,
    type: "scenario",
    dimension: "conflict_style",
    prompt:
      "توی دیت نشستین و گوشی طرف مقابل یه ریز نوتیف میاد و دو بار وسط حرفت چک می‌کنه. واکنشت؟",
    subtitle: "سناریوی واقعی",
    options: [
      {
        id: "q11_a",
        label: "مستقیم و با لحن آروم میگم «میشه الان گوشی رو بذاریم کنار؟»",
        emoji: "🗣️",
        dimensionValue: 90,
      },
      {
        id: "q11_b",
        label: "چیزی نمیگم ولی تو ذهنم یه امتیاز منفی جدی براش ثبت می‌کنم",
        emoji: "📝",
        dimensionValue: 25,
      },
      {
        id: "q11_c",
        label: "اگه کار فوری باشه درک می‌کنم، حساس نمیشم",
        emoji: "👌",
        dimensionValue: 50,
      },
    ],
  },
  {
    id: "q12",
    round: 2,
    type: "single_choice",
    dimension: "personal_space",
    prompt: "نسبت به رمز گوشی و حریم خصوصی دیجیتال چه حسی داری؟",
    options: [
      {
        id: "q12_a",
        label: "گوشی کاملاً شخصیه و نباید چک بشه، حتی اگه چیزی برای قایم کردن نباشه",
        emoji: "🛡️",
        dimensionValue: 15,
      },
      {
        id: "q12_b",
        label: "رمز رو داشته باشیم اوکیه ولی انتظار دارم به حریم هم احترام بذاریم",
        emoji: "🤝",
        dimensionValue: 55,
      },
      {
        id: "q12_c",
        label: "شفافیت کامل؛ هیچ مشکلی ندارم هر وقت خواست گوشیم رو برداره",
        emoji: "🔓",
        dimensionValue: 90,
      },
    ],
  },

  // ======================== راند ۳: موقعیت‌های واقعی و جنس رابطه ========================
  {
    id: "q13",
    round: 3,
    type: "single_choice",
    dimension: "conflict_style",
    prompt: "وقتی از یه رفتار پارتنرت دلخور میشی، الگوی طبیعی خودت چیه؟",
    options: [
      {
        id: "q13_a",
        label: "همون لحظه رک و مستقیم میگم تا تو دلم نمونه",
        emoji: "🎯",
        dimensionValue: 95,
      },
      {
        id: "q13_b",
        label: "اول باید چند ساعت تنها باشم و آروم شم، بعدش منطقی حرف بزنم",
        emoji: "🧊",
        dimensionValue: 20,
      },
      {
        id: "q13_c",
        label: "یه کم تو قیافه میرم و انتظار دارم خودش بفهمه چی شده",
        emoji: "😶",
        dimensionValue: 40,
      },
      {
        id: "q13_d",
        label: "با شوخی و کنایه بهش می‌رسونم تا فضا سنگین نشه",
        emoji: "😅",
        dimensionValue: 60,
      },
    ],
  },
  {
    id: "q14",
    round: 3,
    type: "multi_choice",
    dimension: "affection_humor",
    prompt: "بیشتر از چه راهی حس می‌کنی طرف مقابل واقعاً دوستت داره؟",
    subtitle: "حداکثر ۲ مورد رو انتخاب کن",
    maxSelections: 2,
    options: [
      {
        id: "q14_a",
        label: "جزئیات کوچیکی که گفتم رو یادش بمونه",
        emoji: "🧠",
        dimensionValue: 80,
      },
      {
        id: "q14_b",
        label: "تو کارهای روزمره کمکم کنه و پشتم باشه",
        emoji: "🛠️",
        dimensionValue: 70,
      },
      {
        id: "q14_c",
        label: "وقت باکیفیت بذاره و حواسش فقط به من باشه",
        emoji: "⏳",
        dimensionValue: 75,
      },
      {
        id: "q14_d",
        label: "با کلمات و پیام‌هاش حسش رو بگه",
        emoji: "💌",
        dimensionValue: 90,
      },
      {
        id: "q14_e",
        label: "شوخی، کل‌کل و رفاقت بینمون جریان داشته باشه",
        emoji: "😂",
        dimensionValue: 20,
      },
    ],
  },
  {
    id: "q15",
    round: 3,
    type: "scenario",
    dimension: "planning_money",
    prompt:
      "ساعت ۹ شب قرار داشتین ولی ساعت ۸:۴۵ پیام میده «تازه دارم آماده میشم، نیم ساعت دیر می‌رسم». واکنش واقعیت؟",
    subtitle: "سناریوی واقعی",
    options: [
      {
        id: "q15_a",
        label: "مشکلی نیست، خودم یه گوشه قهوه می‌خورم یا می‌چرخم تا بیاد",
        emoji: "☕",
        dimensionValue: 25,
      },
      {
        id: "q15_b",
        label: "اوکی میدم ولی اگه تکرار بشه واقعاً کلافه‌م می‌کنه",
        emoji: "⏱️",
        dimensionValue: 65,
      },
      {
        id: "q15_c",
        label: "خیلی روی بدقولی حساسم، مودم برای کل شب خراب میشه",
        emoji: "😤",
        dimensionValue: 95,
      },
      {
        id: "q15_d",
        label: "صادقانه من خودمم معمولاً دیر می‌رسم، پس قضاوتش نمی‌کنم",
        emoji: "🏃",
        dimensionValue: 10,
      },
    ],
  },
  {
    id: "q16",
    round: 3,
    type: "slider",
    dimension: "personal_space",
    prompt: "توی رابطه چقدر به «زمان تنهایی» (Me-Time) نیاز داری؟",
    subtitle: "تعادل بین با هم بودن و تنهایی برای شارژ شدن",
    sliderConfig: {
      min: 1,
      max: 5,
      minLabel: "هر چی بیشتر پیش هم باشیم بهتره",
      maxLabel: "بدون تنهایی هفتگی شارژم تموم میشه",
    },
  },
  {
    id: "q17",
    round: 3,
    type: "single_choice",
    dimension: "affection_humor",
    prompt: "جنس شوخ‌طبعی و کل‌کل توی رابطه برات چقدر مهمه؟",
    options: [
      {
        id: "q17_a",
        label: "خیلی؛ اگه نتونیم سر به سر هم بذاریم و بخندیم رابطه برام خشک میشه",
        emoji: "😜",
        dimensionValue: 15,
      },
      {
        id: "q17_b",
        label: "متعادل؛ شوخی خوبه ولی نه جوری که تبدیل به تمسخر شه",
        emoji: "😊",
        dimensionValue: 55,
      },
      {
        id: "q17_c",
        label: "بیشتر فضای آروم، صمیمی و جدی رو ترجیح میدم تا کل‌کل",
        emoji: "🤍",
        dimensionValue: 90,
      },
    ],
  },
  {
    id: "q18",
    round: 3,
    type: "single_choice",
    dimension: "affection_humor",
    prompt: "وقتی وسط یه روز افتضاحی و اعصابت خورده، از پارتنرت چی می‌خوای؟",
    options: [
      {
        id: "q18_a",
        label: "فقط گوش بده و باهام همدلی کنه، بدون اینکه راه‌حل بده",
        emoji: "🫂",
        dimensionValue: 90,
      },
      {
        id: "q18_b",
        label: "کمکم کنه منطقی مشکل رو حل کنم و راهکار بده",
        emoji: "🧩",
        dimensionValue: 55,
      },
      {
        id: "q18_c",
        label: "حواسم رو پرت کنه؛ بریم بیرون، فیلم ببینیم یا بخندیم",
        emoji: "🎬",
        dimensionValue: 25,
      },
      {
        id: "q18_d",
        label: "یه کم بهم فضا بده تا خودم با خودم کنار بیام",
        emoji: "🌿",
        dimensionValue: 35,
      },
    ],
  },
];

// Deterministic UUIDs matching supabase/seed.sql
export const SYSTEM_QUIZ_IDS = {
  main: "00000000-0000-4000-8000-000000000001",
  early_stage: "00000000-0000-4000-8000-000000000002",
  first_date: "00000000-0000-4000-8000-000000000003",
  serious: "00000000-0000-4000-8000-000000000004",
} as const;

const pickQuestions = (ids: string[]): QuizQuestion[] =>
  ids
    .map((id) => MAIN_QUESTIONS.find((q) => q.id === id))
    .filter((q): q is QuizQuestion => Boolean(q));

export const SYSTEM_QUIZZES: Quiz[] = [
  {
    id: SYSTEM_QUIZ_IDS.main,
    creator_id: null,
    slug: "vibe-check-main",
    title: "وایب‌چک اصلی (جامع)",
    description:
      "۱۸ سوال روزمره و واقعی درباره دیت، چت، سوشال مدیا و واکنش در موقعیت‌های واقعی. کامل‌ترین تحلیل وایب!",
    category: "main",
    estimated_minutes: 3,
    is_system: true,
    is_public: true,
    questions: MAIN_QUESTIONS,
    usage_count: 0,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: SYSTEM_QUIZ_IDS.early_stage,
    creator_id: null,
    slug: "early-spark",
    title: "پک آشنایی اولیه",
    description:
      "سبک، بامزه و سریع؛ مناسب روزهای اول آشنایی برای اینکه بفهمی اصلاً هم‌فرکانس هستین یا نه.",
    category: "early_stage",
    estimated_minutes: 1,
    is_system: true,
    is_public: true,
    questions: pickQuestions(["q1", "q4", "q7", "q9", "q14", "q17"]),
    usage_count: 0,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: SYSTEM_QUIZ_IDS.first_date,
    creator_id: null,
    slug: "first-date-vibe",
    title: "پک قرار اول و دیت",
    description:
      "متمرکز روی سلیقه غذایی، مکان دیت، برنامه‌ریزی، دنگ و سبک وقت‌گذرانی دو نفره.",
    category: "first_date",
    estimated_minutes: 1,
    is_system: true,
    is_public: true,
    questions: pickQuestions(["q1", "q2", "q3", "q5", "q11", "q15"]),
    usage_count: 0,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: SYSTEM_QUIZ_IDS.serious,
    creator_id: null,
    slug: "serious-mode",
    title: "پک فاز جدی‌تر",
    description:
      "برای وقتی که می‌خوای عمیق‌تر بدونی: سبک حل اختلاف، فضای شخصی، سوشال مدیا و حمایت عاطفی.",
    category: "serious",
    estimated_minutes: 2,
    is_system: true,
    is_public: true,
    questions: pickQuestions(["q8", "q10", "q12", "q13", "q16", "q18"]),
    usage_count: 0,
    created_at: "2026-01-01T00:00:00Z",
  },
];

export function getSystemQuizBySlug(slug: string): Quiz | undefined {
  return SYSTEM_QUIZZES.find((q) => q.slug === slug);
}

export function getSystemQuizById(id: string): Quiz | undefined {
  return SYSTEM_QUIZZES.find((q) => q.id === id);
}
