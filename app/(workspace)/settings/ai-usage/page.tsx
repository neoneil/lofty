import { AiAccessCheckout } from "@/components/billing/ai-access-checkout";
import { ACCOUNT_TYPE_LABELS } from "@/lib/access/account-type";
import { getStudentAccess } from "@/lib/access/student-access";
import { FREE_AI_DAILY_LIMIT } from "@/lib/ai/usage-limit";
import { requireUser } from "@/lib/auth/require-user";
import { AI_ACCESS_PACKAGES, formatAudAmount } from "@/lib/billing/ai-access-packages";

function todayStartSydney() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const offsetName = new Intl.DateTimeFormat("en-US", { timeZone: "Australia/Sydney", timeZoneName: "shortOffset" }).formatToParts(now).find((part) => part.type === "timeZoneName")?.value ?? "GMT+10";
  const match = offsetName.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  const offsetMinutes = match ? (match[1] === "+" ? 1 : -1) * (Number(match[2]) * 60 + Number(match[3] ?? 0)) : 600;
  return new Date(Date.UTC(Number(value.year), Number(value.month) - 1, Number(value.day)) - offsetMinutes * 60_000).toISOString();
}

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("zh-CN", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}

function statusLabel(status: string) {
  if (status === "fulfilled" || status === "paid") return "已付款";
  if (status === "pending") return "等待支付";
  if (status === "refunded") return "已退款";
  if (status === "failed") return "支付失败";
  return status;
}

function paymentNotice(value: string | string[] | undefined) {
  const payment = Array.isArray(value) ? value[0] : value;
  if (payment === "success") return "支付已完成。Stripe 确认后会自动延长会员有效期。";
  if (payment === "cancelled") return "本次支付已取消，没有产生新的会员时间。";
  return null;
}

export default async function AiUsageSettingsPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase, user } = await requireUser("/settings/ai-usage");
  const access = await getStudentAccess(user.id, user.email ?? null);
  const params = searchParams ? await searchParams : {};
  const notice = paymentNotice(params.payment);

  const [todayResult, purchasesResult] = await Promise.all([
    supabase.from("ai_usage_logs").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "success").gte("created_at", todayStartSydney()),
    supabase.from("ai_access_purchases").select("id,access_days,status,currency,amount_total,access_until,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(8),
  ]);

  const todayUsed = todayResult.count ?? 0;
  const unlimited = access.accountType !== "ordinary";
  const packages = AI_ACCESS_PACKAGES.map((item) => ({ code: item.code, days: item.days, label: item.label, amountAudCents: item.amountAudCents, recommended: "recommended" in item ? item.recommended : false }));

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-6 text-[var(--text)] sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-5xl space-y-6">
        <header className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
          <p className="text-sm font-semibold text-[var(--primary)]">AI Membership</p>
          <h1 className="mt-2 text-2xl font-bold">AI 使用权限</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">AI 会员为统一权限，不再区分 IELTS AI 与 PTE AI；学习内容仍按账户考试方向开放。</p>
        </header>

        {notice ? <div className="border border-[var(--primary)]/25 bg-[var(--primary-soft)] p-4 text-sm font-semibold text-[var(--primary)]">{notice}</div> : null}

        <section className="grid gap-4 border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)] sm:grid-cols-3 sm:p-6">
          <div><p className="text-xs text-[var(--text-faint)]">当前账户类型</p><p className="mt-2 text-xl font-bold text-[var(--text)]">{ACCOUNT_TYPE_LABELS[access.accountType]}</p></div>
          <div><p className="text-xs text-[var(--text-faint)]">今日已用</p><p className="mt-2 text-xl font-bold text-[var(--text)]">{todayUsed} / {unlimited ? "∞" : FREE_AI_DAILY_LIMIT}</p><p className="mt-2 text-xs text-[var(--text-soft)]">普通学员全站每天共用 {FREE_AI_DAILY_LIMIT} 次 AI。</p></div>
          <div><p className="text-xs text-[var(--text-faint)]">会员有效期</p><p className="mt-2 text-xl font-bold text-[var(--primary)]">{access.isAdmin ? "无限制" : access.isVip ? "VIP 学员" : access.accessUntil ? `至 ${formatDate(access.accessUntil)}` : "未开通"}</p></div>
        </section>

        <AiAccessCheckout packages={packages} />

        <section className="border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]">
          <div className="border-b border-[var(--border)] p-5"><h2 className="text-lg font-semibold">AI 开通记录</h2><p className="mt-1 text-sm text-[var(--text-soft)]">所有历史购买继续保留，新的购买统一延长 AI 会员有效期。</p></div>
          <div className="divide-y divide-[var(--border)]">
            {(purchasesResult.data ?? []).length > 0 ? (purchasesResult.data ?? []).map((purchase) => (
              <div key={purchase.id} className="grid gap-2 p-5 text-sm sm:grid-cols-[1.2fr_0.8fr_1fr_auto] sm:items-center"><div><p className="font-semibold">AI 会员 · {purchase.access_days} 天</p><p className="mt-1 text-xs text-[var(--text-soft)]">购买时间 {formatDate(purchase.created_at)}</p></div><p className="text-[var(--text-soft)]">{purchase.amount_total ? formatAudAmount(purchase.amount_total) : "-"}</p><p className="text-[var(--text-soft)]">有效至 {formatDate(purchase.access_until)}</p><span className="w-fit border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1 text-xs font-medium">{statusLabel(purchase.status)}</span></div>
            )) : <div className="p-5 text-sm text-[var(--text-soft)]">暂无 AI 开通记录。</div>}
          </div>
        </section>
      </section>
    </main>
  );
}
