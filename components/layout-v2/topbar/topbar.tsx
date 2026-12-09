"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { Breadcrumbs } from "./breadcrumbs";
import { ThemeToggle } from "./theme-toggle";
import { TopbarUser } from "./topbar-user";
import type { User } from "@supabase/supabase-js";

type Props = {
  user: User | null;
  canAccessAdmin: boolean;
};
export function Topbar({ user, canAccessAdmin }: Props) {
  return (
    <header className="sticky top-0 z-40 hidden h-[var(--topbar-height)] min-w-0 items-center justify-end border-b border-[var(--border)] bg-[color:var(--card)]/80 px-4 backdrop-blur-xl md:flex lg:justify-between lg:px-6">
      <div className="hidden min-w-0 flex-1 items-center gap-6 overflow-hidden lg:flex">
        <Breadcrumbs />
      </div>

      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 lg:gap-3">
        <ThemeToggle />

        <TopbarUser user={user} />

        {canAccessAdmin ? <Link href="/admin" aria-label="进入管理后台" title="小马哥" className="ml-1 flex h-11 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-3 text-sm font-semibold text-[var(--primary)] shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--primary)]/40 hover:bg-[var(--primary-soft)]"><ShieldCheck size={17} /><span className="hidden xl:inline">小马哥</span></Link> : null}
      </div>
    </header>
  );
}
