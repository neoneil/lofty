import "server-only";

import { AsyncLocalStorage } from "async_hooks";

import { canAccessAdmin } from "@/lib/auth/admin-access";
import { normalizeProfileExamType, type ProfileExamType } from "@/lib/profile/exam-type";
import { createAdminClient } from "@/lib/supabase/admin";

export type AiProductScope = ProfileExamType;

export type AiUsageLimitCode =
  | "AI_LIMIT_RECORD_NOT_FOUND"
  | "AI_DAILY_LIMIT_REACHED"
  | "AI_MONTHLY_LIMIT_REACHED"
  | "AI_EXAM_ACCESS_DENIED";

export type AiUsageLimitResult =
  | {
      allowed: true;
      userId: string;
      feature: string;
      isUnlimited: boolean;
      todayUsed: number;
      monthUsed: number;
      dailyLimit: number;
      monthlyLimit: number;
      unlimitedUntil: string | null;
      usageLogId?: number | null;
      productScope?: AiProductScope | null;
    }
  | {
      allowed: false;
      code: AiUsageLimitCode;
      message: string;
      userId: string;
      feature: string;
      todayUsed: number;
      monthUsed: number;
      dailyLimit: number | null;
      monthlyLimit: number | null;
      isUnlimited: boolean;
      unlimitedUntil: string | null;
      productScope?: AiProductScope | null;
    };

type ReserveAiUsageRpcResult = {
  allowed?: boolean;
  code?: AiUsageLimitCode;
  message?: string;
  userId?: string;
  feature?: string;
  isUnlimited?: boolean;
  todayUsed?: number;
  monthUsed?: number;
  dailyLimit?: number | null;
  monthlyLimit?: number | null;
  unlimitedUntil?: string | null;
  usageLogId?: number | string | null;
  productScope?: string | null;
};

export type RecordAiUsageParams = {
  usageLogId?: number | null;
  userId: string;
  feature: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  estimatedCost?: number;
  status?: "success" | "error";
  errorMessage?: string | null;
  productScope?: AiProductScope | null;
};

const aiUsageReservationStorage = new AsyncLocalStorage<{
  usageLogId: number;
  userId: string;
  feature: string;
  productScope: AiProductScope | null;
}>();

export const FREE_AI_DAILY_LIMIT = 3;

const IELTS_AI_FEATURES = new Set([
  "admin_analyze_answer",
  "admin_analyze_essay_sentence",
  "admin_generate_essay_answer",
  "admin_generate_writing_prompt",
  "selective_writing_review",
]);

export function resolveAiProductScope(feature: string, requestedScope?: unknown): AiProductScope | null {
  const normalizedRequestedScope = normalizeProfileExamType(requestedScope);
  if (normalizedRequestedScope) return normalizedRequestedScope;

  if (feature.startsWith("ielts_") || IELTS_AI_FEATURES.has(feature)) return "ielts";
  if (feature.startsWith("pte_") || feature.includes("_pte_")) return "pte";

  return null;
}

function normalizeReserveResult(data: ReserveAiUsageRpcResult, fallbackUserId: string, fallbackFeature: string, fallbackProductScope: AiProductScope | null): AiUsageLimitResult {
  const productScope = resolveAiProductScope(fallbackFeature, data.productScope ?? fallbackProductScope);

  if (data.allowed) {
    return {
      allowed: true,
      userId: data.userId ?? fallbackUserId,
      feature: data.feature ?? fallbackFeature,
      isUnlimited: Boolean(data.isUnlimited),
      todayUsed: Number(data.todayUsed ?? 0),
      monthUsed: Number(data.monthUsed ?? 0),
      dailyLimit: productScope && !data.isUnlimited ? FREE_AI_DAILY_LIMIT : Number(data.dailyLimit ?? 0),
      monthlyLimit: Number(data.monthlyLimit ?? 0),
      unlimitedUntil: data.unlimitedUntil ?? null,
      usageLogId: data.usageLogId == null ? null : Number(data.usageLogId),
      productScope,
    };
  }

  return {
    allowed: false,
    code: data.code ?? "AI_LIMIT_RECORD_NOT_FOUND",
    message: data.message ?? "AI usage limit record was not found for this user.",
    userId: data.userId ?? fallbackUserId,
    feature: data.feature ?? fallbackFeature,
    todayUsed: Number(data.todayUsed ?? 0),
    monthUsed: Number(data.monthUsed ?? 0),
    dailyLimit: data.dailyLimit ?? null,
    monthlyLimit: data.monthlyLimit ?? null,
    isUnlimited: Boolean(data.isUnlimited),
    unlimitedUntil: data.unlimitedUntil ?? null,
    productScope,
  };
}

