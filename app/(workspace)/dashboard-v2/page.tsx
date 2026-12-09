import Link from "next/link";
import { ArrowRight, BookOpen, Contact, FileText, GraduationCap } from "lucide-react";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

type Props = { searchParams?: Promise<{ access?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  const context = await requireUser();
  const access = await getStudentAccess(context.user.id, context.user.email ?? null);
  const params = searchParams ? await searchParams : null;
  const examLabel = access.examType.toUpperCase();
  const questionHref = access.examType === "pte" ? "/pte" : "/ielts";
  const name = String(context.user.user_metadata?.full_name ?? context.user.user_metadata?.name ?? context.user.email?.split("@")[0] ?? "同学");
  const questionCards = access.isAdmin
    ? [
        { title: "IELTS 题库", description: "进入 IELTS 听、说、读、写与模考。", href: "/ielts", icon: BookOpen, tone: "bg-[var(--primary-soft)] text-[var(--primary)]" },
        { title: "PTE 题库", description: "进入 PTE 口语、写作、阅读、听力与模考。", href: "/pte", icon: BookOpen, tone: "bg-[var(--success-soft)] text-[var(--success)]" },
      ]
    : [
        { title: `${examLabel} 题库`, description: `进入 ${examLabel} 听、说、读、写与模考。`, href: questionHref, icon: BookOpen, tone: "bg-[var(--primary-soft)] text-[var(--primary)]" },
      ];
  const cards = [
    ...questionCards,
    { title: "我的课程", description: "查看正式课程、TED 与基础学习内容。", href: "/my-courses", icon: GraduationCap, tone: "bg-[var(--success-soft)] text-[var(--success)]" },
    { title: "我的作业", description: "VIP 学员可查看老师布置的作业与批改反馈。", href: "/homework", icon: FileText, tone: "bg-[var(--warning-soft)] text-[var(--warning)]" },
    { title: "联系老师", description: "预约咨询、免费试听与制定学习方案。", href: "/contact", icon: Contact, tone: "bg-[var(--danger-soft)] text-[var(--danger)]" },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl p-3 sm:p-5 lg:p-7">
      {params?.access === "exam-direction" ? <div className="mb-4 rounded-[var(--radius-md)] border border-[var(--warning)]/30 bg-[var(--warning-soft)] px-4 py-3 text-sm font-semibold text-[var(--warning)]">当前账户只开放 {examLabel} 学习系统。如需调整考试方向，请联系老师。</div> : null}
      <section className="border-b border-[var(--border)] pb-5">
        <p className="text-xs font-bold uppercase text-[var(--primary)]">Learning Center</p>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--text)] sm:text-3xl">你好，{name}</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{access.isAdmin ? "小马哥账户已开放 IELTS 与 PTE 双题库。选择下面的入口即可开始。" : `你的学习中心已按 ${examLabel} 考试方向整理。选择下面的入口即可开始。`}</p>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return <Link key={card.href} href={card.href} className="group flex min-h-40 flex-col rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-xs)] transition hover:-translate-y-0.5 hover:border-[var(--primary)]/40 hover:shadow-[var(--shadow-md)]"><span className={`flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] ${card.tone}`}><Icon size={20} /></span><h2 className="mt-5 text-lg font-semibold text-[var(--text)]">{card.title}</h2><p className="mt-1 flex-1 text-sm leading-6 text-[var(--text-soft)]">{card.description}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)]">进入 <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></Link>;
        })}
      </section>
    </main>
  );
}
