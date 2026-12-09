"use client";

import Link from "next/link";
import { ChevronRight, UserCircle2 } from "lucide-react";

import { formatAiAccessDate } from "@/lib/ai/access-status";
import { cn } from "@/lib/utils";

type Props = {
  collapsed?: boolean;
  userId: string | null;
  email: string | null;
  accountLabel: string;
  accessUntil: string | null;
};

export function SidebarUser({ collapsed, userId, email, accountLabel, accessUntil }: Props) {
  const summary = accessUntil ? `有效期至 ${formatAiAccessDate(accessUntil)}` : accountLabel === "普通学员" ? "每日 3 次 AI" : "权限已开放";
  const initial = (email?.trim().slice(0, 1) || "U").toUpperCase();

  return (
    <Link href="/settings" title={`${accountLabel} · ${summary}`} className={cn("group relative mt-3 flex w-full items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-soft)] p-2.5 transition hover:bg-[var(--card-hover)]", collapsed ? "justify-center" : "justify-between")}>
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-sm font-bold text-[var(--primary)]">{userId ? initial : <UserCircle2 size={21} />}</span>
        {!collapsed ? <span className="min-w-0"><span className="block truncate text-sm font-bold text-[var(--text)]">{accountLabel}</span><span className="mt-0.5 block truncate text-[10px] font-medium text-[var(--primary)]">{summary}</span></span> : null}
      </span>
      {!collapsed ? <ChevronRight size={15} className="text-[var(--text-faint)]" /> : null}
    </Link>
  );
}
