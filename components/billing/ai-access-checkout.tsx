"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, CheckCircle2, CreditCard, Landmark, ShieldCheck, Sparkles } from "lucide-react";

import { formatAudAmount, type AiAccessPackageCode } from "@/lib/billing/ai-access-packages";
import { cn } from "@/lib/utils";

type CheckoutPackage = {
  code: AiAccessPackageCode;
  days: number;
  label: string;
  amountAudCents: number;
  recommended?: boolean;
};

type Props = {
  packages: CheckoutPackage[];
  isAuthenticated?: boolean;
  loginHref?: string;
  compact?: boolean;
};

const PACKAGE_FEATURES = ["题库 AI", "完整课程", "模考与下载"];

export function AiAccessCheckout({ packages, isAuthenticated = true, loginHref = "/login-v2?next=/membership" }: Props) {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--card)] p-4 shadow-[var(--shadow-md)] sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--primary)]"><Sparkles size={16} />AI Access</p>
          <h1 className="mt-2 text-2xl font-semibold text-[var(--text)]">开通 AI 学习会员</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">一份会员覆盖当前考试方向的完整题库、AI 评分、模考、课程与资料。一次性购买，到期后不会自动续费。</p>
          <div className="mt-3 rounded-[var(--radius-md)] border border-[var(--primary)]/25 bg-[var(--primary-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--primary)]">支付宝会按照实时汇率显示人民币金额，实际金额以 Stripe 支付页面为准。</div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)]"><CreditCard size={14} />银行卡</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)]"><Landmark size={14} className="text-[#1677ff]" />支付宝</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)]"><ShieldCheck size={14} />Stripe 安全支付</span>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {packages.map((item) => {
          const loading = loadingKey === item.code;
          const monthlyAmount = formatAudAmount(Math.round(item.amountAudCents / Math.max(1, item.days / 30)));
          return (
            <article key={item.code} className={cn("relative flex min-h-64 flex-col rounded-[var(--radius-md)] border bg-[var(--bg-soft)] p-4 shadow-[var(--shadow-xs)] transition hover:-translate-y-0.5 hover:border-[var(--primary)]/45 hover:shadow-[var(--shadow-md)]", item.recommended ? "border-[var(--primary)] ring-1 ring-[var(--primary)]/15" : "border-[var(--border)]")}>
              {item.recommended ? <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-2 py-1 text-[10px] font-bold text-white"><BadgeCheck size={11} />推荐</span> : null}
              <p className="text-sm font-semibold text-[var(--text-soft)]">{item.days} 天</p>
              <div className="mt-3 flex items-end gap-2"><span className="text-3xl font-black text-[var(--text)]">{formatAudAmount(item.amountAudCents)}</span><span className="pb-1 text-xs font-semibold text-[var(--text-faint)]">AUD</span></div>
              <p className="mt-1 text-xs text-[var(--text-soft)]">约 {monthlyAmount} / 30 天</p>
              <div className="mt-4 grid gap-2 border-t border-[var(--border)] pt-4">
                {PACKAGE_FEATURES.map((feature) => <span key={feature} className="flex items-center gap-2 text-xs font-medium text-[var(--text-soft)]"><CheckCircle2 size={14} className="text-[var(--success)]" />{feature}</span>)}
              </div>
              <div className="mt-auto pt-5">
                {isAuthenticated ? (
                  <form action="/api/stripe/checkout" method="post" onSubmit={() => setLoadingKey(item.code)}>
                    <input type="hidden" name="packageCode" value={item.code} />
                    <input type="hidden" name="next" value="/membership" />
                    <button type="submit" disabled={Boolean(loadingKey)} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)] disabled:cursor-wait disabled:opacity-65">{loading ? "正在前往 Stripe..." : "立即开通"}{!loading ? <ArrowRight size={15} /> : null}</button>
                  </form>
                ) : (
                  <Link href={loginHref} onClick={() => setLoadingKey(item.code)} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--primary-hover)]">登录后开通 <ArrowRight size={15} /></Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-soft)] p-4">
        <h2 className="text-sm font-bold text-[var(--text)]">购买说明</h2>
        <div className="mt-2 grid gap-x-6 gap-y-1 text-xs leading-5 text-[var(--text-soft)] md:grid-cols-2">
          <p>会员为 30 / 90 / 180 天一次性时间包，不自动续费。</p><p>付款成功后自动开通当前账户考试方向的完整权限。</p><p>会员有效期内可使用 AI、模考、完整课程和对应下载。</p><p>数字服务即时开通；重复付款或系统错误请联系老师处理。</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-[var(--border)] pt-4 text-sm font-semibold text-[var(--primary)]"><Link href="/contact">Contact</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-of-service">Terms of Service</Link><Link href="/refund-policy">Refund Policy</Link></div>
      </div>
    </section>
  );
}
