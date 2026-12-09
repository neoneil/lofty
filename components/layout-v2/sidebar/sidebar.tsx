"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Contact, Download, FileText, GraduationCap, Headphones, Home, LibraryBig, Mic, PenTool, Settings, ShieldCheck } from "lucide-react";

import { BrandLockup } from "@/components/site/brand-lockup";
import { ConfirmDialog } from "@/components/ui-v2/confirm-dialog";
import { ACCOUNT_TYPE_LABELS, type StudentAccountType } from "@/lib/access/account-type";
import { BRAND_NAME_CN } from "@/lib/brand";
import type { ProfileExamType } from "@/lib/profile/exam-type";
import { cn } from "@/lib/utils";
import { SidebarCollapseButton } from "./sidebar-collapse-button";
import { SidebarGroup } from "./sidebar-group";
import { SidebarItem } from "./sidebar-item";
import { SidebarUser } from "./sidebar-user";

type Props = {
  userId: string | null;
  userEmail: string | null;
  examType: ProfileExamType;
  canAccessAdmin: boolean;
  accountType: StudentAccountType;
  accessUntil: string | null;
};

const examItems = {
  ielts: [
    { href: "/ielts/listening", label: "听力", subtitle: "Listening", icon: Headphones, tone: "warning" as const },
    { href: "/ielts/speaking", label: "口语", subtitle: "Speaking", icon: Mic, tone: "danger" as const },
    { href: "/ielts/reading", label: "阅读", subtitle: "Reading", icon: BookOpen, tone: "success" as const },
    { href: "/ielts/writing", label: "写作", subtitle: "Writing", icon: PenTool, tone: "primary" as const },
    { href: "/mock-test/ielts", label: "雅思模考", subtitle: "Mock Test", icon: FileText, tone: "primary" as const },
  ],
  pte: [
    { href: "/pte/speaking", label: "口语", subtitle: "Speaking", icon: Mic, tone: "danger" as const },
    { href: "/pte/writing", label: "写作", subtitle: "Writing", icon: PenTool, tone: "primary" as const },
    { href: "/pte/reading", label: "阅读", subtitle: "Reading", icon: BookOpen, tone: "success" as const },
    { href: "/pte/listening", label: "听力", subtitle: "Listening", icon: Headphones, tone: "warning" as const },
    { href: "/mock-test/pte", label: "PTE 模考", subtitle: "Mock Test", icon: FileText, tone: "primary" as const },
  ],
};

export function Sidebar({ userId, userEmail, examType, canAccessAdmin, accountType, accessUntil }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldStartCollapsed = isIeltsExamRoute(pathname, searchParams);
  const [collapsed, setCollapsed] = useState(shouldStartCollapsed);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCollapsed(shouldStartCollapsed), 0);
    return () => window.clearTimeout(timer);
  }, [shouldStartCollapsed]);

  function handleSidebarClickCapture(event: React.MouseEvent<HTMLElement>) {
    if (!shouldStartCollapsed || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    const href = link?.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    const target = new URL(href, window.location.origin);
    const current = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
    const next = `${target.pathname}${target.search}${target.hash}`;
    if (target.origin !== window.location.origin || next === current) return;
    event.preventDefault();
    setPendingHref(next);
  }

  return (
    <aside onClickCapture={handleSidebarClickCapture} className={cn("sticky top-0 flex h-dvh flex-col overflow-hidden border-r border-[var(--border)] bg-[var(--sidebar)] p-3 transition-[width] duration-200", collapsed ? "w-[76px]" : "w-[224px]")}>
      <div className={cn("flex h-14 items-center", collapsed ? "justify-center" : "gap-2 px-1")}>
        {!collapsed ? <Link href="/" className="min-w-0 flex-1"><BrandLockup size="sm" label={canAccessAdmin ? `${BRAND_NAME_CN} IELTS · PTE` : `${BRAND_NAME_CN}${examType.toUpperCase()}`} /></Link> : null}
        <SidebarCollapseButton collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      </div>

      <div className="scrollbar-hide mt-3 flex-1 space-y-5 overflow-y-auto pr-1">
        <SidebarGroup collapsed={collapsed}>
          <SidebarItem href="/dashboard-v2" label="首页" subtitle="Home" icon={<Home size={18} />} collapsed={collapsed} />
        </SidebarGroup>

        {canAccessAdmin ? (
          <>
            <SidebarGroup title="IELTS 题库" subtitle="IELTS Question Bank" collapsed={collapsed}>
              {examItems.ielts.map((item) => <SidebarItem key={item.href} href={item.href} label={item.label} subtitle={item.subtitle} icon={<item.icon size={17} />} iconTone={item.tone} collapsed={collapsed} />)}
            </SidebarGroup>
            <SidebarGroup title="PTE 题库" subtitle="PTE Question Bank" collapsed={collapsed}>
              {examItems.pte.map((item) => <SidebarItem key={item.href} href={item.href} label={item.label} subtitle={item.subtitle} icon={<item.icon size={17} />} iconTone={item.tone} collapsed={collapsed} />)}
            </SidebarGroup>
          </>
        ) : (
          <SidebarGroup title={`${examType.toUpperCase()} 题库`} subtitle="Question Bank" collapsed={collapsed}>
            {examItems[examType].map((item) => <SidebarItem key={item.href} href={item.href} label={item.label} subtitle={item.subtitle} icon={<item.icon size={17} />} iconTone={item.tone} collapsed={collapsed} />)}
          </SidebarGroup>
        )}

        <SidebarGroup title="学习中心" subtitle="Learning" collapsed={collapsed}>
          <SidebarItem href="/my-courses" label="我的课程" subtitle="My Courses" icon={<GraduationCap size={18} />} iconTone="success" collapsed={collapsed} />
          <SidebarItem href="/homework" label="我的作业" subtitle="Homework" icon={<FileText size={18} />} iconTone="primary" collapsed={collapsed} />
          <SidebarItem href="/downloads" label="下载中心" subtitle="Downloads" icon={<Download size={18} />} iconTone="warning" collapsed={collapsed} />
          <SidebarItem href="/posts" label="备考文章" subtitle="Articles" icon={<LibraryBig size={18} />} iconTone="success" collapsed={collapsed} />
          <SidebarItem href="/contact" label="联系老师" subtitle="Contact" icon={<Contact size={18} />} iconTone="danger" collapsed={collapsed} />
          <SidebarItem href="/settings" label="账户设置" subtitle="Account" icon={<Settings size={18} />} collapsed={collapsed} />
          {canAccessAdmin ? <SidebarItem href="/admin" label="管理后台" subtitle="Admin" icon={<ShieldCheck size={18} />} iconTone="danger" collapsed={collapsed} /> : null}
        </SidebarGroup>
      </div>

      <SidebarUser collapsed={collapsed} userId={userId} email={userEmail} accountLabel={ACCOUNT_TYPE_LABELS[accountType]} accessUntil={accessUntil} />

      <ConfirmDialog open={Boolean(pendingHref)} title="确认离开当前 Test？" description="当前页面中的未提交答案可能不会保留。" confirmLabel="确认离开" cancelLabel="继续答题" onConfirm={() => { const href = pendingHref; setPendingHref(null); if (href) router.push(href); }} onCancel={() => setPendingHref(null)} />
    </aside>
  );
}

function isIeltsExamRoute(pathname: string, searchParams: Pick<URLSearchParams, "get">) {
  if (pathname !== "/ielts/listening" && pathname !== "/ielts/reading") return false;
  return Boolean(searchParams.get("book") && searchParams.get("test"));
}
