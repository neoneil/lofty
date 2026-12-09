import { SettingsThemeSelector } from "@/components/settings/settings-theme-selector";

export default function SettingsPage() {
  return <main className="mx-auto w-full max-w-4xl p-4 text-[var(--text)] sm:p-6"><header className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]"><p className="text-sm font-semibold text-[var(--primary)]">Settings</p><h1 className="mt-2 text-2xl font-bold">设置</h1><p className="mt-2 text-sm text-[var(--text-soft)]">调整界面显示方式。考试方向由注册信息决定，如需修改请联系老师。</p></header><SettingsThemeSelector /></main>;
}
