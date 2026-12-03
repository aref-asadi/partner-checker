import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "وایب‌چک | شناخت واقعی پارتنر",
    short_name: "وایب‌چک",
    description:
      "آزمون روزمره و غیرکلیشه‌ای برای شناخت وایب پارتنر، بررسی تطابق دو نفره و ایده‌های دیت",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#f43f5e",
    orientation: "portrait",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
