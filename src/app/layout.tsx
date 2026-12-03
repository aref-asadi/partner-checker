import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { BottomNav } from "@/components/layout/BottomNav";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "وایب‌چک | پارتنرت واقعاً چه وایبی داره؟",
    template: "%s | وایب‌چک",
  },
  description:
    "بدون تست‌های کلیشه‌ای روان‌شناسی؛ با سوال‌های روزمره و واقعی بفهم با پارتنرت چقدر مچ هستی، کجاها به هم می‌خورین و دیت بعدی کجا برین.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "وایب‌چک",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f43f5e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="font-sans min-h-dvh bg-slate-100/70">
        {/* Mobile-first app shell: full width on mobile, centered app frame on desktop */}
        <div className="mx-auto min-h-dvh w-full max-w-md bg-slate-50 shadow-sm sm:border-x sm:border-slate-200/80 relative flex flex-col">
          <main className="flex-1 pb-24">{children}</main>
          <BottomNav />
        </div>
        <Analytics />
      </body>
    </html>
  );
}
