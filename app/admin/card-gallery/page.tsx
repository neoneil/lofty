import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { isCardGalleryOwner } from "@/lib/auth/admin-access";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createPrivateR2PresignedUrl } from "@/lib/storage/r2-private";
import assets from "./assets.json";

export const metadata: Metadata = {
  title: "网站卡片图库",
  robots: { index: false, follow: false },
};

type GalleryAsset = {
  id: string;
  label: string;
  category: string;
  style: string;
  key: string;
  width: number;
  height: number;
};

const galleryAssets: GalleryAsset[] = assets;
const categories = ["IELTS", "PTE", "语法", "词汇", "英语学习"];
const styles = [
  { id: "warm-study", label: "暖米色手绘" },
  { id: "editorial-photo", label: "城市纪实摄影" },
  { id: "flat-poster", label: "几何编辑插画" },
  { id: "travel-watercolor", label: "旅行水彩手账" },
  { id: "paper-collage", label: "纸艺拼贴" },
];

export default async function CardGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; style?: string }>;
}) {
  const { user } = await requireAdmin("/admin/card-gallery");
  if (!isCardGalleryOwner(user.email)) notFound();

  const { category, style } = await searchParams;
  const activeCategory = categories.find((item) => item === category);
  const activeStyle = styles.find((item) => item.id === style);
  const visibleAssets = galleryAssets.filter((asset) =>
    (!activeCategory || asset.category === activeCategory) &&
    (!activeStyle || asset.style === activeStyle.id)
  );
  const filterGroups = [
    {
      label: "画风",
      items: [{ id: undefined, label: "全部画风" }, ...styles],
      selected: activeStyle?.id,
      url: (id?: string) => ({ category: activeCategory, style: id }),
    },
    {
      label: "主题",
      items: [{ id: undefined, label: "全部主题" }, ...categories.map((item) => ({ id: item, label: item }))],
      selected: activeCategory,
      url: (id?: string) => ({ category: id, style: activeStyle?.id }),
    },
  ];
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-[var(--text-soft)] hover:text-[var(--primary)]">
        <ArrowLeft size={16} aria-hidden="true" /> 返回后台
      </Link>
      <header className="mb-6 mt-5 border-b border-[var(--border)] pb-5">
        <h1 className="text-3xl font-semibold tracking-tight">网站卡片图库</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">共 {galleryAssets.length} 张候选插画。点击任意图片查看大图。</p>
      </header>
      <div className="mb-6 space-y-3">
        {filterGroups.map((group) => (
          <nav key={group.label} aria-label={group.label} className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-[var(--text-soft)]">{group.label}</span>
            {group.items.map((item) => {
              const active = item.id === group.selected;
              return (
                <Link
                  key={item.label}
                  href={{ pathname: "/admin/card-gallery", query: group.url(item.id) }}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-medium ${active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--card)] text-[var(--text-soft)] hover:text-[var(--primary)]"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ))}
        <p className="text-sm text-[var(--text-soft)]">显示 {visibleAssets.length} 张</p>
      </div>
      {visibleAssets.length === 0 ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--border)] p-5 text-sm text-[var(--text-soft)]">此分类暂时没有图片。</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAssets.map((asset) => {
            const url = createPrivateR2PresignedUrl({ method: "GET", key: asset.key, expiresInSeconds: 600 });
            return (
              <li key={asset.id} className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)]">
                <a href={url} target="_blank" rel="noreferrer" className="group block">
                  <div className="aspect-video overflow-hidden bg-[var(--bg-soft)]">
                    {/* Signed private images load directly so they stay out of the shared image cache. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={asset.label} width={asset.width} height={asset.height} loading="lazy" decoding="async" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.02]" />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm font-semibold">{asset.label}</p>
                      <p className="mt-1 text-xs text-[var(--text-soft)]">{styles.find((item) => item.id === asset.style)?.label}</p>
                    </div>
                    <ArrowUpRight size={16} className="shrink-0 text-[var(--text-soft)]" aria-hidden="true" />
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