function getUsageWindows() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  return {
    todayStart: todayStart.toISOString(),
    monthStart: monthStart.toISOString(),
  };
}

async function countSuccessfulUsage(userId: string, productScope?: AiProductScope | null) {
  const supabase = createAdminClient();
  const { todayStart, monthStart } = getUsageWindows();
  const todayQuery = supabase
    .from("ai_usage_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", todayStart)
    .eq("status", "success");
  const monthQuery = supabase
    .from("ai_usage_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", monthStart)
    .eq("status", "success");

  if (productScope) {
    todayQuery.eq("product_scope", productScope);
    monthQuery.eq("product_scope", productScope);
  } else if (productScope === null) {
    todayQuery.is("product_scope", null);
    monthQuery.is("product_scope", null);
  }

  const [todayResult, monthResult] = await Promise.all([
    todayQuery,
    monthQuery,
  ]);

  return {
    todayUsed: todayResult.count ?? 0,
    monthUsed: monthResult.count ?? 0,
  };
}

export async function checkAiUsageLimit(userId: string, feature: string, productScope?: AiProductScope | null): Promise<AiUsageLimitResult> {
  const supabase = createAdminClient();
  const resolvedProductScope = resolveAiProductScope(feature, productScope);

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, email, is_my_student, exam_type")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("Failed to check profile AI access:", profileError.message);
  }

  if (profile?.is_my_student || canAccessAdmin(profile?.role, profile?.email)) {
    return {
      allowed: true,
      userId,
      feature,
      isUnlimited: true,
      todayUsed: 0,
      monthUsed: 0,
      dailyLimit: 0,
      monthlyLimit: 0,
      unlimitedUntil: null,
      productScope: resolvedProductScope,
    };
  }

  const profileExamType = normalizeProfileExamType(profile?.exam_type) ?? "ielts";
  if (resolvedProductScope && resolvedProductScope !== profileExamType) {
    return {
      allowed: false,
      code: "AI_EXAM_ACCESS_DENIED",
      message: "当前账户不能使用另一考试方向的 AI 功能。",
      userId,
      feature,
      todayUsed: 0,
      monthUsed: 0,
      dailyLimit: FREE_AI_DAILY_LIMIT,
      monthlyLimit: null,
      isUnlimited: false,
      unlimitedUntil: null,
      productScope: resolvedProductScope,
    };
  }

  const { data: productLimits, error } = await supabase
    .from("ai_user_product_limits")
    .select("product_scope, daily_limit, monthly_limit, is_unlimited, unlimited_until")
    .eq("user_id", userId);
  if (error) console.error("Failed to load unified AI access:", error.message);

  const limits = productLimits ?? [];
  const now = Date.now();
  const activePaidLimit = limits
    .filter((item) => item.is_unlimited && (!item.unlimited_until || new Date(item.unlimited_until).getTime() > now))
    .sort((a, b) => new Date(b.unlimited_until ?? "9999-12-31").getTime() - new Date(a.unlimited_until ?? "9999-12-31").getTime())[0] ?? null;

  if (activePaidLimit) {
    return {
      allowed: true,
      userId,
      feature,
      isUnlimited: true,
      todayUsed: 0,
      monthUsed: 0,
      dailyLimit: activePaidLimit.daily_limit,
      monthlyLimit: activePaidLimit.monthly_limit,
      unlimitedUntil: activePaidLimit.unlimited_until,
      productScope: resolvedProductScope,
    };
  }

  const { todayUsed, monthUsed } = await countSuccessfulUsage(userId);
  const effectiveDailyLimit = FREE_AI_DAILY_LIMIT;

  if (todayUsed >= effectiveDailyLimit) {
    return {
      allowed: false,
      code: "AI_DAILY_LIMIT_REACHED",
      message: "今日免费 AI 使用次数已用完。开通 AI 权限后可继续使用。",
      userId,
      feature,
      todayUsed,
      monthUsed,
      dailyLimit: effectiveDailyLimit,
      monthlyLimit: null,
      isUnlimited: false,
      unlimitedUntil: null,
      productScope: resolvedProductScope,
    };
  }

  return {
    allowed: true,
    userId,
    feature,
    isUnlimited: false,
    todayUsed,
    monthUsed,
    dailyLimit: effectiveDailyLimit,
    monthlyLimit: 0,
    unlimitedUntil: null,
    productScope: resolvedProductScope,
  };
}

