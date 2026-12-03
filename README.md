# وایب‌چک (Partner Checker)

وب‌اپ موبایل‌محور و نصب‌پذیر (PWA) برای شناخت واقعی وایب پارتنرها از طریق سوال‌های روزمره، بررسی تطابق دو نفره (مچ‌چکر) و ایده‌های دیت — ساخته‌شده با استک **۱۰۰٪ رایگان** (**Next.js 15 + Tailwind CSS + Supabase + Vercel**).

## امکانات پیاده‌سازی‌شده
- **آزمون وایب‌چک جامع (۱۸ سوال) + ۳ پک کوتاه موضوعی** (آشنایی اولیه، قرار اول، فاز جدی‌تر)
- **بدون لاگین اجباری برای دعوت‌شونده:** فقط اسم یا لقب وارد می‌کند و در پایان تحلیل و کد ۶ رقمی می‌گیرد
- **مچ‌چکر ۱۰۰٪ سیستمی:** مقایسه دو کد ۶ رقمی در ۶ بُعد ارتباطی، نمودار دو نشانگره، نقاط قوت، چالش‌ها، ۳ سوال دیت بعدی، QR Code و **کارت استوری ۹:۱۶**
- **سازنده آزمون سفارشی + بانک سوال آماده + اکسپلور عمومی**
- **داشبورد حریم خصوصی:** توقف/فعال‌سازی لینک دعوت و حذف نتایج دریافتی
- **وبلاگ ایده‌های دیت (Markdown) + استودیو نوشتن مقاله (`/blog/studio`)** متصل به نتایج مچ‌چکر

---

## راهنمای دیپلوی ۱۰۰٪ رایگان روی Vercel

### ۱. تنظیم Supabase
1. در داشبورد Supabase بخش **SQL Editor**:
   - فایل `supabase/schema.sql` را اجرا کن.
   - فایل `supabase/seed.sql` را اجرا کن تا ۴ آزمون پیش‌فرض سیستم ثبت شوند.
2. در بخش **Authentication → URL Configuration**:
   - فیلد **Site URL** را برابر دامنه Vercel خودت بگذار (مثلاً `https://partner-checker.vercel.app`).
   - در **Redirect URLs** مقدار `https://partner-checker.vercel.app/auth/callback` را اضافه کن.
   - *(اختیاری)* برای ورود با گوگل، در بخش **Authentication → Providers → Google** کلیدهای OAuth گوگل را فعال کن (ورود با ایمیل/Magic Link به صورت پیش‌فرض فعال است).

### ۲. دیپلوی روی Vercel
1. وارد [vercel.com](https://vercel.com) شو و با گیت‌هاب لاگین کن.
2. روی **Add New → Project** بزن و ریپوی `contrarianist/partner-checker` را انتخاب کن.
3. در بخش **Environment Variables** این ۳ متغیر را اضافه کن:
   - `NEXT_PUBLIC_SUPABASE_URL` → آدرس پروژه Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → کلید `anon public` پروژه Supabase
   - `NEXT_PUBLIC_SITE_URL` → دامنه Vercel (بعد از دیپلوی اول هم می‌توانی به‌روزش کنی)
4. روی **Deploy** بزن!

### ۳. بیدار نگه‌داشتن دائمی Supabase رایگان (۱ دقیقه)
برای اینکه دیتابیس رایگان Supabase بعد از ۷ روز بی‌تحرکی به خواب نرود، یک فایل در مسیر `.github/workflows/keep-supabase-alive.yml` بساز و دو Secret به نام‌های `SUPABASE_URL` و `SUPABASE_ANON_KEY` در تنظیمات ریپو اضافه کن.
