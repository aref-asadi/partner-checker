import type { QuizQuestion } from "@/types/database";

export interface QuestionBankCategory {
  id: string;
  label: string;
  emoji: string;
  questions: QuizQuestion[];
}

export const QUESTION_BANK: QuestionBankCategory[] = [
  {
    id: "date",
    label: "دیت و بیرون رفتن",
    emoji: "☕",
    questions: [
      {
        id: "bank_date_1",
        type: "single_choice",
        dimension: "date_energy",
        prompt: "دیت صبحانه روز جمعه یا شام آخر شب؟",
        options: [
          { id: "bd1_a", label: "صبحانه و قهوه اول صبح با انرژی بالا", emoji: "🥐", dimensionValue: 75, tag: "cozy_cafe" },
          { id: "bd1_b", label: "شام آخر شب و گشتن توی شهر خلوت", emoji: "🌃", dimensionValue: 80, tag: "night_out" },
          { id: "bd1_c", label: "بعدازظهر آروم بدون عجله", emoji: "🌤️", dimensionValue: 40, tag: "street_walk" },
        ],
      },
      {
        id: "bank_date_2",
        type: "single_choice",
        dimension: "date_energy",
        prompt: "اگه وسط دیت بارون شدید بگیره و برنامه‌تون خراب شه، چیکار می‌کنی؟",
        options: [
          { id: "bd2_a", label: "می‌زنیم زیر بارون و می‌خندیم، بهترین خاطره میشه!", emoji: "🌧️", dimensionValue: 90, tag: "adventure" },
          { id: "bd2_b", label: "می‌پریم تو نزدیک‌ترین کافه و نوشیدنی گرم می‌خوریم", emoji: "☕", dimensionValue: 50, tag: "cozy_cafe" },
          { id: "bd2_c", label: "ترجیح میدم برگردیم خونه و فیلم ببینیم", emoji: "🏠", dimensionValue: 20, tag: "home_chill" },
        ],
      },
      {
        id: "bank_date_3",
        type: "multi_choice",
        dimension: "date_energy",
        prompt: "کدوم مدل غذاها برای دیت دو نفره برات جذاب‌تره؟",
        subtitle: "حداکثر ۲ مورد",
        maxSelections: 2,
        options: [
          { id: "bd3_a", label: "فست‌فود و برگر بی‌تکلف", emoji: "🍔", dimensionValue: 55, tag: "street_walk" },
          { id: "bd3_b", label: "سوشی یا غذاهای جدید و خاص", emoji: "🍣", dimensionValue: 85, tag: "adventure" },
          { id: "bd3_c", label: "غذای سنتی و اصیل ایرانی", emoji: "🍢", dimensionValue: 45, tag: "cozy_cafe" },
          { id: "bd3_d", label: "آشپزی دو نفره توی خونه", emoji: "👩‍🍳", dimensionValue: 25, tag: "home_chill" },
        ],
      },
    ],
  },
  {
    id: "communication",
    label: "چت و ارتباط",
    emoji: "💬",
    questions: [
      {
        id: "bank_comm_1",
        type: "single_choice",
        dimension: "chat_rhythm",
        prompt: "صبح‌به‌خیر و شب‌به‌خیر گفتن هر روز برات چقدر مهمه؟",
        options: [
          { id: "bc1_a", label: "خیلی! حس قشنگی به شروع و پایان روزم میده", emoji: "☀️", dimensionValue: 90 },
          { id: "bc1_b", label: "اگه طبیعی پیش بیاد خوبه، ولی نباید وظیفه شه", emoji: "🙂", dimensionValue: 55 },
          { id: "bc1_c", label: "اصلاً اهل پیام‌های روتین نیستم", emoji: "🌙", dimensionValue: 15 },
        ],
      },
      {
        id: "bank_comm_2",
        type: "scenario",
        dimension: "conflict_style",
        prompt: "یه سوءتفاهم توی چت پیش اومده و لحن پیام‌ها سرد شده. چیکار می‌کنی؟",
        subtitle: "سناریوی واقعی",
        options: [
          { id: "bc2_a", label: "سریع زنگ می‌زنم یا ویس میدم تا توی چت بزرگ نشه", emoji: "📞", dimensionValue: 90 },
          { id: "bc2_b", label: "گوشی رو می‌ذارم کنار تا آروم شم، چند ساعت بعد پیام میدم", emoji: "⏳", dimensionValue: 25 },
          { id: "bc2_c", label: "یه استیکر یا شوخی می‌فرستم که فضا عوض شه", emoji: "😅", dimensionValue: 60 },
        ],
      },
      {
        id: "bank_comm_3",
        type: "slider",
        dimension: "chat_rhythm",
        prompt: "چقدر اهل فرستادن میم، ریلز و لینک‌های بامزه در طول روزی؟",
        sliderConfig: {
          min: 1,
          max: 5,
          minLabel: "خیلی کم، فقط کار واجب",
          maxLabel: "روزی ده تا ریلز می‌فرستم!",
        },
      },
    ],
  },
  {
    id: "lifestyle",
    label: "لایف‌استایل و عادت‌ها",
    emoji: "🌿",
    questions: [
      {
        id: "bank_life_1",
        type: "single_choice",
        dimension: "date_energy",
        prompt: "ریتم خوابت بیشتر کدوم مدلیه؟",
        options: [
          { id: "bl1_a", label: "سحرخیز؛ شب ساعت ۱۱ دیگه خاموشم", emoji: "🌅", dimensionValue: 35 },
          { id: "bl1_b", label: "جغد شب؛ تازه از نیمه‌شب به بعد زنده میشم", emoji: "🦉", dimensionValue: 80 },
          { id: "bl1_c", label: "بسته به روز کاری و تعطیل کاملاً متغیره", emoji: "🔄", dimensionValue: 55 },
        ],
      },
      {
        id: "bank_life_2",
        type: "single_choice",
        dimension: "personal_space",
        prompt: "تعطیلات آخر هفته چقدر دوست داری با دوستای جداگونه خودت بری بیرون؟",
        options: [
          { id: "bl2_a", label: "خیلی برام مهمه هر کی جمع و تایم مستقل خودش رو داشته باشه", emoji: "🧘", dimensionValue: 20 },
          { id: "bl2_b", label: "تعادل؛ هم وقت دو نفره، هم گاهی با دوستای خودمون", emoji: "⚖️", dimensionValue: 55 },
          { id: "bl2_c", label: "دوست دارم بیشتر برنامه‌هامون مشترک باشه", emoji: "💞", dimensionValue: 85 },
        ],
      },
      {
        id: "bank_life_3",
        type: "slider",
        dimension: "planning_money",
        prompt: "توی زندگی روزمره چقدر آدم منظم و برنامه‌ریزی‌شده‌ای هستی؟",
        sliderConfig: {
          min: 1,
          max: 5,
          minLabel: "کاملاً لحظه‌ای و رها",
          maxLabel: "همه‌چیز با لیست و تقویم",
        },
      },
    ],
  },
  {
    id: "money_planning",
    label: "مالی و کادو",
    emoji: "🎁",
    questions: [
      {
        id: "bank_money_1",
        type: "single_choice",
        dimension: "affection_humor",
        prompt: "بهترین نوع کادو گرفتن برای تو چیه؟",
        options: [
          { id: "bm1_a", label: "یه چیز کوچیک ولی شخصی که نشون بده به حرفام گوش داده", emoji: "💌", dimensionValue: 90 },
          { id: "bm1_b", label: "یه تجربه مشترک (سفر، کنسرت، ورکشاپ)", emoji: "🎟️", dimensionValue: 65 },
          { id: "bm1_c", label: "مستقیم ازم بپرسه چی لازم دارم همون رو بخره", emoji: "🛍️", dimensionValue: 45 },
          { id: "bm1_d", label: "کلاً روی کادو حساس نیستم، بودنش کافیه", emoji: "🤍", dimensionValue: 30 },
        ],
      },
      {
        id: "bank_money_2",
        type: "single_choice",
        dimension: "planning_money",
        prompt: "برای سفر دو نفره، بودجه رو چطور مدیریت کنین راحت‌تری؟",
        options: [
          { id: "bm2_a", label: "از قبل بودجه مشخص کنیم و همه‌چیز رو دونگی حساب کنیم", emoji: "📊", dimensionValue: 85 },
          { id: "bm2_b", label: "یه صندوق مشترک بذاریم وسط و از همون خرج کنیم", emoji: "👛", dimensionValue: 65 },
          { id: "bm2_c", label: "حساس نشیم، هر کی دستش رسید حساب کنه آخرش تقریبی اوکیه", emoji: "🌊", dimensionValue: 25 },
        ],
      },
    ],
  },
  {
    id: "humor_vibe",
    label: "شوخ‌طبعی و سوشال",
    emoji: "😂",
    questions: [
      {
        id: "bank_humor_1",
        type: "single_choice",
        dimension: "affection_humor",
        prompt: "اگه پارتنرت توی جمع باهات شوخی کنه و سر به سرت بذاره، چه حسی می‌گیری؟",
        options: [
          { id: "bh1_a", label: "عاشقشم! جوابش رو با یه شوخی بهتر میدم", emoji: "🔥", dimensionValue: 15 },
          { id: "bh1_b", label: "تا وقتی محترمانه باشه و تحقیرآمیز نباشه پایه‌ام", emoji: "😄", dimensionValue: 55 },
          { id: "bh1_c", label: "توی جمع ترجیح میدم بیشتر پشتم باشه تا سر به سرم بذاره", emoji: "🛡️", dimensionValue: 85 },
        ],
      },
      {
        id: "bank_humor_2",
        type: "single_choice",
        dimension: "personal_space",
        prompt: "پست و استوری گذاشتن از دیت‌تون چطوری باشه بهتره؟",
        options: [
          { id: "bh2_a", label: "اول لحظه رو زندگی کنیم، عکس و استوری اصلاً اولویت نیست", emoji: "✨", dimensionValue: 25 },
          { id: "bh2_b", label: "دو سه تا عکس قشنگ بگیریم برای خودمون یا کلوزفرندز", emoji: "📸", dimensionValue: 60 },
          { id: "bh2_c", label: "پایه عکاسی و تولید محتوای دو نفره‌ام!", emoji: "🎬", dimensionValue: 90 },
        ],
      },
    ],
  },
];
