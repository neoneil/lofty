import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";

import { ExamCourseCatalog } from "@/components/courses/exam-course-catalog";
import { StructuredData } from "@/components/seo/structured-data";
import { parseCourseMarkdown } from "@/lib/course-markdown/parse-course-markdown";
import { createCoursePageSchema } from "@/lib/seo/course-schema";

export const metadata: Metadata = {
  title: "雅思课程大纲 | Lofty Education",
  description: "雅思一对一、3–5 人精品小班与刷题班课程介绍。",
  alternates: { canonical: "/courses/ielts" },
  openGraph: { url: "/courses/ielts", images: ["/images/card-ielts.png"] },
};

const markdownPath = path.join(process.cwd(), "content/admin/ielts-one-on-one-course-outline.md");

export default async function IeltsCoursesPage() {
  const rawContent = await fs.readFile(markdownPath, "utf8");
  const { content } = parseCourseMarkdown(rawContent, "IELTS 一对一课程概要");

  return <><StructuredData data={createCoursePageSchema("ielts")} /><ExamCourseCatalog exam="ielts" privateCourseContent={content} /></>;
}
