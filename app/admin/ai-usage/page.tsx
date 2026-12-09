import { revalidatePath } from "next/cache";

import { AdminAiLimitForm } from "./admin-ai-limit-form";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export type AiLimitActionState = {
  status: "idle" | "success" | "error";
  message: string;
  savedAt?: number;
};

function getUsageWindows() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  return {
    nowMs: now.getTime(),
    todayStart: todayStart.toISOString(),
    monthStart: monthStart.toISOString(),
  };
}

const initialAiLimitActionState: AiLimitActionState = {
  status: "idle",
  message: "",
};

async function updateAiLimit(_prevState: AiLimitActionState, formData: FormData): Promise<AiLimitActionState> {
  "use server";

  await requireAdmin("/admin/ai-usage");

  const userId = String(formData.get("user_id") ?? "");
  const addDays = Number(formData.get("add_days"));
  const clearAccess = String(formData.get("clear_access") ?? "") === "true";

  if (!userId) {
    return {
      status: "error",
      message: "保存失败：缺少用户信息。",
    };
  }

  const supabase = createAdminClient();
  const now = new Date();

  if (Number.isFinite(addDays) && [30, 90, 180].includes(addDays)) {
    const { data: currentLimits, error: currentLimitError } = await supabase
      .from("ai_user_product_limits")
      .select("unlimited_until")
      .eq("user_id", userId)
      .order("unlimited_until", { ascending: false, nullsFirst: false });

    if (currentLimitError) {
      return {
        status: "error",
        message: `追加失败：${currentLimitError.message}`,
      };
    }

    const currentUntilValue = (currentLimits ?? []).map((item) => item.unlimited_until).filter(Boolean).sort().at(-1) ?? null;
    const currentUntil = currentUntilValue ? new Date(currentUntilValue) : null;
    const baseDate = currentUntil && !Number.isNaN(currentUntil.getTime()) && currentUntil.getTime() > now.getTime()
      ? currentUntil
      : now;
    const nextUntil = new Date(baseDate);
    nextUntil.setDate(nextUntil.getDate() + addDays);

    const { error } = await supabase.from("ai_user_product_limits").upsert(["ielts", "pte"].map((productScope) => ({
        user_id: userId,
        product_scope: productScope,
        daily_limit: 3,
        monthly_limit: 1000000,
        is_unlimited: true,
        unlimited_until: nextUntil.toISOString(),
        updated_at: now.toISOString(),
      })), { onConflict: "user_id,product_scope" });

    if (error) {
      return {
        status: "error",
        message: `追加失败：${error.message}`,
      };
    }

    revalidatePath("/admin/ai-usage");

    return {
      status: "success",
      message: `已追加 ${addDays} 天统一 AI 会员，有效至 ${nextUntil.toLocaleString("zh-CN", { timeZone: "Australia/Sydney" })}`,
      savedAt: Date.now(),
    };
  }

  if (clearAccess) {
    const { error } = await supabase
      .from("ai_user_product_limits")
      .update({
        daily_limit: 3,
        monthly_limit: 1000000,
        is_unlimited: false,
        unlimited_until: null,
        updated_at: now.toISOString(),
      })
      .eq("user_id", userId);

    if (error) {
      return {
        status: "error",
        message: `清除失败：${error.message}`,
      };
    }

    revalidatePath("/admin/ai-usage");

    return {
      status: "success",
      message: "已清除统一 AI 会员时间权限",
      savedAt: Date.now(),
    };
  }

  return { status: "error", message: "请选择 30、90 或 180 天。" };
}

export default async function AdminAiUsagePage() {
  await requireAdmin("/admin/ai-usage");

  const supabase = createAdminClient();
  const { nowMs, todayStart } = getUsageWindows();

  const [limitsResult, todayLogsResult, profilesResult] = await Promise.all([
    supabase
      .from("ai_user_product_limits")
      .select("user_id, product_scope, is_unlimited, unlimited_until")
      .order("user_id", { ascending: true })
      .order("product_scope", { ascending: true }),
    supabase
      .from("ai_usage_logs")
      .select("user_id, product_scope")
      .gte("created_at", todayStart)
      .eq("status", "success")
      .in("product_scope", ["ielts", "pte"]),
    supabase.from("profiles").select("id, email, full_name, exam_type, is_my_student").order("created_at", { ascending: true }),
  ]);

  const limits = limitsResult.data ?? [];
  const profiles = profilesResult.data ?? [];

  const todayCounts = new Map<string, number>();
  for (const log of todayLogsResult.data ?? []) {
    todayCounts.set(log.user_id, (todayCounts.get(log.user_id) ?? 0) + 1);
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--text)] sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-7xl space-y-6">
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <p className="text-sm font-semibold text-[var(--text-soft)]">Admin</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)]">AI Usage 管理</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">统一管理学生 AI 会员，按 30 / 90 / 180 天追加时间；不再区分 IELTS AI 与 PTE AI。</p>
        </div>

        <div className="grid gap-4">
          {profiles.map((profile, index) => {
            const activeUntil = limits.filter((item) => item.user_id === profile.id && item.is_unlimited && item.unlimited_until && new Date(item.unlimited_until).getTime() > nowMs).map((item) => item.unlimited_until as string).sort().at(-1) ?? null;
            return <AdminAiLimitForm key={profile.id} action={updateAiLimit} initialState={initialAiLimitActionState} displayIndex={index + 1} userId={profile.id} displayName={profile.full_name || profile.email || profile.id} email={profile.email || profile.id} unlimitedUntil={activeUntil} todayUsed={todayCounts.get(profile.id) ?? 0} isVip={Boolean(profile.is_my_student)} />;
          })}
        </div>
      </section>
    </main>
  );
}
