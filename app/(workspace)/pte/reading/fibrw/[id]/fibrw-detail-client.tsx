"use client";

import dynamic from "next/dynamic";

import Link from "next/link";

import {
  useMemo,
  useState,
} from "react";
import { usePteQuestionNavigation } from "@/lib/question-order-client";
import { removeDuplicatedAnswerPrefix } from "@/lib/pte/inline-blank-text";

import {
  ChevronLeft,
  RotateCcw,
  ChevronDown,
} from "lucide-react";


import DictionaryText from "@/components/dictionary/dictionary-text";

import Tag from "@/components/ui/tag";

import { Button } from "@/components/ui-v2/button";
import { PteNextQuestionButton } from "@/components/pte/pte-next-question-button";

type Blank = {
  answer: string;
  options: string[];
  blank_index: number;
};

type Question = {
  id: string;

  question_title: string;

  question_body_text: string;

  blanks_json: Blank[];

  is_prediction: boolean;

  is_practiced: boolean;

  attempt_count: number;

  latest_score: number | null;

  best_score: number | null;

  is_wrong_question: boolean;
};

type Attempt = {
  id: string;

  score: number | null;

  submitted_at: string;
};

type Props = {
  question: Question;

  attempts: Attempt[];
};

function InlineBlank({
  blank,
  value,
  submitted,
  onChange,
}: {
  blank: Blank;
  value?: string;
  submitted: boolean;
  onChange: (value: string) => void;
}) {

  const isCorrect =
    submitted &&
    value === blank.answer;

  const isWrong =
    submitted &&
    value &&
    value !== blank.answer;

  return (
    <span className="mx-1 inline-flex items-center gap-2 align-middle">

      <div className="relative inline-block">

        <select
          value={value ?? ""}
          disabled={submitted}
          onChange={(e) =>
            onChange(
              e.target.value,
            )
          }
          className={`h-[42px] w-[clamp(8rem,50vw,18rem)] max-w-full appearance-none rounded-sm border bg-[var(--card)] px-3 pr-9 text-[15px] font-medium shadow-sm outline-none transition-all ${
            isCorrect
              ? "border-[color:var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]"
              : isWrong
                ? "border-[color:var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]"
                : "border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]"
          }`}
        >

          <option value="">
            Select
          </option>

          {blank.options.map(
            (option) => (
              <option
                key={option}
                value={option}
              >
                {option}
              </option>
            ),
          )}

        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-faint)]" />

      </div>

      {submitted ? (
        <span className="text-[14px] font-medium text-[var(--success)]">
          Correct:
          {" "}
          {
            blank.answer
          }
        </span>
      ) : null}

    </span>
  );
}

