import "server-only";

import { cache } from "react";

import { getLatestAccessExpiry, resolveAccountType, type ProductAccessRow, type StudentAccountType } from "@/lib/access/account-type";
import { canAccessAdmin } from "@/lib/auth/admin-access";
import { normalizeProfileExamType, type ProfileExamType } from "@/lib/profile/exam-type";
import { createAdminClient } from "@/lib/supabase/admin";

export type StudentAccess = {
  userId: string;
  examType: ProfileExamType;
  role: string | null;
  isVip: boolean;
  isAdmin: boolean;
  accountType: StudentAccountType;
  accessUntil: string | null;
  productAccess: ProductAccessRow[];
};

export const getStudentAccess = cache(async (userId: string, authEmail: string | null = null): Promise<StudentAccess> => {
  const supabase = createAdminClient();
  const [profileResult, accessResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, email, exam_type, is_my_student")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("ai_user_product_limits")
      .select("product_scope, is_unlimited, unlimited_until")
      .eq("user_id", userId),
  ]);

  if (profileResult.error) throw profileResult.error;
  if (accessResult.error) throw accessResult.error;

  const profile = profileResult.data;
  const productAccess = (accessResult.data ?? []) as ProductAccessRow[];
  const role = profile?.role ?? null;
  const isAdmin = canAccessAdmin(role, profile?.email ?? authEmail);
  const isVip = Boolean(profile?.is_my_student);
  const accountType = resolveAccountType({ isAdmin, isVip, productAccess });

  return {
    userId,
    examType: normalizeProfileExamType(profile?.exam_type) ?? "ielts",
    role,
    isVip,
    isAdmin,
    accountType,
    accessUntil: getLatestAccessExpiry(productAccess),
    productAccess,
  };
});
