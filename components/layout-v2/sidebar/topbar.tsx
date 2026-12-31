"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, Contact, Download, FileText, GraduationCap, Home, LibraryBig, Menu, Settings, ShieldCheck, X } from "lucide-react";

import { BrandLockup } from "@/components/site/brand-lockup";
import { BRAND_NAME_CN } from "@/lib/brand";
import type { ProfileExamType } from "@/lib/profile/exam-type";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: typeof Home };

function MobileNavItem({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const active = item.href === "/dashboard-v2" ? pathname === item.href : pathname.startsWith(item.href);
  const Icon = item.icon;
  return <Link href={item.href} onClick={onNavigate} className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 py-1.5 text-[10px] font-semibold", active ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--text-soft)]")}><Icon size={19} /><span className="truncate">{item.label}</span></Link>;
}

export function SidebarTopbar({ examType, canAccessAdmin }: { examType: ProfileExamType; canAccessAdmin: boolean }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const questionHref = examType === "pte" ? "/pte" : "/ielts";
  const primary: NavItem[] = canAccessAdmin
    ? [
        { href: "/dashboard-v2", label: "首页", icon: Home },
        { href: "/ielts", label: "IELTS", icon: BookOpen },
        { href: "/pte", label: "PTE", icon: BookOpen },
        { href: "/my-courses", label: "课程", icon: GraduationCap },
        { href: "/settings", label: "账户", icon: Settings },
      ]
    : [
        { href: "/dashboard-v2", label: "首页", icon: Home },
        { href: questionHref, label: "题库", icon: BookOpen },
        { href: "/my-courses", label: "课程", icon: GraduationCap },
        { href: "/homework", label: "作业", icon: FileText },
        { href: "/settings", label: "账户", icon: Settings },
      ];
  const more: NavItem[] = [
    { href: "/downloads", label: "下载中心", icon: Download },
    { href: "/posts", label: "备考文章", icon: LibraryBig },
    { href: "/contact", label: "联系老师", icon: Contact },
    ...(canAccessAdmin ? [{ href: "/homework", label: "我的作业", icon: FileText }] : []),
    ...(canAccessAdmin ? [{ href: "/admin", label: "管理后台", icon: ShieldCheck }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--sidebar)]/95 px-3 backdrop-blur-xl">
        <Link href="/" className="min-w-0"><BrandLockup size="sm" label={canAccessAdmin ? `${BRAND_NAME_CN} IELTS · PTE` : `${BRAND_NAME_CN}${examType.toUpperCase()}`} /></Link>
        <button type="button" onClick={() => setMoreOpen((value) => !value)} aria-label="更多导航" aria-expanded={moreOpen} className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] text-[var(--text)]">{moreOpen ? <X size={19} /> : <Menu size={19} />}</button>
      </header>

      {moreOpen ? <div className="fixed inset-x-3 top-16 z-[70] max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-2 shadow-[var(--shadow-lg)]"><div className="grid grid-cols-2 gap-2">{more.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} onClick={() => setMoreOpen(false)} className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-3 text-sm font-semibold text-[var(--text)]"><Icon size={17} className="text-[var(--primary)]" />{item.label}</Link>; })}</div></div> : null}

      <nav className="fixed inset-x-0 bottom-0 z-[60] grid h-[calc(4.25rem+env(safe-area-inset-bottom))] grid-cols-5 border-t border-[var(--border)] bg-[var(--card)]/96 px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl xl:hidden">
        {primary.map((item) => <MobileNavItem key={item.href} item={item} pathname={pathname} onNavigate={() => setMoreOpen(false)} />)}
      </nav>
    </>
  );
}
