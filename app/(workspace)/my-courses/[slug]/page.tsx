import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import LearningVideoShell from "@/components/learning-video/LearningVideoShell";
import { getStudentAccess } from "@/lib/access/student-access";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function CourseWatchPage({ params }: PageProps) {
  const { slug } = await params;
  const { supabase, user } = await requireUser(`/my-courses/${slug}`);
  const access = await getStudentAccess(user.id, user.email ?? null);

  const { data: course, error } = await supabase
    .from("courses")
    .select("id,title,video_url,subtitle_en_url,category")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !course) {
    notFound();
  }

  const category = course.category.toLowerCase();
  if (!access.isAdmin && access.examType === "ielts" && (category === "pte" || category === "loftypte")) redirect("/my-courses");
  if (!access.isAdmin && access.examType === "pte" && category === "ielts") redirect("/my-courses");

  if (access.accountType === "ordinary") {
    if (category !== "ted") redirect("/membership?reason=course");
    const { data: firstTed } = await supabase.from("courses").select("id").eq("is_published", true).eq("category", "ted").order("is_featured", { ascending: false }).order("sort_order", { ascending: true }).order("published_at", { ascending: false }).limit(1).maybeSingle();
    if (!firstTed || firstTed.id !== course.id) redirect("/membership?reason=course");
  }

  return <LearningVideoShell videoUrl={course.video_url} subtitleUrl={course.subtitle_en_url ?? ""} title={course.title} />;
}
