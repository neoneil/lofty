import type { ProfileExamType } from "@/lib/profile/exam-type";

export type StudentAccountType = "ordinary" | "paid" | "vip" | "admin";

export type ProductAccessRow = {
  product_scope?: string | null;
  is_unlimited?: boolean | null;
  unlimited_until?: string | null;
};

export const ACCOUNT_TYPE_LABELS: Record<StudentAccountType, string> = {
  ordinary: "普通学员",
  paid: "付费学员",
  vip: "VIP 学员",
  admin: "小马哥",
};

export function isActiveAccessRow(row: ProductAccessRow, now = Date.now()) {
  if (!row.is_unlimited) return false;
  if (!row.unlimited_until) return true;
  const expiresAt = new Date(row.unlimited_until).getTime();
  return Number.isFinite(expiresAt) && expiresAt > now;
}

export function getLatestAccessExpiry(rows: ProductAccessRow[]) {
  const timestamps = rows
    .filter((row) => isActiveAccessRow(row) && row.unlimited_until)
    .map((row) => new Date(row.unlimited_until as string).getTime())
    .filter(Number.isFinite);

  if (timestamps.length === 0) return null;
  return new Date(Math.max(...timestamps)).toISOString();
}

export function resolveAccountType({
  isAdmin,
  isVip,
  productAccess,
}: {
  isAdmin: boolean;
  isVip: boolean;
  productAccess: ProductAccessRow[];
}): StudentAccountType {
  if (isAdmin) return "admin";
  if (isVip) return "vip";
  if (productAccess.some((row) => isActiveAccessRow(row))) return "paid";
  return "ordinary";
}

export function canUseFullStudentProduct(accountType: StudentAccountType) {
  return accountType === "paid" || accountType === "vip" || accountType === "admin";
}

export function canAccessExamDirection(accountType: StudentAccountType, examType: ProfileExamType, requested: ProfileExamType) {
  return accountType === "admin" || examType === requested;
}
