import { redirect } from "next/navigation";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export default async function IeltsLayout({ children }: { children: React.ReactNode }) {
  const context = await requireUser();
  const access = await getStudentAccess(context.user.id, context.user.email ?? null);
  if (!access.isAdmin && access.examType !== "ielts") redirect("/dashboard-v2?access=exam-direction");
  return children;
}
