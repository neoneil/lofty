import type { Metadata } from "next";

import { ArrowDown, CheckCircle2, MessageCircle } from "lucide-react";

import ContactForm from "./contact-form";
import { ContactLanguageToggle } from "@/components/site/contact-language-toggle";
import { BRAND_EDUCATION_CN, BRAND_NAME_CN } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact | Lofty Education",
  description:
    `Contact Lofty Education / ${BRAND_EDUCATION_CN} — bilingual English and Chinese test preparation based in Melbourne, Australia.`,
};

const highlights = [
  {
    zh: "18年以上教学经验",
    detail: "长期深耕 PTE 与 IELTS 教学",
  },
  {
    zh: "2008年起教授雅思，2010年开始教授PTE",
    detail: "熟悉不同基础学生的提分路径",
  },
  {
    zh: "老师亲历亲为，跟进学习进度",
    detail: "从目标、练习到复盘持续跟进",
  },
  {
    zh: "内功与招式并重，能力与技巧结合",
    detail: "语言能力、题型技巧和考试策略结合",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="bg-[var(--bg)] px-4 pb-10 pt-24 text-[var(--text)] sm:px-6 lg:px-8 lg:pb-14 lg:pt-28">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
            <p className="text-sm font-semibold text-[var(--primary)]">墨尔本 · IELTS 与 PTE 培训</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{BRAND_EDUCATION_CN}</h1>
            <p className="mt-1 text-lg text-[var(--text-soft)]">Lofty Education</p>
            <ContactLanguageToggle />
          </div>

          <aside aria-labelledby="contact-highlights" className="min-w-0 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
            <h2 id="contact-highlights" className="text-xl font-semibold tracking-tight sm:text-2xl">为什么选择{BRAND_NAME_CN}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">老师直接参与诊断、训练和反馈，跟进你的备考进度。</p>
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {highlights.map((item) => (
                <li key={item.zh} className="flex items-start gap-3 py-3">
                  <CheckCircle2 size={17} className="mt-1 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold leading-6">{item.zh}</h3>
                    <p className="text-sm leading-6 text-[var(--text-soft)]">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href="#contact-wechat" className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--bg-soft)]">
                <MessageCircle size={16} aria-hidden="true" /> 微信咨询
              </a>
              <a href="#contact-form" className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-3 text-sm font-semibold text-[var(--lofty-on-primary,white)] hover:bg-[var(--primary-hover)]">
                预约咨询 <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      </section>

      <ContactForm />
    </>
  );
}
