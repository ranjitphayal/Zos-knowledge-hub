"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink, LoaderCircle, RotateCcw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";
import { courseModules } from "../course-content";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
};

type QuizPayload = {
  questions: QuizQuestion[];
  passing_score: number;
  best_score: number | null;
  percent_complete: number;
};

type QuizFeedback = {
  id: string;
  prompt: string;
  selected_index: number;
  correct_index: number;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
};

type QuizResult = {
  score: number;
  passing_score: number;
  passed: boolean;
  correct_count: number;
  total: number;
  best_score: number;
  percent_complete: number;
  feedback: QuizFeedback[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isQuizPayload(value: unknown): value is QuizPayload {
  return isRecord(value) &&
    Array.isArray(value.questions) &&
    value.questions.every((question) =>
      isRecord(question) &&
      typeof question.id === "string" &&
      typeof question.prompt === "string" &&
      Array.isArray(question.options) &&
      question.options.every((option) => typeof option === "string")
    ) &&
    typeof value.passing_score === "number" &&
    (value.best_score === null || typeof value.best_score === "number") &&
    typeof value.percent_complete === "number";
}

function isQuizResult(value: unknown): value is QuizResult {
  return isRecord(value) &&
    typeof value.score === "number" &&
    typeof value.passing_score === "number" &&
    typeof value.passed === "boolean" &&
    typeof value.correct_count === "number" &&
    typeof value.total === "number" &&
    typeof value.best_score === "number" &&
    typeof value.percent_complete === "number" &&
    Array.isArray(value.feedback) &&
    value.feedback.every((item) =>
      isRecord(item) &&
      typeof item.id === "string" &&
      typeof item.prompt === "string" &&
      typeof item.selected_index === "number" &&
      typeof item.correct_index === "number" &&
      typeof item.correct_answer === "string" &&
      typeof item.is_correct === "boolean" &&
      typeof item.explanation === "string"
    );
}

function responseError(value: unknown, fallback: string): string {
  if (!isRecord(value)) return fallback;
  if (typeof value.error === "string") return value.error;
  if (typeof value.detail === "string") return value.detail;
  return fallback;
}

function LessonContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;
  const lesson = courseModules.find((module) => module.slug === slug);
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadQuiz = useCallback(async () => {
    setLoadingQuiz(true);
    setQuiz(null);
    setAnswers({});
    setResult(null);
    setError("");
    try {
      const response = await fetch(`/api/learning/${encodeURIComponent(slug)}/quiz`, { cache: "no-store" });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(responseError(body, "The quiz could not be loaded."));
      if (!isQuizPayload(body)) throw new Error("The learning service returned an invalid quiz.");
      setQuiz(body);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The quiz could not be loaded.");
    } finally {
      setLoadingQuiz(false);
    }
  }, [slug]);

  useEffect(() => {
    if (lesson) void loadQuiz();
  }, [lesson, loadQuiz]);

  const feedbackById = useMemo(
    () => new Map(result?.feedback.map((item) => [item.id, item]) ?? []),
    [result],
  );
  const answeredCount = quiz?.questions.filter((question) => answers[question.id] !== undefined).length ?? 0;

  if (!lesson) {
    return (
      <main className="lesson-page">
        <Card className="lesson-card">
          <h1 className="text-xl font-bold">Course not found</h1>
          <button className="lesson-secondary" onClick={() => router.push("/learning")}>Back to courses</button>
        </Card>
      </main>
    );
  }

  const submitQuiz = async () => {
    if (!quiz || answeredCount !== quiz.questions.length) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/learning/${encodeURIComponent(slug)}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(responseError(body, "Your quiz could not be scored."));
      if (!isQuizResult(body)) throw new Error("The learning service returned an invalid quiz result.");
      setResult(body);
      setQuiz((current) => current
        ? { ...current, best_score: body.best_score, percent_complete: body.percent_complete }
        : current);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your quiz could not be scored.");
    } finally {
      setSubmitting(false);
    }
  };

  const retakeQuiz = () => {
    setAnswers({});
    setResult(null);
    setError("");
  };

  return (
    <main className="lesson-page">
      <article className="lesson-card">
        <button className="lesson-back" onClick={() => router.push("/learning")}><ArrowLeft size={15} /> All courses</button>
        <div className="mt-7 flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-[0.17em] text-violet-600">
          <BookOpen size={14} /> {lesson.level.toUpperCase()} COURSE <span className="text-slate-400">·</span> {lesson.minutes} MIN
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{lesson.title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{lesson.description}</p>

        <div className="mt-8 space-y-8">
          {lesson.sections.map((section, index) => (
            <section key={section.heading}>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-600">Lesson {index + 1}</div>
              <h2 className="mt-1 text-lg font-bold text-slate-800">{section.heading}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{section.body}</p>
              {section.code && (
                <pre className="mt-3 overflow-x-auto rounded-xl bg-[#111b2d] p-4 text-sm leading-6 text-indigo-100">
                  <code>{section.code}</code>
                </pre>
              )}
            </section>
          ))}
        </div>

        <section className="mt-10 border-t border-slate-100 pt-6" aria-labelledby="course-references-title">
          <h2 id="course-references-title" className="text-base font-bold text-slate-800">Sources for further study</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">These course notes are original summaries. Consult the current publisher documentation for release-specific procedures.</p>
          <ul className="mt-3 space-y-2">
            {lesson.references.map((reference) => (
              <li key={reference.url}>
                <a className="inline-flex items-center gap-1 text-sm font-medium text-violet-700 hover:text-violet-900" href={reference.url} target="_blank" rel="noopener noreferrer">
                  {reference.title} <ArrowUpRight size={14} />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10 rounded-2xl border border-violet-100 bg-violet-50/60 p-5 sm:p-7" aria-labelledby="course-quiz-title">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-violet-700">
                <BookOpen size={14} /> Knowledge check
              </div>
              <h2 id="course-quiz-title" className="mt-2 text-xl font-bold text-slate-900">Pass the quiz to complete this course</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Score at least {quiz?.passing_score ?? 80}% to complete this module. You can review the explanations and retake it.
              </p>
            </div>
            {quiz?.percent_complete === 100 && (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Course completed</span>
            )}
          </div>

          {quiz?.best_score !== null && quiz && (
            <p className="mt-4 text-sm font-semibold text-slate-700">Best quiz score: {quiz.best_score}%</p>
          )}

          {loadingQuiz && <p className="mt-5 flex items-center gap-2 text-sm text-slate-600"><LoaderCircle size={16} className="animate-spin" /> Loading quiz…</p>}
          {error && <p className="mt-5 text-sm text-rose-600" role="alert">{error}</p>}

          {quiz && !loadingQuiz && (
            <div className="mt-6 space-y-6">
              {quiz.questions.map((question, questionIndex) => {
                const feedback = feedbackById.get(question.id);
                return (
                  <fieldset key={question.id} className="rounded-xl border border-violet-100 bg-white p-4 sm:p-5">
                    <legend className="px-1 text-sm font-bold leading-6 text-slate-800">
                      {questionIndex + 1}. {question.prompt}
                    </legend>
                    <div className="mt-2 space-y-2">
                      {question.options.map((option, optionIndex) => {
                        const selected = answers[question.id] === optionIndex;
                        const isCorrectOption = feedback?.correct_index === optionIndex;
                        const style = feedback
                          ? isCorrectOption
                            ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                            : selected
                              ? "border-rose-300 bg-rose-50 text-rose-900"
                              : "border-slate-200 bg-white text-slate-600"
                          : selected
                            ? "border-violet-300 bg-violet-50 text-violet-900"
                            : "border-slate-200 bg-white text-slate-600";
                        return (
                          <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm leading-5 ${style}`}>
                            <input
                              type="radio"
                              name={question.id}
                              checked={selected}
                              disabled={submitting}
                              onChange={() => {
                                setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
                                setResult(null);
                              }}
                              className="mt-1 accent-violet-600"
                            />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                    {feedback && (
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {feedback.is_correct ? "Correct. " : `Correct answer: ${feedback.correct_answer}. `}
                        {feedback.explanation}
                      </p>
                    )}
                  </fieldset>
                );
              })}

              {result && (
                <div className={result.passed ? "rounded-xl border border-emerald-200 bg-emerald-50 p-4" : "rounded-xl border border-amber-200 bg-amber-50 p-4"} role="status" aria-live="polite">
                  <h3 className="font-bold text-slate-900">
                    {result.passed
                      ? "Quiz passed - course completed"
                      : result.percent_complete === 100
                        ? "This retake did not pass; your earlier course completion is preserved"
                        : "Not passed yet - review and try again"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-700">
                    Score: {result.score}% ({result.correct_count}/{result.total}) · Passing score: {result.passing_score}%
                  </p>
                </div>
              )}

              {result ? (
                <button className="lesson-primary" onClick={retakeQuiz} disabled={submitting}>
                  <RotateCcw size={15} /> Retake quiz
                </button>
              ) : (
                <div>
                  <button className="lesson-primary" onClick={() => void submitQuiz()} disabled={submitting || answeredCount !== quiz.questions.length}>
                    {submitting && <LoaderCircle size={15} className="animate-spin" />}
                    {submitting ? "Scoring…" : "Submit answers"}
                  </button>
                  <p className="mt-2 text-xs text-slate-500">{answeredCount} of {quiz.questions.length} questions answered</p>
                </div>
              )}
            </div>
          )}
        </section>

        <a className="learning-feed-link mt-6" href="/learning">
          Browse all courses <ExternalLink size={13} />
        </a>
      </article>
    </main>
  );
}

export default function LearningLessonPage() {
  return <AuthGate><LessonContent /></AuthGate>;
}