export async function reserveAiUsage(userId: string, feature: string, productScope?: AiProductScope | null): Promise<AiUsageLimitResult> {
  const supabase = createAdminClient();
  const resolvedProductScope = resolveAiProductScope(feature, productScope);
  const preflight = await checkAiUsageLimit(userId, feature, resolvedProductScope);

  if (!preflight.allowed) return preflight;

  if (preflight.isUnlimited) {
    aiUsageReservationStorage.enterWith({
      usageLogId: 0,
      userId: preflight.userId,
      feature: preflight.feature,
      productScope: preflight.productScope ?? null,
    });
    return preflight;
  }

  if (resolvedProductScope) {
    await supabase.from("ai_user_product_limits").upsert({
      user_id: userId,
      product_scope: resolvedProductScope,
      daily_limit: FREE_AI_DAILY_LIMIT,
      monthly_limit: 1000000,
      is_unlimited: false,
      unlimited_until: null,
    }, { onConflict: "user_id,product_scope", ignoreDuplicates: true });
  }

  const rpcName = resolvedProductScope ? "reserve_ai_product_usage" : "reserve_ai_usage";
  const rpcParams = resolvedProductScope
    ? {
      p_user_id: userId,
      p_feature: feature,
      p_product_scope: resolvedProductScope,
      p_reservation_model: "reserved",
    }
    : {
      p_user_id: userId,
      p_feature: feature,
      p_reservation_model: "reserved",
    };
  const { data, error } = await supabase.rpc(rpcName, rpcParams);

  if (error) {
    console.error("Failed to reserve AI usage:", error.message);
    return checkAiUsageLimit(userId, feature, resolvedProductScope);
  }

  const result = normalizeReserveResult((data ?? {}) as ReserveAiUsageRpcResult, userId, feature, resolvedProductScope);

  if (result.allowed && resolvedProductScope && !result.isUnlimited && result.todayUsed > FREE_AI_DAILY_LIMIT) {
    return {
      allowed: false,
      code: "AI_DAILY_LIMIT_REACHED",
      message: "今日免费 AI 使用次数已用完。开通 AI 权限后可继续使用。",
      userId,
      feature,
      todayUsed: result.todayUsed,
      monthUsed: result.monthUsed,
      dailyLimit: FREE_AI_DAILY_LIMIT,
      monthlyLimit: result.monthlyLimit,
      isUnlimited: false,
      unlimitedUntil: null,
      productScope: resolvedProductScope,
    };
  }

  if (result.allowed && result.usageLogId) {
    aiUsageReservationStorage.enterWith({
      usageLogId: result.usageLogId,
      userId: result.userId,
      feature: result.feature,
      productScope: result.productScope ?? null,
    });
  } else if (result.allowed) {
    aiUsageReservationStorage.enterWith({
      usageLogId: 0,
      userId: result.userId,
      feature: result.feature,
      productScope: result.productScope ?? null,
    });
  }

  return result;
}

export async function recordAiUsage({
  usageLogId,
  userId,
  feature,
  model,
  promptTokens = 0,
  completionTokens = 0,
  totalTokens = 0,
  estimatedCost = 0,
  status = "success",
  errorMessage = null,
  productScope = null,
}: RecordAiUsageParams) {
  const supabase = createAdminClient();
  const reservation = aiUsageReservationStorage.getStore();
  const targetUsageLogId = usageLogId ?? (reservation?.userId === userId && reservation.feature === feature ? reservation.usageLogId : null);
  const resolvedProductScope = resolveAiProductScope(feature, productScope ?? reservation?.productScope ?? null);

  if (targetUsageLogId) {
    const { error } = await supabase
      .from("ai_usage_logs")
      .update({
        feature,
        model,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost: estimatedCost,
        status,
        error_message: errorMessage,
        product_scope: resolvedProductScope,
      })
      .eq("id", targetUsageLogId)
      .eq("user_id", userId);

    if (error) {
      console.error("Failed to update reserved AI usage:", error.message);
    }

    return;
  }

  const { error } = await supabase.from("ai_usage_logs").insert({
    user_id: userId,
    feature,
    model,
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    total_tokens: totalTokens,
    estimated_cost: estimatedCost,
    status,
    error_message: errorMessage,
    product_scope: resolvedProductScope,
  });

  if (error) {
    console.error("Failed to record AI usage:", error.message);
  }
}

export function getAiLimitResponse(limit: Exclude<AiUsageLimitResult, { allowed: true }>) {
  return {
    ok: false,
    code: limit.code,
    message: limit.message,
  };
}
