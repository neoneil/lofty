import { redirect } from "next/navigation";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export default async function PteLayout({ children }: { children: React.ReactNode }) {
  const context = await requireUser();
  const access = await getStudentAccess(context.user.id, context.user.email ?? null);
  if (!access.isAdmin && access.examType !== "pte") redirect("/dashboard-v2?access=exam-direction");
  return <div className="lofty-pte">{children}</div>;
}
