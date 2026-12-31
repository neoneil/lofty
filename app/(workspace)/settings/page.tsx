import { SettingsThemeSelector } from "@/components/settings/settings-theme-selector";
import { UiSkinPicker } from "@/components/settings/ui-skin-picker";

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-4 text-[var(--text)] sm:p-6">
      <header className="border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
        <p className="text-sm font-semibold text-[var(--primary)]">Settings</p>
        <h1 className="mt-2 text-2xl font-bold">设置</h1>
        <p className="mt-2 text-sm text-[var(--text-soft)]">调整界面显示方式。考试方向由注册信息决定，如需修改请联系老师。</p>
      </header>
      <SettingsThemeSelector />
      <section aria-labelledby="ui-skin-heading" className="mt-5 border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]">
        <h2 id="ui-skin-heading" className="text-lg font-bold">配色方案</h2>
        <p className="mb-5 mt-1 text-sm text-[var(--text-soft)]">配色可搭配浅色、深色或跟随系统。</p>
        <UiSkinPicker />
      </section>
    </main>
  );
}
