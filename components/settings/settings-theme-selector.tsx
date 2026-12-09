"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Preference = "light" | "dark" | "system";

const options = [
  { value: "light" as const, label: "浅色", icon: Sun },
  { value: "dark" as const, label: "深色", icon: Moon },
  { value: "system" as const, label: "跟随系统", icon: Laptop },
];

function apply(preference: Preference) {
  const theme = preference === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : preference;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.documentElement.style.setProperty("--hero-image", theme === "dark" ? "url('/hero_dark.webp')" : "url('/hero4.webp')");
  window.localStorage.setItem("lofty-theme", preference);
  window.dispatchEvent(new Event("lofty-theme-change"));
}

export function SettingsThemeSelector() {
  const [preference, setPreference] = useState<Preference>("system");

  useEffect(() => {
    const stored = window.localStorage.getItem("lofty-theme");
    setPreference(stored === "light" || stored === "dark" ? stored : "system");
  }, []);

  return <section className="mt-5 border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]"><h2 className="text-lg font-bold">外观</h2><p className="mt-1 text-sm text-[var(--text-soft)]">选择浅色、深色或跟随设备系统。</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{options.map((option) => { const Icon = option.icon; const active = preference === option.value; return <button key={option.value} type="button" onClick={() => { setPreference(option.value); apply(option.value); }} className={`flex items-center gap-3 border p-4 text-left transition-colors ${active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]"}`}><Icon size={20} /><span className="font-semibold">{option.label}</span></button>; })}</div></section>;
}
