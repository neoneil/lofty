import { ACCOUNT_TYPE_LABELS, getLatestAccessExpiry, resolveAccountType } from "@/lib/access/account-type";
import { normalizeAiAccessProductScope, type AiAccessProductScope } from "@/lib/billing/ai-access-packages";

export type AiAccessStatusItem = {
  product_scope?: string | null;
  productScope?: string | null;
  is_unlimited?: boolean | null;
  isUnlimited?: boolean | null;
  unlimited_until?: string | null;
  unlimitedUntil?: string | null;
};

export type AiAccessDisplayOptions = {
  role?: string | null;
  email?: string | null;
  isMyStudent?: boolean | null;
  productAccess?: AiAccessStatusItem[] | null;
};

type ActiveAiAccess = {
  scope: AiAccessProductScope;
  label: string;
  unlimitedUntil: string | null;
};

export function formatAiAccessDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function getProductLabel(scope: AiAccessProductScope) {
  return scope === "ielts" ? "IELTS AI" : "PTE AI";
}

export function getActiveAiAccess(productAccess: AiAccessStatusItem[] | null | undefined): ActiveAiAccess[] {
  const now = Date.now();

  return (productAccess ?? [])
    .map((item) => {
      const scope = normalizeAiAccessProductScope(item.productScope ?? item.product_scope);
      if (!scope) return null;

      const isUnlimited = Boolean(item.isUnlimited ?? item.is_unlimited);
      const unlimitedUntil = item.unlimitedUntil ?? item.unlimited_until ?? null;
      const expiresAt = unlimitedUntil ? new Date(unlimitedUntil).getTime() : null;
      const isActive = isUnlimited && (!expiresAt || expiresAt > now);
      if (!isActive) return null;

      return {
        scope,
        label: getProductLabel(scope),
        unlimitedUntil,
      };
    })
    .filter((item): item is ActiveAiAccess => Boolean(item))
    .sort((a, b) => a.scope.localeCompare(b.scope));
}

export function getAccountStatusLabel({ role, isMyStudent, productAccess }: AiAccessDisplayOptions) {
  const rows = productAccess ?? [];
  const accountType = resolveAccountType({
    isAdmin: role === "admin" || role === "editor",
    isVip: Boolean(isMyStudent),
    productAccess: rows.map((item) => ({
      product_scope: item.productScope ?? item.product_scope,
      is_unlimited: item.isUnlimited ?? item.is_unlimited,
      unlimited_until: item.unlimitedUntil ?? item.unlimited_until,
    })),
  });
  return ACCOUNT_TYPE_LABELS[accountType];
}

export function getAiAccessSummaryLabel({ role, isMyStudent, productAccess }: AiAccessDisplayOptions) {
  if (role === "admin" || role === "editor") return "全部功能开放";
  if (isMyStudent) return "VIP 权限有效";

  const activeAccess = getActiveAiAccess(productAccess);
  if (activeAccess.length === 0) return "每日 3 次 AI 体验";

  const expiry = getLatestAccessExpiry(activeAccess.map((item) => ({ is_unlimited: true, unlimited_until: item.unlimitedUntil })));
  return expiry ? `有效期至 ${formatAiAccessDate(expiry)}` : "会员权限有效";
}

export function getAiAccessDetailLabels({ role, isMyStudent, productAccess }: AiAccessDisplayOptions) {
  if (role === "admin" || role === "editor") return ["小马哥账户：全部功能开放"];
  if (isMyStudent) return ["VIP 学员：AI、课程与模考开放"];

  const activeAccess = getActiveAiAccess(productAccess);
  if (activeAccess.length === 0) return ["普通学员：每日 3 次 AI 体验"];

  const expiry = getLatestAccessExpiry(activeAccess.map((item) => ({ is_unlimited: true, unlimited_until: item.unlimitedUntil })));
  return [expiry ? `统一会员有效期至 ${formatAiAccessDate(expiry)}` : "统一会员权限有效"];
}
