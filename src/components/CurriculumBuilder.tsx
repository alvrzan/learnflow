"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, PlayCircle, Plus, Trash2 } from "lucide-react";

interface LessonItem {
  id: string;
  title: string;
  type: string;
  durationMinutes: number;
  isPreview: boolean;
}

interface ModuleItem {
  id: string;
  title: string;
  position: number;
  lessons: LessonItem[];
}

export function CurriculumBuilder({
  courseId,
  modules,
}: {
  courseId: string;
  modules: ModuleItem[];
}) {
  const router = useRouter();
  const [moduleTitle, setModuleTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [openModuleId, setOpenModuleId] = useState<string | null>(modules[0]?.id || null);

  // Lesson draft state
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState<"ARTICLE" | "VIDEO" | "QUIZ">("ARTICLE");
  const [lessonDuration, setLessonDuration] = useState("15");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonPreview, setLessonPreview] = useState(false);

  async function addModule(e: React.FormEvent) {
    e.preventDefault();
    if (!moduleTitle.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/cms/courses/${courseId}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: moduleTitle.trim() }),
      });
      if (res.ok) {
        const json = await res.json();
        setModuleTitle("");
        setOpenModuleId(json.data.id);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function deleteModule(moduleId: string) {
    if (!confirm("Hapus modul ini beserta seluruh materinya?")) return;
    setBusy(true);
    try {
      await fetch(`/api/cms/modules/${moduleId}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function addLesson(e: React.FormEvent, moduleId: string) {
    e.preventDefault();
    if (!lessonTitle.trim() || !lessonContent.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/cms/modules/${moduleId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: lessonTitle.trim(),
          type: lessonType,
          durationMinutes: Number(lessonDuration) || 10,
          videoUrl: lessonVideoUrl.trim(),
          content: lessonContent.trim(),
          isPreview: lessonPreview,
        }),
      });
      if (res.ok) {
        setLessonTitle("");
        setLessonVideoUrl("");
        setLessonContent("");
        setLessonPreview(false);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function deleteLesson(lessonId: string) {
    setBusy(true);
    try {
      await fetch(`/api/cms/lessons/${lessonId}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-base font-extrabold text-slate-900">
          Curriculum Builder (Modul &amp; Materi)
        </h2>
        <p className="text-xs text-slate-500">
          Tambahkan struktur modul dan materi video atau artikel yang akan tampil di Course Player.
        </p>
      </div>

      {/* Add Module Form */}
      <form onSubmit={addModule} className="flex gap-2">
        <input
          value={moduleTitle}
          onChange={(e) => setModuleTitle(e.target.value)}
          placeholder="Nama modul baru (misal: Modul 3 - Deployment & Docker)"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Tambah Modul
        </button>
      </form>

      {/* Modules List */}
      <div className="space-y-4">
        {modules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-xs text-slate-500">
            Belum ada modul. Tambahkan modul pertama di atas.
          </div>
        ) : (
          modules.map((mod, idx) => (
            <div key={mod.id} className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setOpenModuleId(openModuleId === mod.id ? null : mod.id)}
                  className="text-left text-sm font-bold text-slate-900 hover:text-indigo-600"
                >
                  Modul {idx + 1}: {mod.title}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({mod.lessons.length} materi)
                  </span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenModuleId(openModuleId === mod.id ? null : mod.id)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-600"
                  >
                    + Materi
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteModule(mod.id)}
                    disabled={busy}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <ul className="divide-y divide-slate-100">
                {mod.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {lesson.type === "VIDEO" ? (
                        <PlayCircle className="h-4 w-4 text-indigo-500" />
                      ) : (
                        <FileText className="h-4 w-4 text-slate-400" />
                      )}
                      <span className="font-medium text-slate-800">{lesson.title}</span>
                      {lesson.isPreview && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          PREVIEW
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-slate-500">
                      <span>{lesson.durationMinutes} mnt</span>
                      <button
                        type="button"
                        onClick={() => deleteLesson(lesson.id)}
                        disabled={busy}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {openModuleId === mod.id && (
                <form
                  onSubmit={(e) => addLesson(e, mod.id)}
                  className="space-y-3 border-t border-slate-200 bg-indigo-50/40 p-4"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    Tambah Materi ke {mod.title}
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-4">
                    <input
                      required
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      placeholder="Judul materi"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <select
                      value={lessonType}
                      onChange={(e) => {
                        const next = e.target.value as "ARTICLE" | "VIDEO" | "QUIZ";
                        setLessonType(next);
                        if (next === "QUIZ" && !lessonContent.trim()) {
                          setLessonContent(
                            JSON.stringify(
                              {
                                passingScore: 70,
                                questions: [
                                  {
                                    question: "Pertanyaan pilihan ganda contoh?",
                                    options: ["Jawaban A", "Jawaban B", "Jawaban C"],
                                    answerIndex: 0,
                                  },
                                ],
                              },
                              null,
                              2
                            )
                          );
                        }
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <option value="ARTICLE">ARTICLE</option>
                      <option value="VIDEO">VIDEO</option>
                      <option value="QUIZ">QUIZ (Pilihan Ganda)</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={lessonDuration}
                      onChange={(e) => setLessonDuration(e.target.value)}
                      placeholder="Menit"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  {lessonType === "VIDEO" && (
                    <input
                      type="url"
                      value={lessonVideoUrl}
                      onChange={(e) => setLessonVideoUrl(e.target.value)}
                      placeholder="URL YouTube (opsional)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                  )}
                  <textarea
                    required
                    rows={3}
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    placeholder="Isi ringkasan atau materi pembelajaran..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={lessonPreview}
                        onChange={(e) => setLessonPreview(e.target.checked)}
                      />
                      Tandai sebagai gratis preview
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Simpan Materi
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
