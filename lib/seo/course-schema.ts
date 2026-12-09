const SITE_URL = "https://www.loftypte.com.au";

const COURSE_NAMES = {
  ielts: ["雅思 VIP 一对一", "雅思 3–5 人精品小班", "雅思刷题班"],
  pte: ["PTE VIP 一对一", "PTE 3–5 人精品小班", "PTE 刷题班"],
} as const;

export function createCoursePageSchema(exam: "ielts" | "pte") {
  const examLabel = exam === "ielts" ? "IELTS" : "PTE";
  const pageUrl = `${SITE_URL}/courses/${exam}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "课程中心", item: `${SITE_URL}/courses` },
          { "@type": "ListItem", position: 3, name: `${examLabel} 课程`, item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        name: `${examLabel} 课程方案`,
        itemListElement: COURSE_NAMES[exam].map((name, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Course",
            name,
            description: `${name}，由小马哥教育根据学生当前水平、目标分数和考试时间安排学习路径。`,
            provider: {
              "@type": "EducationalOrganization",
              name: "小马哥教育",
              sameAs: SITE_URL,
            },
            url: pageUrl,
          },
        })),
      },
    ],
  };
}
