import Link from "next/link";
import { ArrowRight, BookType, GraduationCap, Languages, Mic2 } from "lucide-react";

import { Badge } from "@/components/ui-v2/badge";
import { Card, CardContent } from "@/components/ui-v2/card";

const foundationItems = [
  { href: "/grammar", label: "语法基础", description: "系统梳理考试需要的核心语法", icon: BookType },
  { href: "/pronunciation", label: "英语发音", description: "音标、发音与口语基础训练", icon: Mic2 },
  { href: "/vocabulary", label: "词汇学习", description: "积累考试与学术英语高频词汇", icon: Languages },
];

export function EnrollmentPanel() {
  return (
    <Card className="overflow-hidden border-[var(--border-strong)]">
      <CardContent className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[var(--primary-soft)] text-[var(--primary)]"><GraduationCap size={22} /></div>
          <div><Badge variant="outline">正式课程</Badge><h2 className="mt-3 text-xl font-semibold text-[var(--text)]">需要老师带学与个性化课程安排？</h2><p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">了解 VIP 一对一、3–5 人小班与周末刷题强化课程，联系老师预约免费试听。</p></div>
        </div>
        <div className="flex gap-2"><Link href="/courses" className="inline-flex h-11 items-center justify-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-white">查看课程<ArrowRight size={15} /></Link><Link href="/contact" className="inline-flex h-11 items-center justify-center border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-semibold text-[var(--text)]">联系老师</Link></div>
      </CardContent>
    </Card>
  );
}

export function CourseNavigation() {
  return (
    <section>
      <div className="mb-3"><h2 className="text-lg font-semibold text-[var(--text)]">基础学习</h2><p className="mt-1 text-sm text-[var(--text-soft)]">登录后可免费使用的基础内容</p></div>
      <div className="grid gap-3 sm:grid-cols-3">
        {foundationItems.map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} className="group flex items-start gap-3 border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:bg-[var(--bg-soft)]"><div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--primary-soft)] text-[var(--primary)]"><Icon size={19} /></div><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-[var(--text)]">{item.label}</h3><ArrowRight size={15} className="text-[var(--text-faint)] group-hover:text-[var(--primary)]" /></div><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{item.description}</p></div></Link>;
        })}
      </div>
    </section>
  );
}
