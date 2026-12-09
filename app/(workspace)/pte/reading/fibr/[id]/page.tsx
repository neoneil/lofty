import Link from "next/link";

import {
  ArrowLeft,
} from "lucide-react";

import { requireUser } from "@/lib/auth/require-user";
import { PTE_FIBR_WITH_STATUS_SELECT } from "@/lib/pte/select-fields";

import Tag from "@/components/ui/tag";

import { Button } from "@/components/ui-v2/button";

import FibrDetailClient from "./fibr-detail-client";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function FibrQuestionDetailPage({
  params,
}: PageProps) {
  const { id } =
    await params;

  const { supabase, user } =
    await requireUser(
      `/pte/reading/fibr/${id}`,
    );

  // 当前题目

  const {
    data: question,
    error,
  } = await supabase
    .schema("views")
    .from(
      "v_pte_fibr_with_user_status",
    )
    .select(PTE_FIBR_WITH_STATUS_SELECT)
    .eq("id", id)
    .single();

  if (
    error ||
    !question
  ) {
    return (
      <main className="pb-10 pt-6 sm:pb-12 sm:pt-8 lg:pb-16">
        <section className="round border border-[color:var(--danger)]/30 bg-[var(--danger-soft)] p-5 text-[var(--danger)] shadow-sm">
          FIB-R
          题目加载失败
        </section>
      </main>
    );
  }

  const {
    data: attempts,
  } = await supabase
    .from(
      "student_attempts",
    )
    .select(`
      id,
      score,
      user_answer,
      ai_feedback,
      submitted_at
    `)
    .eq(
      "user_id",
      user.id,
    )
    .eq(
      "question_source",
      "fibr",
    )
    .eq(
      "question_id",
      question.id,
    )
    .order(
      "submitted_at",
      {
        ascending: false,
      },
    );

  const blankCount =
    question.blanks_json
      ?.length ?? 0;

  return (
    <>
      <div className="mt-1">
        {/* Content */}

        <section className="lofty-question-detail space-y-6">
          {/* Question */}

          <section className="rounded border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm:p-7">
            {/* Tags */}

            <div className="mb-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* left */}

              <Link href="/pte/reading/fibr">
                <Button
                  variant="primary"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeft size={16} />

                  <span>
                    返回列表
                  </span>
                </Button>
              </Link>

              {/* right */}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Tag tone="theme">
                  FIB-R
                </Tag>

                <Tag tone="yellow">
                  {blankCount}{" "}
                  Blanks
                </Tag>

                {question.is_prediction ? (
                  <Tag tone="purple">
                    活跃
                  </Tag>
                ) : null}

                {question.is_practiced ? (
                  <Tag tone="green">
                    已练习
                  </Tag>
                ) : (
                  <Tag tone="neutral">
                    未练习
                  </Tag>
                )}

                {question.is_wrong_question ? (
                  <Tag tone="pink">
                    错题
                  </Tag>
                ) : null}
              </div>
            </div>

            {/* Stats */}

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm text-[var(--text-soft)]">
              <span>
                曾经练习：
                {
                  question.attempt_count
                }{" "}
                次
              </span>

              {typeof question.latest_score ===
              "number" ? (
                <span>
                  最近分数：
                  {
                    question.latest_score
                  }
                </span>
              ) : null}

              {typeof question.best_score ===
              "number" ? (
                <span>
                  最佳分数：
                  {
                    question.best_score
                  }
                </span>
              ) : null}
            </div>

            {/* Title */}

            <div className="mt-8">
              <h1 className="break-words text-xl font-semibold leading-8 text-[var(--text)] sm:text-2xl">
                {
                  question.question_title
                }
              </h1>
            </div>

            {/* Detail */}

            <FibrDetailClient
              question={
                question
              }
              attempts={
                attempts ?? []
              }
            />
          </section>
        </section>
      </div>
    </>
  );
}
