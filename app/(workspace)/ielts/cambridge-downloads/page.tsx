import { CambridgeIeltsDownloadCenter } from "@/components/ielts-downloads/cambridge-ielts-download-center";
import { getCambridgeIeltsDownloadBooks } from "@/lib/ielts/cambridge-downloads";
import { requireUser } from "@/lib/auth/require-user";
import { getStudentAccess } from "@/lib/access/student-access";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CambridgeIeltsDownloadsPage() {
  const { supabase, user } = await requireUser("/ielts/cambridge-downloads");
  const access = await getStudentAccess(user.id, user.email ?? null);

  if (access.accountType === "ordinary") {
    return <main className="mx-auto w-full max-w-5xl p-4 sm:p-6"><section className="border border-[var(--border)] bg-[var(--card)] p-7 shadow-[var(--shadow-sm)] sm:p-10"><div className="flex h-12 w-12 items-center justify-center bg-[var(--primary-soft)] text-[var(--primary)]"><LockKeyhole size={23} /></div><h1 className="mt-5 text-2xl font-bold text-[var(--text)]">剑桥雅思资料下载</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-soft)]">下载功能面向付费学员与 VIP 学员开放。开通会员后，点击资料时才会读取对应下载信息。</p><Link href="/membership" className="mt-6 inline-flex bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white">查看会员方案</Link></section></main>;
  }
  const books = await getCambridgeIeltsDownloadBooks(supabase);

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-6 text-[var(--text)] sm:px-6 sm:py-8 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <CambridgeIeltsDownloadCenter books={books} />
      </section>
    </main>
  );
}
