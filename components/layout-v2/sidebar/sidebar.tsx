"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Contact, Download, FileText, GraduationCap, Home, LibraryBig, Settings, ShieldCheck } from "lucide-react";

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

export function Sidebar({ userId, userEmail, examType, canAccessAdmin, accountType, accessUntil }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const examDirections: ProfileExamType[] = canAccessAdmin ? ["ielts", "pte"] : [examType];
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

        <SidebarGroup title="学习" subtitle="Study" collapsed={collapsed}>
          {examDirections.map((exam) => (
            <SidebarItem key={exam} href={`/${exam}`} label={`${exam.toUpperCase()} 题库`} subtitle="Question Bank" icon={<BookOpen size={18} />} collapsed={collapsed} />
          ))}
          <SidebarItem href="/my-courses" label="我的课程" subtitle="My Courses" icon={<GraduationCap size={18} />} collapsed={collapsed} />
          <SidebarItem href="/homework" label="我的作业" subtitle="Homework" icon={<FileText size={18} />} collapsed={collapsed} />
        </SidebarGroup>

        <SidebarGroup title="资源与账户" subtitle="Resources" collapsed={collapsed}>
          <SidebarItem href="/downloads" label="下载中心" subtitle="Downloads" icon={<Download size={18} />} collapsed={collapsed} />
          <SidebarItem href="/posts" label="备考文章" subtitle="Articles" icon={<LibraryBig size={18} />} collapsed={collapsed} />
          <SidebarItem href="/contact" label="联系老师" subtitle="Contact" icon={<Contact size={18} />} collapsed={collapsed} />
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
