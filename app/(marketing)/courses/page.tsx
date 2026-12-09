import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";

export const metadata: Metadata = {
  title: "IELTS 与 PTE 课程中心 | Lofty Education",
  description: "选择 IELTS 或 PTE 课程方向，查看一对一、小班和周末刷题课程。",
  alternates: { canonical: "/courses" },
  openGraph: { url: "/courses", images: ["/hero4.webp"] },
};

const courseGroups = [
  { exam: "IELTS", title: "雅思课程", description: "听、说、读、写系统训练，提供 VIP 一对一、3–5 人精品小班和周末刷题课程。", href: "/courses/ielts", image: "/images/card-ielts.png", icon: BookOpen },
  { exam: "PTE Academic", title: "PTE 课程", description: "围绕机考评分逻辑与高频题型训练，提供 VIP 一对一、3–5 人精品小班和周末刷题课程。", href: "/courses/pte", image: "/images/card-pte.png", icon: GraduationCap },
] as const;

export default function CoursesPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] pb-20 pt-24 text-[var(--text)] sm:pt-28">
      <section className="border-b border-[var(--border)] px-5 pb-10 pt-8 sm:px-8 lg:px-12 lg:pb-14">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">Course Center</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">选择你的考试课程方向</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--text-soft)] sm:text-base">IELTS 与 PTE 分别提供一对一、小班和周末刷题课程。先查看课程内容，再预约免费的学习诊断。</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:px-0 lg:py-14">
        {courseGroups.map((course) => {
          const Icon = course.icon;
          return <Link key={course.exam} href={course.href} className="group overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] transition hover:-translate-y-1 hover:border-[var(--primary)]/35 hover:shadow-[var(--shadow-lg)]">
            <div className="relative aspect-[16/7] overflow-hidden bg-[var(--bg-soft)]"><Image src={course.image} alt={`${course.title}课程`} fill className="object-cover transition duration-500 group-hover:scale-[1.03]" /></div>
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-soft)] text-[var(--primary)]"><Icon size={21} /></span><span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-faint)]">{course.exam}</span></div>
              <h2 className="mt-5 text-2xl font-bold">{course.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{course.description}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)]">查看课程方案 <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
            </div>
          </Link>;
        })}
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--bg-soft)] px-5 py-9 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-xl font-bold">不确定应该选择哪种课程？</h2><p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">先说明当前分数、目标与考试时间，再决定课程类型。</p></div>
          <Link href="/contact#contact-form" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-[var(--primary)] px-5 text-sm font-bold text-white">免费预约学习诊断 <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
