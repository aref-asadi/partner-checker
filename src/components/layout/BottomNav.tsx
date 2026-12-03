"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Sparkles,
  HeartHandshake,
  BookOpen,
  User,
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "خانه", icon: Home },
  { href: "/quizzes", label: "آزمون‌ها", icon: Sparkles },
  { href: "/match", label: "مچ‌چکر", icon: HeartHandshake },
  { href: "/blog", label: "ایده دیت", icon: BookOpen },
  { href: "/profile", label: "پروفایل", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-white/90 backdrop-blur-lg border-t border-slate-200/80 shadow-nav pb-safe">
      <div className="flex items-center justify-around px-2 pt-2 pb-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : item.href === "/profile"
              ? pathname.startsWith("/profile") || pathname.startsWith("/auth")
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-1 py-1 px-3 rounded-2xl transition-colors"
            >
              {isActive && (
                <motion.span
                  layoutId="bottomNavPill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 bg-brand-50 rounded-2xl -z-10"
                />
              )}
              <Icon
                className={`w-5 h-5 transition-colors ${
                  isActive ? "text-brand-600 stroke-[2.4]" : "text-slate-400"
                }`}
              />
              <span
                className={`text-[11px] font-medium transition-colors ${
                  isActive ? "text-brand-600" : "text-slate-500"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
