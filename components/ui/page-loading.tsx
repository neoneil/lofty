"use client";

import Lottie from "lottie-react";

import animationData from "@/public/lottie/loading.json";

export default function PageLoading() {
  return (
    <div className="fixed inset-0 z-[9999] flex cursor-wait items-center justify-center bg-[var(--bg)]/92 backdrop-blur-sm" role="status" aria-label="页面加载中">
      <div className="h-40 w-40 sm:h-52 sm:w-52">
        <Lottie animationData={animationData} loop autoplay />
      </div>
      <span className="sr-only">页面加载中</span>
    </div>
  );
}
