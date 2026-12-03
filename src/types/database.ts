export type VibeDimension =
  | "date_energy"       // آرام و دنج <-> پرانرژی و ماجراجو
  | "chat_rhythm"       // کم‌چت و حضوری‌محور <-> آنلاین و لحظه‌به‌لحظه
  | "conflict_style"    // نیاز به فاصله <-> حل فوری و مستقیم
  | "personal_space"    // استقلال بالا <-> اشتراک و درهم‌تنیدگی بالا
  | "planning_money"    // راحت و بی‌تکلف <-> برنامه‌ریزی‌شده و جزئی‌نگر
  | "affection_humor";  // کل‌کل و رفاقتی <-> رمانتیک و مراقبتی

export type QuestionType =
  | "single_choice"
  | "multi_choice"
  | "slider"
  | "scenario";

export interface QuestionOption {
  id: string;
  label: string;
  emoji?: string;
  /** Numeric weight (0 to 100) along the question's target dimension for system analysis */
  dimensionValue?: number;
  /** Semantic tag for matching & blog recommendations (e.g. 'cozy_cafe', 'street_food') */
  tag?: string;
}

export interface QuizQuestion {
  id: string;
  round?: number;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  dimension: VibeDimension;
  options?: QuestionOption[];
  maxSelections?: number; // for multi_choice
  sliderConfig?: {
    min: number;
    max: number;
    minLabel: string;
    maxLabel: string;
  };
}

export interface Quiz {
  id: string;
  creator_id: string | null;
  slug: string;
  title: string;
  description: string | null;
  category: "main" | "first_date" | "early_stage" | "serious" | "custom";
  estimated_minutes: number;
  is_system: boolean;
  is_public: boolean;
  questions: QuizQuestion[];
  usage_count: number;
  created_at: string;
}

export interface VibeSummary {
  archetypeTitle: string;
  archetypeEmoji: string;
  tagline: string;
  highlights: string[];
  watchouts: string[];
  idealDateTags: string[];
}

export interface QuizSubmission {
  id: string;
  match_code: string;
  quiz_id: string;
  invite_link_id: string | null;
  owner_id: string | null;
  respondent_user_id: string | null;
  respondent_name: string;
  answers: Record<string, string | string[] | number>;
  dimension_scores: Record<VibeDimension, number>;
  vibe_summary: VibeSummary;
  created_at: string;
}
