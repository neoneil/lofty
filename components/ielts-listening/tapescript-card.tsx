"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  LockKeyhole,
} from "lucide-react";

import { Badge } from "@/components/ui-v2/badge";

const BOOKS_PER_PAGE = 4;

const TAPESCRIPT_BOOKS = [
  { book: 21, pages: 21 },
  { book: 20, pages: 36 },
  { book: 19, pages: 22 },
  { book: 18, pages: 21 },
  { book: 17, pages: 24 },
  { book: 16, pages: 24 },
  { book: 15, pages: 24 },
  { book: 14, pages: 23 },
  { book: 13, pages: 22 },
  { book: 12, pages: 22 },
  { book: 11, pages: 22 },
  { book: 10, pages: 22 },
  { book: 9, pages: 27 },
] as const;

export function IeltsListeningTapeScriptCard({ canDownload }: { canDownload: boolean }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(TAPESCRIPT_BOOKS.length / BOOKS_PER_PAGE);
  const visibleBooks = TAPESCRIPT_BOOKS.slice(
    page * BOOKS_PER_PAGE,
    (page + 1) * BOOKS_PER_PAGE,
  );

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="ielts-listening-tapescript-title"
        className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]"
      >
        <div className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-soft)] text-[var(--primary)]">
              <FileText size={24} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="ielts-listening-tapescript-title" className="text-xl font-bold tracking-tight text-[var(--text)]">
                  TapeScript 完整合集
                </h2>
                <Badge>Cambridge IELTS 9-21</Badge>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[var(--text-soft)]">
                剑桥雅思 9-21 听力原版脚本合集。按书号独立分章，并保留每本 Test 1-4 的完整脚本结构。
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-[var(--text-faint)]">
                <span className="inline-flex items-center gap-1.5"><BookOpenCheck size={14} className="text-[var(--primary)]" />13 本原版</span>
                <span>52 套 Test</span>
                <span>312 页</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            {canDownload ? <>
              <a href="/api/downloads/ielts?kind=tapescript-complete&mode=inline" target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40">
                <ExternalLink size={16} aria-hidden="true" />
                安全查看
              </a>
              <a href="/api/downloads/ielts?kind=tapescript-complete&mode=download" className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--primary)]/40 hover:bg-[var(--bg-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/30">
                <Download size={16} aria-hidden="true" />
                下载完整合集
              </a>
            </> : (
              <Link href="/membership?reason=downloads" className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--primary-hover)]">
                <LockKeyhole size={16} aria-hidden="true" />
                开通会员下载
              </Link>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="ielts-listening-tapescript-books-title">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-[var(--primary)]">Individual books</p>
            <h3 id="ielts-listening-tapescript-books-title" className="mt-1 text-lg font-bold text-[var(--text)]">
              按剑桥书号查看与下载
            </h3>
            <p className="mt-1 text-sm text-[var(--text-soft)]">每本独立收录 Test 1-4，并附 Test 快速书签。</p>
          </div>
          <p className="text-xs font-semibold text-[var(--text-faint)]">
            第 {page + 1} / {pageCount} 页
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {visibleBooks.map(({ book, pages }) => {
            const pdfPath = `/api/downloads/ielts?kind=tapescript&book=${book}`;
            return (
              <article
                key={book}
                className="flex min-w-0 flex-col gap-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary-soft)] text-sm font-extrabold text-[var(--primary)]">
                    {book}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold text-[var(--text)]">Cambridge IELTS {book}</h4>
                    <p className="mt-1 text-xs text-[var(--text-soft)]">Test 1-4 · {pages} 页</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {canDownload ? <>
                  <a
                    href={`${pdfPath}&mode=inline`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`在线查看 Cambridge IELTS ${book} TapeScript`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--primary)]/40 hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    查看
                  </a>
                  <a
                    href={`${pdfPath}&mode=download`}
                    download
                    aria-label={`下载 Cambridge IELTS ${book} TapeScript`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--primary)] px-3 text-xs font-semibold text-white transition hover:bg-[var(--primary-hover)]"
                  >
                    <Download size={14} aria-hidden="true" />
                    下载
                  </a>
                  </> : <span className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-soft)] px-3 text-xs font-semibold text-[var(--text-faint)]">
                    <LockKeyhole size={14} aria-hidden="true" />
                    会员下载
                  </span>}
                </div>
              </article>
            );
          })}
        </div>

        <nav aria-label="TapeScript 分册分页" className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={page === 0}
            aria-label="上一页"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] text-[var(--text)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setPage(index)}
              aria-label={`第 ${index + 1} 页`}
              aria-current={page === index ? "page" : undefined}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border text-xs font-bold transition ${
                page === index
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--text-soft)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
              }`}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            disabled={page === pageCount - 1}
            aria-label="下一页"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] text-[var(--text)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </nav>
      </section>
    </div>
  );
}
