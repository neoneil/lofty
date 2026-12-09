import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";

const skills = [
  { key: "listening", label: "听力", english: "Listening" },
  { key: "reading", label: "阅读", english: "Reading" },
  { key: "writing", label: "写作", english: "Writing" },
  { key: "speaking", label: "口语", english: "Speaking" },
] as const;

export function ExamQuestionHub({ exam }: { exam: "ielts" | "pte" }) {
  const name = exam.toUpperCase();

  return (
    <div className="lofty-exam-hub">
      <header className="lofty-exam-heading">
        <h1>{name} 题库</h1>
        <p>按单项练习，或用完整模考检验备考进度。</p>
        <Link href={`/mock-test/${exam}`} className="lofty-exam-mock">
          <ClipboardList size={18} /> {name} 模考 <ArrowRight size={16} />
        </Link>
      </header>
      <nav className="lofty-exam-skills" aria-label={`${name} 练习项目`}>
        {skills.map(({ key, label, english }) => (
          <Link key={key} href={`/${exam}/${key}`} className="lofty-exam-skill">
            <div className="lofty-exam-skill-image">
              <Image
                src={exam === "ielts" ? `/ielts-nav/${key}.webp` : `/pte-nav/${key}-hero.png`}
                alt=""
                fill
                sizes="(min-width: 1300px) 22vw, (min-width: 600px) 45vw, 100vw"
              />
            </div>
            <div className="lofty-exam-skill-label">
              <div><h2>{label}</h2><span>{english}</span></div>
              <ArrowRight size={19} aria-hidden="true" />
            </div>
          </Link>
        ))}
      </nav>
      <nav className="lofty-exam-resources" aria-label="备考资料">
        {exam === "ielts" ? (
          <Link href="/ielts/practice">剑桥雅思练习资料 <ArrowRight size={16} /></Link>
        ) : (
          <>
            <Link href="/pte/info">PTE 考试介绍 <ArrowRight size={16} /></Link>
            <Link href="/pte-templates">PTE 答题模板 <ArrowRight size={16} /></Link>
          </>
        )}
      </nav>
    </div>
  );
}
