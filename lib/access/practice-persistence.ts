import "server-only";

import { getStudentAccess } from "@/lib/access/student-access";

export async function shouldPersistPractice(userId: string, email: string | null = null) {
  const access = await getStudentAccess(userId, email);
  return access.accountType !== "ordinary";
}
