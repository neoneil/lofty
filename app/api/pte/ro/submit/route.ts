import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { recordQuestionOutcome } from "@/lib/pte/record-question-outcome";
import { shouldPersistPractice } from "@/lib/access/practice-persistence";

const EXAM_TYPE = "PTE";
const MODULE_TYPE = "RO";
const QUESTION_SOURCE = "ro";

type UserAnswer = {
  sentenceId: string;
  text: string;
  order: number;
};

function toSafeStartedAt(value: unknown) {
  const startedAt = Number(value ?? Date.now());
  return Number.isFinite(startedAt) ? startedAt : Date.now();
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ ok: false, message: "未登录" }, { status: 401 });

    const body = await req.json();
    const questionId = String(body.questionId ?? "").trim();
    const startedAt = toSafeStartedAt(body.startedAt);
    const userAnswer: UserAnswer[] = Array.isArray(body.userAnswer) ? body.userAnswer : [];

    if (!questionId || userAnswer.length === 0) return NextResponse.json({ ok: false, message: "答案不能为空" }, { status: 400 });

    const { data: question, error: questionError } = await supabase
      .schema("pte")
      .from("ro")
      .select("id, question_body_text")
      .eq("id", questionId)
      .single();

    if (questionError || !question) return NextResponse.json({ ok: false, message: "题目不存在" }, { status: 404 });

    const correctSentences = Array.isArray(question.question_body_text) ? question.question_body_text : [];
    const totalSentences = correctSentences.length;
    let correctCount = 0;

    userAnswer.forEach((item, index) => {
      if (item.sentenceId === `${index}`) correctCount += 1;
    });

    const isCorrect = totalSentences > 0 && correctCount === totalSentences;
    const accuracy = totalSentences > 0 ? Math.round((correctCount / totalSentences) * 100) : 0;
    const nowIso = new Date().toISOString();
    const startedAtIso = new Date(startedAt).toISOString();
    const durationSeconds = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));

    if (!await shouldPersistPractice(user.id, user.email ?? null)) {
      return NextResponse.json({ ok: true, attemptId: null, localOnly: true, isCorrect, score: correctCount, totalSentences, accuracy, durationSeconds });
    }

    const { data: attempt, error: attemptError } = await supabase
      .from("student_attempts")
      .insert({
        user_id: user.id,
        exam_type: EXAM_TYPE,
        module_type: MODULE_TYPE,
        question_source: QUESTION_SOURCE,
        question_id: questionId,
        started_at: startedAtIso,
        submitted_at: nowIso,
        duration_seconds: durationSeconds,
        user_answer: JSON.stringify(userAnswer),
        correct_answer: JSON.stringify(correctSentences),
        is_correct: isCorrect,
        accuracy,
        score: correctCount,
        status: "completed",
        ai_feedback: {
          mode: "auto_scored",
          correctCount,
          totalSentences,
          accuracy,
        },
      })
      .select("id")
      .single();

    if (attemptError || !attempt) {
      console.error("RO student_attempts insert error:", attemptError);
      return NextResponse.json({ ok: false, message: "保存练习记录失败" }, { status: 500 });
    }

    await recordQuestionOutcome({ supabase, userId: user.id, examType: EXAM_TYPE, moduleType: MODULE_TYPE, questionSource: QUESTION_SOURCE, questionId, durationSeconds, isCorrect, score: correctCount });

    return NextResponse.json({ ok: true, attemptId: attempt.id, isCorrect, score: correctCount, totalSentences, accuracy, durationSeconds });
  } catch (error) {
    console.error("RO submit API crash:", error);
    return NextResponse.json({ ok: false, message: "服务器错误" }, { status: 500 });
  }
}
