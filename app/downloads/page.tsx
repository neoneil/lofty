import Link from "next/link";
import { ArrowRight, Download, MessageCircle } from "lucide-react";

import Container from "@/components/site/container";
import { Badge } from "@/components/ui-v2/badge";
import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export default async function DownloadsPage() {
  const { user } = await requireUser("/downloads");
  const access = await getStudentAccess(user.id, user.email ?? null);
  const isIelts = access.examType === "ielts" || access.isAdmin;

  return (
    <main className="min-h-screen bg-[var(--bg)] py-24 text-[var(--text)] sm:py-28">
      <Container>
        <section className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
          <Badge variant="default">Download Center</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">资料下载中心</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">页面只展示与你考试方向相关的资料入口；实际下载时才读取所需文件信息，避免进入页面时加载大量数据。</p>
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {isIelts ? (
            <article className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
              <Download className="text-[var(--primary)]" size={24} />
              <h2 className="mt-4 text-xl font-bold">剑桥雅思资料</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--text-soft)]">查看现有剑桥雅思试题与音频下载。普通学员可查看入口，付费学员和 VIP 学员可以下载。</p>
              <Link href={access.accountType === "ordinary" ? "/membership?reason=downloads" : "/ielts/cambridge-downloads"} className="mt-5 inline-flex items-center gap-2 bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white">{access.accountType === "ordinary" ? "开通会员" : "进入下载"}<ArrowRight size={16} /></Link>
            </article>
          ) : null}

          {access.examType === "pte" || access.isAdmin ? (
            <article className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
              <MessageCircle className="text-[var(--primary)]" size={24} />
              <h2 className="mt-4 text-xl font-bold">PTE 学习资料</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--text-soft)]">PTE 资料由老师结合当前学习阶段提供，不在学生端开放批量题库 PDF 生成。</p>
              <Link href="/contact" className="mt-5 inline-flex items-center gap-2 border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)]">联系老师领取<ArrowRight size={16} /></Link>
            </article>
          ) : null}
        </div>
      </Container>
    </main>
  );
}
