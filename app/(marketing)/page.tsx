import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, BrainCircuit, ChevronDown, GraduationCap, ShieldCheck } from "lucide-react";

import { BRAND_EDUCATION_CN } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.loftypte.com.au"),
  title: `${BRAND_EDUCATION_CN} | IELTS PTE 课程与 AI 练习`,
  description: `${BRAND_EDUCATION_CN}提供 IELTS、PTE 课程、题库与 AI 练习服务。`,
  alternates: { canonical: "/" },
  openGraph: { url: "/", images: ["/hero4.webp"] },
};

const services = [
  { title: "IELTS 课程", description: "听、说、读、写系统训练，结合真题与评分标准建立稳定得分能力。", href: "/courses/ielts", image: "/images/card-ielts.png", icon: BookOpen },
  { title: "PTE 课程", description: "围绕机考题型、口语评分与高频练习，形成清晰可执行的备考路径。", href: "/courses/pte", image: "/images/card-pte.png", icon: GraduationCap },
  { title: "AI 学习会员", description: "获得完整题库练习、AI 反馈与正式课程内容，有效期内不限次数使用。", href: "/membership", image: "/pte-nav/study-coach-hero.png", icon: BrainCircuit },
];

const faqs = [
  { question: "课程开始前可以先了解自己的情况吗？", answer: "可以。课程咨询包含一次免费的学习诊断，用于了解当前基础、目标分数、预计考试时间和主要短板，再决定是否适合上课。" },
  { question: "AI 会员会自动续费吗？", answer: "不会。AI 会员是 30、90 或 180 天的一次性时间包，到期后不会自动扣款，需要时可以再次购买。" },
  { question: "IELTS 和 PTE 应该选择哪一个？", answer: "需要结合学校、签证或职业注册要求决定。联系老师时可以说明目标与时间，老师会帮助梳理两种考试的差异，但最终应以相关机构的最新要求为准。" },
  { question: "会员包含哪些内容？", answer: "在账户对应的考试方向内，付费会员可使用完整题库、现有 AI 反馈、模考、正式课程内容和适用的学习资料。" },
  { question: "可以使用支付宝付款吗？", answer: "可以。Stripe 支付页面会根据可用支付方式显示银行卡或支付宝，人民币金额按支付时的实时汇率换算。" },
  { question: "课程是线上还是墨尔本线下？", answer: "课程安排会根据学生所在地、课程类型和双方时间确认。提交学习情况后，老师会说明适合的上课方式与可选时间。" },
];

export default function HomePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--text)]">
      <section
        aria-label="小马哥教育 IELTS 与 PTE 课程"
        className="relative flex min-h-[78svh] items-end overflow-hidden bg-cover bg-center pt-24"
        style={{ backgroundImage: "var(--hero-image, url('/hero4.webp'))" }}
      >
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-28 sm:px-8 sm:pb-20 lg:px-12">
          <div className="max-w-3xl text-white">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-white/75">Lofty Education · Melbourne</p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">小马哥教育</h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/88 sm:text-lg">IELTS 与 PTE 课程、真题练习和 AI 学习反馈集中在一个清晰的学习中心。少走弯路，把时间用在真正影响分数的地方。</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact#contact-form" className="inline-flex items-center gap-2 bg-white px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-slate-100">免费预约学习诊断 <ArrowRight size={17} /></Link>
              <Link href="/membership" className="inline-flex items-center gap-2 border border-white/65 bg-black/15 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/10">查看 AI 会员</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto grid max-w-7xl gap-px bg-[var(--border)] sm:grid-cols-3">
          {[["18 年", "IELTS 教学经验"], ["双体系", "IELTS 与 PTE"], ["教学 + AI", "可执行的个性化反馈"]].map(([value, label]) => (
            <div key={label} className="bg-[var(--card)] px-6 py-6 text-center"><div className="text-2xl font-bold text-[var(--primary)]">{value}</div><div className="mt-1 text-sm text-[var(--text-soft)]">{label}</div></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="max-w-2xl"><p className="text-sm font-bold text-[var(--primary)]">学习服务</p><h2 className="mt-2 text-3xl font-bold sm:text-4xl">从课程到练习，入口更直接</h2><p className="mt-4 leading-7 text-[var(--text-soft)]">选择考试方向，查看课程与会员服务。登录后，学习中心会根据账户的考试类型展示对应内容。</p></div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Link key={service.title} href={service.href} className="group overflow-hidden border border-[var(--border)] bg-[var(--card)] transition-transform hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                <div className="relative aspect-[16/9] overflow-hidden bg-[var(--bg-soft)]"><Image src={service.image} alt={service.title} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></div>
                <div className="p-6"><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><Icon size={20} className="text-[var(--primary)]" /><h3 className="text-xl font-bold">{service.title}</h3></div><ArrowRight size={18} className="text-[var(--text-faint)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--primary)]" /></div><p className="mt-4 text-sm leading-7 text-[var(--text-soft)]">{service.description}</p></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--bg-soft)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-12">
          <div><div className="flex items-center gap-2 text-sm font-bold text-[var(--primary)]"><ShieldCheck size={18} /> 清晰、实用、可执行</div><h2 className="mt-3 text-2xl font-bold sm:text-3xl">先了解学习情况，再决定课程</h2><p className="mt-3 max-w-3xl leading-7 text-[var(--text-soft)]">课程咨询以真实学习目标和当前水平为基础。联系老师后，可进一步了解一对一、小班与周末刷题课程。</p></div>
          <Link href="/contact#contact-form" className="inline-flex items-center justify-center gap-2 bg-[var(--primary)] px-6 py-3 text-sm font-bold text-white">免费预约学习诊断 <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[var(--primary)]">常见问题</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">报课或开通会员前，先看清楚</h2>
            <p className="mt-4 leading-7 text-[var(--text-soft)]">课程、会员和付款相关的常见问题集中放在这里。</p>
          </div>
          <div className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {faqs.map((item) => <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[var(--text)]"><span>{item.question}</span><ChevronDown size={18} className="shrink-0 text-[var(--primary)] transition group-open:rotate-180" /></summary>
              <p className="max-w-3xl pt-3 text-sm leading-7 text-[var(--text-soft)]">{item.answer}</p>
            </details>)}
          </div>
        </div>
      </section>
    </div>
  );
}
