import type { Metadata } from "next";

import { AiAccessCheckout } from "@/components/billing/ai-access-checkout";
import { getServerUser } from "@/lib/auth/server-auth";
import { AI_ACCESS_PACKAGES } from "@/lib/billing/ai-access-packages";

export const metadata: Metadata = {
  title: "AI 学习会员 | Lofty Education",
  description: "购买 Lofty Education 统一 AI 学习会员时间包。",
};

type Props = {
  searchParams?: Promise<{ payment?: string; reason?: string }>;
};

export default async function MembershipPage({ searchParams }: Props) {
  const context = await getServerUser();
  const params = searchParams ? await searchParams : null;
  const paymentError = params?.payment === "error";
  const reason = typeof params?.reason === "string" ? params.reason : "";
  const packages = AI_ACCESS_PACKAGES.map((item) => ({
    code: item.code,
    days: item.days,
    label: item.label,
    amountAudCents: item.amountAudCents,
    recommended: "recommended" in item ? item.recommended : false,
  }));

  return (
    <main className="min-h-screen bg-[var(--bg)] px-3 pb-10 pt-20 text-[var(--text)] sm:px-5 lg:px-6 lg:pt-24">
      <div className="mx-auto w-full max-w-6xl">
        {paymentError ? <div className="mb-4 rounded-[var(--radius-md)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm font-semibold text-[var(--danger)]">支付页面打开失败，请稍后重试或联系老师。{reason ? ` 错误：${reason}` : ""}</div> : null}
        <AiAccessCheckout packages={packages} isAuthenticated={Boolean(context)} loginHref="/login-v2?next=%2Fmembership" />
      </div>
    </main>
  );
}
