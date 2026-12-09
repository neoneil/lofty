import { BookOpen, LibraryBig } from "lucide-react";

import { CourseCard, type CourseCardData } from "@/components/courses/course-card";
import { CourseNavigation, EnrollmentPanel } from "@/components/courses/course-navigation";
import { requireUser } from "@/lib/auth/require-user";
import { getStudentAccess } from "@/lib/access/student-access";

export default async function CoursesPage() {
  const { supabase, user } = await requireUser("/my-courses");
  const access = await getStudentAccess(user.id, user.email ?? null);

  const { data, error } = await supabase
    .from("courses")
    .select("id,title,slug,description,category,level,tags,speaker,thumbnail_url,poster_url,duration_seconds,language,subtitle_en_url,subtitle_zh_url,is_featured,published_at")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false });

  const allCourses = (data ?? []) as CourseCardData[];
  const courses = allCourses.filter((course) => {
    const category = course.category.toLowerCase();
    if (access.isAdmin) return true;
    if (access.examType === "ielts") return category !== "pte" && category !== "loftypte";
    return category !== "ielts";
  });
  const hasFullCourseAccess = access.accountType !== "ordinary";
  const firstTedId = courses.find((course) => course.category.toLowerCase() === "ted")?.id ?? null;
  const groups = [
    { title: "雅思课程", match: (category: string) => category === "ielts" },
    { title: "PTE 课程", match: (category: string) => ["pte", "loftypte"].includes(category) },
    { title: "英语拓展", match: (category: string) => !["ielts", "pte", "loftypte"].includes(category) },
  ].map(({ title, match }) => ({
    title,
    courses: courses.filter((course) => match(course.category.toLowerCase())),
  })).filter((group) => group.courses.length > 0);

  return (
    <main className="min-h-screen bg-[var(--bg)] px-3 py-4 text-[var(--text)] sm:px-4 sm:py-6 lg:px-6">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="lofty-course-heading">
          <h1>我的课程</h1>
          <p>从语法、词汇和发音打基础，再进入考试专项课程。</p>
        </header>
        <CourseNavigation />

        <section className="space-y-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><LibraryBig size={20} /> 视频课程库</h2>
          {error ? <div className="rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger-soft)] p-5 text-sm text-[var(--danger)]">课程加载失败，请稍后重试。</div> : null}
          {!error && courses.length === 0 ? <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--card)] p-10 text-center"><BookOpen size={30} className="mx-auto text-[var(--text-faint)]" /><h3 className="mt-4 font-semibold text-[var(--text)]">暂无已发布视频课程</h3><p className="mt-2 text-sm text-[var(--text-soft)]">课程发布后会自动显示在这里，你仍可使用基础课程。</p></div> : null}

          {groups.map((group) => (
            <section key={group.title} className="space-y-3">
              <h3 className="border-b border-[var(--border)] pb-2 font-semibold">{group.title}</h3>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {group.courses.map((course) => (
                  <CourseCard key={course.id} course={course} locked={!hasFullCourseAccess && course.id !== firstTedId} />
                ))}
              </div>
            </section>
          ))}
        </section>
        <EnrollmentPanel />
      </div>
    </main>
  );
}
