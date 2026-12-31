
import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./ui-skins.css";
import "./lofty-v2.css";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { DictionaryProvider } from "@/components/dictionary/dictionary-context";
import { StructuredData } from "@/components/seo/structured-data";
// import AuthDebug from "@/components/debug/auth-debug";
import LazyGlobalWidgets from "@/components/lazy-global-widgets";
import SearchProvider from "@/components/search/search-provider";
import { BRAND_ENGLISH_CN } from "@/lib/brand";
import { UI_SKINS, UI_SKIN_STORAGE_KEY } from "@/lib/ui-skins";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.loftypte.com.au"),
  title: {
    default: `${BRAND_ENGLISH_CN}|雅思 PTE 英语提分平台`,
    template: `%s|${BRAND_ENGLISH_CN}`,
  },

  description:
    `${BRAND_ENGLISH_CN}专注雅思 IELTS、PTE 考试培训与英语能力提升，提供写作批改、口语练习、阅读听力题库、AI 智能评分和在线精品课程。`,

  keywords: [
    BRAND_ENGLISH_CN,
    "雅思",
    "IELTS",
    "PTE",
    "雅思培训",
    "PTE培训",
    "雅思写作",
    "雅思口语",
    "英语学习",
    "留学英语",
    "墨尔本雅思",
    "在线英语课程",
  ],

  authors: [{ name: BRAND_ENGLISH_CN }],
  creator: BRAND_ENGLISH_CN,
  publisher: BRAND_ENGLISH_CN,

  openGraph: {
    title: `${BRAND_ENGLISH_CN}｜雅思 PTE 英语提分平台`,
    description:
      "专注雅思与 PTE 提分，AI 智能评分 + 专业课程，帮助学生高效提分。",
    url: "https://www.loftypte.com.au",
    siteName: BRAND_ENGLISH_CN,
    locale: "zh_CN",
    type: "website",
    images: [{ url: "/hero4.webp", width: 1811, height: 868, alt: "小马哥教育 IELTS 与 PTE 学习平台" }],
  },

  twitter: {
    card: "summary_large_image",
    title: `${BRAND_ENGLISH_CN}｜雅思 PTE 英语提分平台`,
    description: "专注雅思与 PTE 提分，结合专业课程、题库练习和 AI 学习反馈。",
    images: ["/hero4.webp"],
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: [
      { url: "/tab-m-icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/tab-m-icon.svg",
    apple: "/tab-m-icon.svg",
  },
};

function ThemeScript() {
  const script = `
(() => {
  try {
    const storedTheme = window.localStorage.getItem("lofty-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = !storedTheme || storedTheme === "system" ? (prefersDark ? "dark" : "light") : storedTheme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const storedSkin = window.localStorage.getItem(${JSON.stringify(UI_SKIN_STORAGE_KEY)});
    const skins = ${JSON.stringify(UI_SKINS.map((skin) => skin.id))};
    document.documentElement.dataset.uiSkin = skins.includes(storedSkin) ? storedSkin : "default";
    document.documentElement.style.setProperty("--hero-image", theme === "dark" ? "url('/hero_dark.webp')" : "url('/hero4.webp')");
  } catch {}
})();
`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": "https://www.loftypte.com.au/#organization",
  name: "小马哥教育",
  alternateName: "Lofty Education",
  url: "https://www.loftypte.com.au",
  logo: "https://www.loftypte.com.au/ma3.png",
  description: "位于澳大利亚墨尔本的 IELTS 与 PTE 课程及在线学习平台。",
  founder: { "@type": "Person", name: "Neil" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Melbourne",
    addressRegion: "VIC",
    addressCountry: "AU",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning>

      <body
        className={`${plusJakartaSans.variable} min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased`}
      >
        <ThemeScript />
        <StructuredData data={organizationSchema} />
        {/* <AuthDebug /> */}
        <div className="fixed-bg" />

        <DictionaryProvider>

          <SearchProvider>

            {children}

            <LazyGlobalWidgets />

          </SearchProvider>

        </DictionaryProvider>

        <Script id="tawk-chat" strategy="afterInteractive">
          {`
            window.Tawk_API = window.Tawk_API || {};
            window.Tawk_LoadStart = new Date();
            (function () {
              var script = document.createElement("script");
              script.async = true;
              script.src = "https://embed.tawk.to/6b359e2c63353d431808adfe/1kb4n3o1j";
              script.charset = "UTF-8";
              script.setAttribute("crossorigin", "*");
              document.head.appendChild(script);
            })();
          `}
        </Script>
        <Analytics />
        <SpeedInsights sampleRate={1} />

      </body>

    </html>
  );

}