function FibrwDetailClient({
  question,
  attempts,
}: Props) {

  const [answers, setAnswers] =
    useState<
      Record<number, string>
    >({});

  const [submitted, setSubmitted] =
    useState(false);

  const [score, setScore] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  const [startedAt] =
    useState(() => Date.now());

  const { prevQuestionId, nextQuestionId, questionNumber } = usePteQuestionNavigation("fibrw", question.id);

  const parts =
    useMemo(() => {

      return question.question_body_text.split(
        /(\[\[blank_\d+\]\])/g,
      );

    }, [
      question.question_body_text,
    ]);

  async function handleSubmit() {

    setLoading(true);

    try {

      const formattedAnswers =
        question.blanks_json.map(
          (blank) => ({
            blankId: `blank-${blank.blank_index}`,
            answer:
              answers[
                blank.blank_index
              ] || "",
          }),
        );

      const res =
        await fetch(
          "/api/pte/fibrw/submit",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              {
                questionId:
                  question.id,

                answers:
                  formattedAnswers,

                startedAt,
              },
            ),
          },
        );

      const data =
        await res.json();

      if (!res.ok) {

        throw new Error(
          data.message ||
            "提交失败",
        );

      }

      setScore(
        data.score || 0,
      );

      setSubmitted(true);

    } catch (error) {

      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "提交失败",
      );

    } finally {

      setLoading(false);

    }

  }

  function handleReset() {

    setAnswers({});

    setSubmitted(false);

    setScore(0);

  }

  const accuracy =
    Math.round(
      (score /
        question.blanks_json
          .length) *
        100,
    ) || 0;

  return (
    <section className="mt-8 space-y-8">

      {/* Navigation */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex flex-wrap items-center gap-2">

          <Tag tone="theme">
            FIB-RW
            {
              questionNumber
            }
          </Tag>

          <Tag tone="yellow">
            {
              question
                .blanks_json.length
            }{" "}
            Blanks
          </Tag>

          {submitted ? (
            <Tag tone="green">
              Accuracy{" "}
              {accuracy}%
            </Tag>
          ) : null}

        </div>

        <div className="flex items-center gap-2">

          {prevQuestionId ? (
            <Link
              href={`/pte/reading/fibrw/${prevQuestionId}`}
            >
              <Button
                variant="secondary"
                className="gap-1.5"
              >
                <ChevronLeft size={16} />
                Previous
              </Button>
            </Link>
          ) : null}

          {nextQuestionId ? (
            <PteNextQuestionButton key={question.id} href={`/pte/reading/fibrw/${nextQuestionId}`} />
          ) : null}

        </div>

      </div>

      {/* Passage */}

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm:p-6 lg:p-8">

        <div className="mx-auto w-full max-w-5xl">

          <div className="break-words text-[16px] leading-[2.5] tracking-[0.01em] text-[var(--text)] sm:text-[18px] sm:leading-[2.9]">

            {parts.map(
              (
                part,
                index,
              ) => {

                const match =
                  part.match(
                    /\[\[blank_(\d+)\]\]/,
                  );

                if (match) {

                  const blankIndex =
                    Number(
                      match[1],
                    );

                  const blank =
                    question.blanks_json.find(
                      (b) =>
                        b.blank_index ===
                        blankIndex,
                    );

                  if (!blank) {
                    return null;
                  }

                  return (
                    <InlineBlank
                      key={index}
                      blank={
                        blank
                      }
                      value={
                        answers[
                          blankIndex
                        ]
                      }
                      submitted={
                        submitted
                      }
                      onChange={(
                        value,
                      ) => {

                        setAnswers(
                          (
                            prev,
                          ) => ({
                            ...prev,
                            [blankIndex]:
                              value,
                          }),
                        );

                      }}
                    />
                  );

                }

                const previousMatch = parts[index - 1]?.match(
                  /\[\[blank_(\d+)\]\]/,
                );
                const previousBlank = previousMatch
                  ? question.blanks_json.find(
                      (candidate) => candidate.blank_index === Number(previousMatch[1]),
                    )
                  : undefined;
                const cleanedPart = removeDuplicatedAnswerPrefix(part, previousBlank?.answer);

                return (
                  <span key={index}>
                    <DictionaryText text={cleanedPart} />
                  </span>
                );

              },
            )}

          </div>

        </div>

      </section>

      {/* Result */}

      {submitted ? (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-6 shadow-sm">

          <div className="mb-5 flex flex-wrap items-center gap-3">

            <span
              className={`rounded px-4 py-1.5 text-sm font-semibold ${
                accuracy === 100
                  ? "bg-[var(--success-soft)] text-[var(--success)]"
                  : "bg-[var(--warning-soft)] text-[var(--warning)]"
              }`}
            >
              {accuracy === 100
                ? "Correct"
                : "Completed"}
            </span>

            <span className="rounded bg-[var(--card)] px-4 py-1.5 text-sm font-medium text-[var(--text-soft)] shadow-sm">
              Score:
              {" "}
              {score}
              {" / "}
              {
                question
                  .blanks_json
                  .length
              }
            </span>

            <span className="rounded bg-[var(--card)] px-4 py-1.5 text-sm font-medium text-[var(--text-soft)] shadow-sm">
              Accuracy:
              {" "}
              {accuracy}%
            </span>

          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[var(--border)]">

            <div
              className={`h-full rounded-full transition-all duration-500 ${
                accuracy === 100
                  ? "bg-[var(--success-soft)]0"
                  : accuracy >= 60
                    ? "bg-[var(--warning-soft)]0"
                    : "bg-[var(--danger-soft)]0"
              }`}
              style={{
                width: `${accuracy}%`,
              }}
            />

          </div>

        </section>
      ) : null}

      {/* Actions */}

      <div className="flex flex-wrap items-center justify-center gap-3">

        <Button
          variant="primary"
          onClick={
            handleSubmit
          }
          disabled={loading}
        >
          {loading
            ? "Submitting..."
            : "Check Answer"}
        </Button>

        <Button
          variant="secondary"
          onClick={
            handleReset
          }
          className="gap-2"
        >
          <RotateCcw size={16} />
          Reset
        </Button>

      </div>

      {/* Attempts */}

      {attempts.length > 0 ? (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">

          <div className="mb-5 flex items-center justify-between">

            <h3 className="text-base font-semibold text-[var(--text)]">
              Recent Attempts
            </h3>

            <Tag tone="neutral">
              {
                attempts.length
              }
            </Tag>

          </div>

          <div className="space-y-3">

            {attempts
              .slice(0, 5)
              .map(
                (attempt) => (
                  <div
                    key={
                      attempt.id
                    }
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] p-4"
                  >

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <div className="text-sm text-[var(--text-soft)]">
                        {new Date(
                          attempt.submitted_at,
                        ).toLocaleString()}
                      </div>

                      <Tag tone="theme">
                        Score{" "}
                        {attempt.score ??
                          0}
                      </Tag>

                    </div>

                  </div>
                ),
              )}

          </div>

        </section>
      ) : null}

    </section>
  );
}

export default dynamic(
  async () =>
    Promise.resolve(
      FibrwDetailClient,
    ),
  {
    ssr: false,
  },
);
