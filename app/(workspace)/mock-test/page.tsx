import { MockTestCenter } from "@/components/mock-test/mock-test-center";
import { requireUser } from "@/lib/auth/require-user";
import { loadAbilityAssessment } from "@/lib/mock-assessment/load-assessment";
import { getMockTestDashboard } from "@/lib/mock-test/server";
import { normalizeProfileExamType } from "@/lib/profile/exam-type";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { getStudentAccess } from "@/lib/access/student-access";

export const dynamic = "force-dynamic";

export default async function MockTestPage() {
  const { supabase, user } = await requireUser("/mock-test");
  const access = await getStudentAccess(user.id, user.email ?? null);

  if (access.accountType === "ordinary") {
    return <main className="mx-auto w-full max-w-5xl p-4 sm:p-6"><section className="border border-[var(--border)] bg-[var(--card)] p-7 shadow-[var(--shadow-sm)] sm:p-10"><div className="flex h-12 w-12 items-center justify-center bg-[var(--primary-soft)] text-[var(--primary)]"><LockKeyhole size={23} /></div><h1 className="mt-5 text-2xl font-bold text-[var(--text)]">完整模考为会员功能</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-soft)]">开通 AI 学习会员后，可进入与你考试方向对应的完整机考流程、保存答案并查看老师发布的成绩报告。</p><Link href="/membership" className="mt-6 inline-flex bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white">查看会员方案</Link></section></main>;
  }

  const [dashboard, assessment] = await Promise.all([getMockTestDashboard(supabase, user.id), loadAbilityAssessment()]);
  const examType = normalizeProfileExamType(access.examType);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 p-4 text-[var(--text)] sm:p-5 lg:p-6">
      <MockTestCenter key={assessment.assessmentId} dashboard={dashboard} assessment={assessment} examType={examType} />
    </main>
  );
}
