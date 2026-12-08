"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle, LogIn, MessageSquareText, Plus, Reply, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";

const categories = [
  { value: "zos", label: "z/OS" },
  { value: "storage", label: "Storage" },
  { value: "networking", label: "Networking" },
  { value: "cobol-jcl", label: "COBOL & JCL" },
  { value: "security", label: "Security" },
  { value: "other", label: "Other" },
] as const;

type Category = typeof categories[number]["value"];

type CommunityComment = {
  id: number;
  parent_id: number | null;
  body: string;
  author: string;
  created_at: string;
  replies: CommunityComment[];
};

type CommunityQuestion = {
  id: number;
  category: Category;
  title: string;
  body: string;
  author: string;
  created_at: string;
  comments: CommunityComment[];
};

type ReplyTarget = { questionId: number; parentId: number | null };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isReply(value: unknown): boolean {
  return isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.parent_id === "number" &&
    typeof value.body === "string" &&
    typeof value.author === "string" &&
    typeof value.created_at === "string" &&
    !Number.isNaN(Date.parse(value.created_at)) &&
    Array.isArray(value.replies) &&
    value.replies.length === 0;
}

function isComment(value: unknown): value is CommunityComment {
  return isRecord(value) &&
    typeof value.id === "number" &&
    (value.parent_id === null || typeof value.parent_id === "number") &&
    typeof value.body === "string" &&
    typeof value.author === "string" &&
    typeof value.created_at === "string" &&
    !Number.isNaN(Date.parse(value.created_at)) &&
    Array.isArray(value.replies) &&
    value.replies.every(isReply);
}

function isQuestion(value: unknown): value is CommunityQuestion {
  return isRecord(value) &&
    typeof value.id === "number" &&
    categories.some((category) => category.value === value.category) &&
    typeof value.title === "string" &&
    typeof value.body === "string" &&
    typeof value.author === "string" &&
    typeof value.created_at === "string" &&
    !Number.isNaN(Date.parse(value.created_at)) &&
    Array.isArray(value.comments) &&
    value.comments.every(isComment);
}

function isQuestionsPayload(value: unknown): value is { questions: CommunityQuestion[] } {
  return isRecord(value) && Array.isArray(value.questions) && value.questions.every(isQuestion);
}

function responseError(value: unknown, fallback: string): string {
  if (!isRecord(value)) return fallback;
  if (typeof value.error === "string") return value.error;
  if (typeof value.detail === "string") return value.detail;
  return fallback;
}

