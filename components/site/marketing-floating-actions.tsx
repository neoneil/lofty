"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BrainCircuit, CalendarCheck2 } from "lucide-react";

const actions = [
  {
    href: "/contact#contact-form",
    title: "预约学习诊断",
    shortTitle: "免费诊断",
    icon: CalendarCheck2,
  },
  {
    href: "/membership",
    title: "查看 AI 会员",
    shortTitle: "AI 会员",
    icon: BrainCircuit,
  },
];

export function MarketingFloatingActions() {
  const pathname = usePathname();
  const hiddenOnThisPage = ["/membership", "/contact", "/privacy-policy", "/terms-of-service", "/refund-policy", "/login", "/login-v2", "/sign-up", "/sign-up-v2"].includes(pathname);

  if (hiddenOnThisPage) return null;

  return (
    <>
      <div className="h-[calc(4.5rem+env(safe-area-inset-bottom))] 2xl:hidden" aria-hidden="true" />
      <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 right-3 z-40 mx-auto grid max-w-sm grid-cols-2 gap-2 2xl:hidden">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.href} href={action.href} className="flex h-12 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-center text-xs font-bold text-[var(--text)] shadow-[var(--shadow-lg)] backdrop-blur-xl transition active:scale-[0.98] first:border-[var(--primary)] first:bg-[var(--primary)] first:text-white">
              <Icon size={17} className="shrink-0" />
              <span>{action.shortTitle}</span>
            </Link>
          );
        })}
      </div>

      <div className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 2xl:block">
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-lg)] backdrop-blur-xl">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className={`group flex w-[96px] flex-col items-center gap-2 px-2 py-4 text-center transition hover:bg-[var(--primary-soft)] ${index ? "border-t border-[var(--border)]" : ""}`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--primary)] transition group-hover:border-[var(--primary)]/35 group-hover:bg-[var(--card)]">
                  <Icon size={19} />
                </span>
                <span className="text-xs font-bold leading-5 text-[var(--text)]">{action.title}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
