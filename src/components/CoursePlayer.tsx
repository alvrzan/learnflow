"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Circle,
  FileText,
  HelpCircle,
  Loader2,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { getSafeVideoEmbedUrl } from "@/lib/format";

interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
}

interface QuizPayload {
  passingScore?: number;
  questions: QuizQuestion[];
}

function parseQuiz(content: string): QuizPayload | null {
  try {
    const data = JSON.parse(content) as Partial<QuizPayload>;
    if (!Array.isArray(data.questions) || data.questions.length === 0) return null;
    const valid = data.questions.every(
      (q) =>
        typeof q.question === "string" &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        typeof q.answerIndex === "number"
    );
    return valid ? (data as QuizPayload) : null;
  } catch {
    return null;
  }
}

interface LessonItem {
  id: string;
  title: string;
  type: string;
  content: string;
  videoUrl: string | null;
  durationMinutes: number;
}

interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

export function CoursePlayer({
  courseId,
  courseTitle,
  modules,
  initialCompletedIds,
  initialProgress,
  initialCertificateCode,
}: {
  courseId: string;
  courseTitle: string;
  modules: ModuleItem[];
  initialCompletedIds: string[];
  initialProgress: number;
  initialCertificateCode: string | null;
}) {
  const flatLessons = modules.flatMap((m) => m.lessons);
  const [activeLessonId, setActiveLessonId] = useState(flatLessons[0]?.id || "");
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
  const [progress, setProgress] = useState(initialProgress);
  const [certificateCode, setCertificateCode] = useState<string | null>(
    initialCertificateCode
  );
  const [saving, setSaving] = useState(false);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    score: number;
    correct: number;
    total: number;
    passed: boolean;
  } | null>(null);

  const activeLesson = flatLessons.find((l) => l.id === activeLessonId) || flatLessons[0];
  const isCompleted = activeLesson ? completedIds.includes(activeLesson.id) : false;
  const embedUrl = activeLesson ? getSafeVideoEmbedUrl(activeLesson.videoUrl) : null;
  const quizData = activeLesson?.type === "QUIZ" ? parseQuiz(activeLesson.content) : null;

  function selectLesson(lessonId: string) {
    setActiveLessonId(lessonId);
    setSelectedAnswers({});
    setQuizResult(null);
  }

  async function saveCompletion(nextState: boolean) {
    if (!activeLesson) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/enrollments/${courseId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: activeLesson.id, completed: nextState }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setCompletedIds((prev) =>
          nextState
            ? [...new Set([...prev, activeLesson.id])]
            : prev.filter((id) => id !== activeLesson.id)
        );
        setProgress(json.data.enrollment.progressPercent);
        if (json.data.certificate?.certificateCode) {
          setCertificateCode(json.data.certificate.certificateCode);
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleComplete() {
    await saveCompletion(!isCompleted);
  }

  async function submitQuiz() {
    if (!quizData) return;
    const total = quizData.questions.length;
    const correct = quizData.questions.reduce(
      (acc, q, idx) => acc + (selectedAnswers[idx] === q.answerIndex ? 1 : 0),
      0
    );
    const score = Math.round((correct / total) * 100);
    const passing = quizData.passingScore ?? 70;
    const passed = score >= passing;
    setQuizResult({ score, correct, total, passed });
    if (passed && !isCompleted) {
      await saveCompletion(true);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-12">
      {/* Sidebar Curriculum */}
      <aside className="border-r border-slate-200 bg-white p-5 lg:col-span-4 xl:col-span-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard Belajar
        </Link>
        <h1 className="mt-3 text-base font-extrabold text-slate-900">{courseTitle}</h1>

        <div className="mt-4">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600">Progress Kelas</span>
            <span className="text-indigo-600">{progress}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                progress >= 100 ? "bg-emerald-500" : "bg-indigo-600"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {certificateCode && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <Award className="h-4 w-4" />
              Sertifikat Terbit!
            </div>
            <div className="mt-1 font-mono text-[11px] text-amber-900">
              {certificateCode}
            </div>
          </div>
        )}

        <div className="mt-6 space-y-5">
          {modules.map((mod, idx) => (
            <div key={mod.id}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Modul {idx + 1}: {mod.title}
              </div>
              <ul className="mt-2 space-y-1">
                {mod.lessons.map((lesson) => {
                  const done = completedIds.includes(lesson.id);
                  const active = lesson.id === activeLesson?.id;
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => selectLesson(lesson.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition ${
                          active
                            ? "bg-amber-100 font-bold text-amber-950"
                            : "text-stone-700 hover:bg-amber-50"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-2">{lesson.title}</div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            {lesson.type} · {lesson.durationMinutes} mnt
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Viewer */}
      <div className="bg-slate-50 p-6 lg:col-span-8 lg:p-10 xl:col-span-9">
        {!activeLesson ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            Kelas ini belum memiliki materi. Tambahkan melalui CMS Course Builder.
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                  {activeLesson.type === "VIDEO" ? (
                    <PlayCircle className="h-3.5 w-3.5" />
                  ) : activeLesson.type === "QUIZ" ? (
                    <HelpCircle className="h-3.5 w-3.5" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )}
                  {activeLesson.type} · {activeLesson.durationMinutes} menit
                </span>

                <button
                  onClick={toggleComplete}
                  disabled={saving}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-60 ${
                    isCompleted
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {isCompleted ? "Selesai (Batalkan?)" : "Tandai Selesai"}
                </button>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                {activeLesson.title}
              </h2>

              {embedUrl && (
                <div className="mt-6 aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                  <iframe
                    src={embedUrl}
                    title={activeLesson.title}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              )}

              {quizData ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-bold text-amber-900">
                    Pilih jawaban paling tepat. Nilai minimal lulus:{" "}
                    <strong>{quizData.passingScore ?? 70}%</strong> (otomatis ditandai selesai jika lulus).
                  </div>

                  {quizData.questions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="rounded-2xl border-2 border-amber-200 bg-white p-4"
                    >
                      <div className="text-sm font-extrabold text-stone-900">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const picked = selectedAnswers[qIdx] === optIdx;
                          const isCorrect = quizResult && optIdx === q.answerIndex;
                          const isWrongPick = quizResult && picked && optIdx !== q.answerIndex;
                          return (
                            <label
                              key={optIdx}
                              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-xs font-semibold transition ${
                                isCorrect
                                  ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                                  : isWrongPick
                                  ? "border-rose-300 bg-rose-50 text-rose-800"
                                  : picked
                                  ? "border-amber-400 bg-amber-50 text-amber-950"
                                  : "border-stone-200 bg-stone-50/60 text-stone-700 hover:border-amber-300"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${qIdx}`}
                                checked={picked}
                                disabled={Boolean(quizResult)}
                                onChange={() =>
                                  setSelectedAnswers((prev) => ({
                                    ...prev,
                                    [qIdx]: optIdx,
                                  }))
                                }
                                className="accent-amber-500"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {quizResult && (
                    <div
                      className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
                        quizResult.passed
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-rose-300 bg-rose-50 text-rose-700"
                      }`}
                    >
                      Skor kamu: {quizResult.score}% ({quizResult.correct}/{quizResult.total} benar) —{" "}
                      {quizResult.passed
                        ? "Lulus! Materi otomatis selesai."
                        : "Belum lulus, coba ulangi lagi ya."}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    {!quizResult ? (
                      <button
                        type="button"
                        onClick={submitQuiz}
                        disabled={
                          saving ||
                          Object.keys(selectedAnswers).length < quizData.questions.length
                        }
                        className="shadow-bouncy rounded-full bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-amber-950 hover:bg-amber-300 disabled:opacity-50"
                      >
                        Kirim Jawaban
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAnswers({});
                          setQuizResult(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-white px-5 py-2 text-xs font-extrabold text-amber-900 hover:bg-amber-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Ulangi Quiz
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {activeLesson.content}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