function dateLabel(value: string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function CommunityBoard() {
  const router = useRouter();
  const [questions, setQuestions] = useState<CommunityQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState<"loading" | "signed-in" | "signed-out" | "unavailable">("loading");
  const [creating, setCreating] = useState(false);
  const [postingComment, setPostingComment] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionTitle, setQuestionTitle] = useState("");
  const [questionBody, setQuestionBody] = useState("");
  const [questionCategory, setQuestionCategory] = useState<Category>("zos");
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [commentBody, setCommentBody] = useState("");
  const [error, setError] = useState("");

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/community/questions", { cache: "no-store" });
      const result: unknown = await response.json();
      if (!response.ok) throw new Error(responseError(result, "Community questions could not be loaded."));
      if (!isQuestionsPayload(result)) throw new Error("The community service returned an invalid response.");
      setQuestions(result.questions);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Community questions could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then((response) => {
        if (!active) return;
        setAuthStatus(response.ok ? "signed-in" : response.status === 401 ? "signed-out" : "unavailable");
      })
      .catch(() => {
        if (active) setAuthStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  const createQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    setError("");
    try {
      const response = await fetch("/api/community/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: questionTitle, body: questionBody, category: questionCategory }),
      });
      const result: unknown = await response.json();
      if (response.status === 401) {
        setAuthStatus("signed-out");
        throw new Error("Sign in to post a question.");
      }
      if (!response.ok) throw new Error(responseError(result, "Your question could not be posted."));
      if (!isQuestion(result)) throw new Error("The community service returned an invalid question.");
      setQuestions((current) => [result, ...current].slice(0, 50));
      setQuestionTitle("");
      setQuestionBody("");
      setShowQuestionForm(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your question could not be posted.");
    } finally {
      setCreating(false);
    }
  };

  const createComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!replyTarget) return;
    setPostingComment(true);
    setError("");
    try {
      const response = await fetch(`/api/community/questions/${replyTarget.questionId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: commentBody, parent_id: replyTarget.parentId }),
      });
      const result: unknown = await response.json();
      if (response.status === 401) {
        setAuthStatus("signed-out");
        throw new Error("Sign in to post a comment or reply.");
      }
      if (!response.ok) throw new Error(responseError(result, "Your comment could not be posted."));
      if (!isComment(result)) throw new Error("The community service returned an invalid comment.");
      setQuestions((current) => current.map((question) => {
        if (question.id !== replyTarget.questionId) return question;
        if (replyTarget.parentId === null) {
          return { ...question, comments: [...question.comments, result] };
        }
        return {
          ...question,
          comments: question.comments.map((comment) => comment.id === replyTarget.parentId
            ? { ...comment, replies: [...comment.replies, result] }
            : comment),
        };
      }));
      setCommentBody("");
      setReplyTarget(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your comment could not be posted.");
    } finally {
      setPostingComment(false);
    }
  };

  const commentForm = (questionId: number) => (
    <form className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4" onSubmit={(event) => void createComment(event)}>
      <label className="block text-xs font-semibold text-slate-700" htmlFor={`comment-${questionId}`}>
        {replyTarget?.parentId === null ? "Add a comment" : "Reply to this comment"}
      </label>
      <textarea
        id={`comment-${questionId}`}
        className="min-h-24 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        maxLength={3000}
        onChange={(event) => setCommentBody(event.target.value)}
        placeholder="Share a helpful answer or follow-up…"
        required
        value={commentBody}
      />
      <div className="flex items-center justify-end gap-2">
        <button className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-white" onClick={() => { setReplyTarget(null); setCommentBody(""); }} type="button">
          Cancel
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50" disabled={postingComment || !commentBody.trim()} type="submit">
          {postingComment ? <LoaderCircle className="animate-spin" size={14} /> : <Send size={13} />}
          Post comment
        </button>
      </div>
    </form>
  );

  return (
    <main className="learning-hub">
      <header className="learning-hub-header">
        <button className="lesson-back" onClick={() => router.push("/")}><ArrowLeft size={15} /> Dashboard</button>
        <div className="learning-hub-brand"><MessageSquareText size={16} /> ZSYSPRO HUB / COMMUNITY</div>
      </header>

      <div className="learning-hub-content">
        <section className="learning-hub-hero">
          <div className="learning-hub-eyebrow">COMMUNITY Q&amp;A</div>
          <h1>Ask and share answers</h1>
          <p>Anyone can read these public threads. Sign in to ask, comment, or reply. Never post passwords, customer data, or sensitive system details.</p>
        </section>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-500">{questions.length} recent {questions.length === 1 ? "question" : "questions"}</div>
          {authStatus === "signed-in" && questions.length > 0 ? (
            <button
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-700"
              onClick={() => { setShowQuestionForm((current) => !current); setError(""); }}
            >
              <Plus size={16} /> Ask a question
            </button>
          ) : authStatus !== "signed-in" ? (
            <a className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-700" href="/sign-in?next=%2Fcommunity">
              <LogIn size={15} /> Sign in to ask or reply
            </a>
          ) : null}
        </div>

        {error && <p className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}

        {authStatus === "signed-in" && (showQuestionForm || questions.length === 0) && (
          <Card className="mb-6 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">
              {questions.length === 0 ? "Start the first discussion" : "Start a discussion"}
            </h2>
            <form className="mt-4 space-y-4" onSubmit={(event) => void createQuestion(event)}>
              <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                Category
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-violet-400"
                  onChange={(event) => {
                    const selectedCategory = categories.find((category) => category.value === event.target.value);
                    if (selectedCategory) setQuestionCategory(selectedCategory.value);
                  }}
                  value={questionCategory}
                >
                  {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                </select>
              </label>
              <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                Question title
                <input
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-violet-400"
                  maxLength={180}
                  minLength={8}
                  onChange={(event) => setQuestionTitle(event.target.value)}
                  placeholder="What are you trying to solve?"
                  required
                  value={questionTitle}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                Details
                <textarea
                  className="min-h-32 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm font-normal text-slate-800 outline-none focus:border-violet-400"
                  maxLength={5000}
                  minLength={10}
                  onChange={(event) => setQuestionBody(event.target.value)}
                  placeholder="Include relevant context, what you tried, and any non-sensitive error messages."
                  required
                  value={questionBody}
                />
              </label>
              <div className="flex justify-end gap-2">
                {questions.length > 0 && (
                  <button className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50" onClick={() => setShowQuestionForm(false)} type="button">Cancel</button>
                )}
                <button className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50" disabled={creating || questionTitle.trim().length < 8 || questionBody.trim().length < 10} type="submit">
                  {creating ? <LoaderCircle className="animate-spin" size={14} /> : <Send size={13} />}
                  Post question
                </button>
              </div>
            </form>
          </Card>
        )}

        {loading && <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={17} /> Loading discussions…</div>}
        {!loading && questions.length === 0 && authStatus !== "signed-in" && !error && (
          <Card className="p-8 text-center">
            <MessageSquareText className="mx-auto text-slate-300" size={28} />
            <h2 className="mt-3 text-base font-bold text-slate-800">No discussions yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Start with a question. Once a thread exists, signed-in members can add comments and replies.
            </p>
            {authStatus === "signed-out" && (
              <a className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:text-violet-900" href="/sign-in?next=%2Fcommunity">
                Sign in to start the first discussion <LogIn size={14} />
              </a>
            )}
          </Card>
        )}

        <div className="space-y-5">
          {questions.map((question) => (
            <Card className="p-5 sm:p-6" key={question.id}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-700">
                  {categories.find((category) => category.value === question.category)?.label ?? "Other"}
                </span>
                <span className="text-xs text-slate-400">{question.author} · {dateLabel(question.created_at)}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">{question.title}</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{question.body}</p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {question.comments.length} {question.comments.length === 1 ? "comment" : "comments"}
                  </h3>
                  {authStatus === "signed-in" && (
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                      onClick={() => { setReplyTarget({ questionId: question.id, parentId: null }); setCommentBody(""); setError(""); }}
                    >
                      <Reply size={14} /> Add comment
                    </button>
                  )}
                </div>
                {question.comments.length === 0 && <p className="mt-3 text-xs text-slate-400">No comments yet. Share the first helpful answer.</p>}
                <div className="mt-3 space-y-3">
                  {question.comments.map((comment) => (
                    <div className="rounded-xl bg-slate-50 p-3.5" key={comment.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">{comment.author}</span>
                        <span className="text-[10px] text-slate-400">{dateLabel(comment.created_at)}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{comment.body}</p>
                      {authStatus === "signed-in" && (
                        <button
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 hover:text-violet-900"
                          onClick={() => { setReplyTarget({ questionId: question.id, parentId: comment.id }); setCommentBody(""); setError(""); }}
                        >
                          <Reply size={12} /> Reply
                        </button>
                      )}
                      {authStatus === "signed-in" && replyTarget?.questionId === question.id && replyTarget.parentId === comment.id && commentForm(question.id)}
                      {comment.replies.length > 0 && (
                        <div className="ml-3 mt-3 space-y-3 border-l-2 border-violet-100 pl-3 sm:ml-5 sm:pl-4">
                          {comment.replies.map((reply) => (
                            <div key={reply.id}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-700">{reply.author} <span className="font-normal text-slate-400">replied</span></span>
                                <span className="text-[10px] text-slate-400">{dateLabel(reply.created_at)}</span>
                              </div>
                              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{reply.body}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {authStatus === "signed-in" && replyTarget?.questionId === question.id && replyTarget.parentId === null && commentForm(question.id)}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function CommunityPage() {
  return <CommunityBoard />;
}
