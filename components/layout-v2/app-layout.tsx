"use client";

import { ReactNode } from "react";
import { useSearchParams } from "next/navigation";

import { Sidebar } from "@/components/layout-v2/sidebar/sidebar";
import { SidebarTopbar } from "@/components/layout-v2/sidebar/topbar";
import type { User } from "@supabase/supabase-js";
import { Topbar } from "@/components/layout-v2/topbar/topbar";
import type { StudentAccountType } from "@/lib/access/account-type";
import type { ProfileExamType } from "@/lib/profile/exam-type";

type Props = {
  children: ReactNode;
  user: User | null;
  canAccessAdmin: boolean;
  examType: ProfileExamType | null;
  accountType: StudentAccountType;
  accessUntil: string | null;
};

export function AppLayout({
  children,
  user,
  canAccessAdmin,
  examType,
  accountType,
  accessUntil,
}: Props) {
  const searchParams = useSearchParams();
  const isCourseEmbed = searchParams.get("embed") === "course";

  if (isCourseEmbed) {
    return <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]"><main className="min-h-dvh p-1 sm:p-2">{children}</main></div>;
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-[var(--bg)] xl:flex-row">

      <div className="xl:hidden">
        <SidebarTopbar examType={examType ?? "ielts"} canAccessAdmin={canAccessAdmin} />
      </div>

      <div className="lofty-workspace-rail hidden xl:block">
        <Sidebar userId={user?.id ?? null} userEmail={user?.email ?? null} examType={examType ?? "ielts"} canAccessAdmin={canAccessAdmin} accountType={accountType} accessUntil={accessUntil} />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">

        <Topbar user={user} canAccessAdmin={canAccessAdmin} />

        <main className="lofty-workspace-content flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-1 pb-[calc(5rem+env(safe-area-inset-bottom))] xl:pb-1">

          {children}

        </main>

      </div>

    </div>
  );

}
