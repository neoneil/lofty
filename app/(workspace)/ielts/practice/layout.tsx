import { redirect } from "next/navigation";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export default async function LegacyIeltsPracticeLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser("/ielts/practice");
  const access = await getStudentAccess(user.id, user.email ?? null);
  if (access.accountType === "ordinary") redirect("/ielts");
  return children;
}
