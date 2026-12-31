"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { ThemeToggle } from "@/components/layout-v2/topbar/theme-toggle";
import { BrandLockup } from "@/components/site/brand-lockup";
import { NavbarScrollShell } from "@/components/site/navbar-scroll-shell";

const links = [
  { href: "/", label: "首页" },
  { href: "/courses/ielts", label: "IELTS 课程" },
  { href: "/courses/pte", label: "PTE 课程" },
  { href: "/posts", label: "备考文章" },
  { href: "/membership", label: "成为会员" },
  { href: "/contact", label: "联系老师" },
];

export function LitePublicNavbar({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <NavbarScrollShell keepVisible={open}>
      <div className="mx-auto w-full max-w-[90rem] border border-[var(--border)] bg-[color:var(--card)]/95 shadow-[var(--shadow-md)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="小马哥教育首页" className="min-w-0 flex-1 sm:flex-none" onClick={() => setOpen(false)}>
            <BrandLockup size="sm" label="小马哥教育" variant="navbar" className="max-w-full" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="公开导航">
            {links.map((item) => (
              <Link key={item.href} href={item.href} className="px-3 py-2 text-sm font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--primary)]">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <ThemeToggle />
            <Link href={isLoggedIn ? "/dashboard-v2" : "/login"} className="border border-[var(--primary)] bg-[var(--primary)] px-4 py-2 text-sm font-bold text-[var(--lofty-on-primary,white)] transition-opacity hover:opacity-90">
              {isLoggedIn ? "进入学习中心" : "登录 / 注册"}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1 lg:hidden">
            <ThemeToggle />
            <button type="button" aria-label={open ? "关闭导航" : "打开导航"} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex h-10 w-10 items-center justify-center text-[var(--text)]">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="max-h-[calc(100dvh-4.75rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain border-t border-[var(--border)] px-4 py-4 lg:hidden">
            <nav className="grid gap-1" aria-label="移动端公开导航">
              {links.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="border-b border-[var(--border)] px-2 py-3 text-sm font-semibold text-[var(--text)] last:border-b-0">
                  {item.label}
                </Link>
              ))}
              <Link href={isLoggedIn ? "/dashboard-v2" : "/login"} onClick={() => setOpen(false)} className="mt-3 bg-[var(--primary)] px-4 py-3 text-center text-sm font-bold text-[var(--lofty-on-primary,white)]">
                {isLoggedIn ? "进入学习中心" : "登录 / 注册"}
              </Link>
            </nav>
          </div>
        ) : null}
      </div>
    </NavbarScrollShell>
  );
}
