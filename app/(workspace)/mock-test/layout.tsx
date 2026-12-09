import { redirect } from "next/navigation";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export default async function MockTestLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser("/mock-test");
  const access = await getStudentAccess(user.id, user.email ?? null);
  if (access.accountType === "ordinary") redirect("/membership?reason=mock-test");
  return children;
}
