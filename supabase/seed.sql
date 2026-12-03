-- ============================================================================
-- Seed System Default Quizzes into Supabase
-- Run this ONCE in Supabase SQL Editor after running schema.sql
-- ============================================================================

insert into public.quizzes (id, slug, title, description, category, estimated_minutes, is_system, is_public)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'vibe-check-main',
    'وایب‌چک اصلی (جامع)',
    '۱۸ سوال روزمره و واقعی درباره دیت، چت، سوشال مدیا و واکنش در موقعیت‌های واقعی.',
    'main',
    3,
    true,
    true
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'early-spark',
    'پک آشنایی اولیه',
    'سبک، بامزه و سریع؛ مناسب روزهای اول آشنایی.',
    'early_stage',
    1,
    true,
    true
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    'first-date-vibe',
    'پک قرار اول و دیت',
    'متمرکز روی سلیقه غذایی، مکان دیت، برنامه‌ریزی و دنگ.',
    'first_date',
    1,
    true,
    true
  ),
  (
    '00000000-0000-4000-8000-000000000004',
    'serious-mode',
    'پک فاز جدی‌تر',
    'سبک حل اختلاف، فضای شخصی، سوشال مدیا و حمایت عاطفی.',
    'serious',
    2,
    true,
    true
  )
on conflict (id) do nothing;
