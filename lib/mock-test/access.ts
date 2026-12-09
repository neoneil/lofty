import "server-only";

import { getStudentAccess } from "@/lib/access/student-access";

export const MOCK_TEST_LIMIT_MESSAGE = "模考为付费学员与 VIP 学员功能。开通会员后可使用完整模考。";

export type MockTestAccess = {
  canStartNewAttempt: boolean;
  isUnlimited: boolean;
  usedFreeAttempt: boolean;
  attemptCount: number;
  message: string | null;
};

export class MockTestQuotaError extends Error {
  code = "MOCK_TEST_LIMIT_REACHED";
  status = 403;

  constructor(message = MOCK_TEST_LIMIT_MESSAGE) {
    super(message);
    this.name = "MockTestQuotaError";
  }
}

export function isMockTestQuotaError(error: unknown): error is MockTestQuotaError {
  return error instanceof MockTestQuotaError || (typeof error === "object" && error !== null && (error as { code?: unknown }).code === "MOCK_TEST_LIMIT_REACHED");
}

export async function getMockTestAccess(userId: string): Promise<MockTestAccess> {
  const studentAccess = await getStudentAccess(userId);
  const isUnlimited = studentAccess.accountType !== "ordinary";
  const attemptCount = 0;
  const usedFreeAttempt = false;
  const canStartNewAttempt = isUnlimited;

  return {
    canStartNewAttempt,
    isUnlimited,
    usedFreeAttempt,
    attemptCount,
    message: canStartNewAttempt ? null : MOCK_TEST_LIMIT_MESSAGE,
  };
}

export async function assertCanStartMockAttempt(userId: string) {
  const access = await getMockTestAccess(userId);
  if (!access.canStartNewAttempt) {
    throw new MockTestQuotaError(access.message ?? MOCK_TEST_LIMIT_MESSAGE);
  }
  return access;
}
