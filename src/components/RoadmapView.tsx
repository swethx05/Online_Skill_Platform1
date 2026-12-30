import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { CategoryId, RevisionRoadmap, RoadmapTask } from '../../shared/types.ts';
import { api, ApiError } from '../lib/api.ts';
import { formatDate } from '../lib/format.tsx';

interface RoadmapViewProps {
  onOpenCategory: (categoryId: CategoryId, subtopicId?: string) => void;
  onOpenCoding: () => void;
  onOpenInterviews: () => void;
}

function priorityStyle(priority: RoadmapTask['priority']): string {
  switch (priority) {
    case 'High':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Low':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
}

export function RoadmapView({
  onOpenCategory,
  onOpenCoding,
  onOpenInterviews,
}: RoadmapViewProps) {
  const [roadmap, setRoadmap] = useState<RevisionRoadmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.getRoadmap();
        if (active) setRoadmap(res.roadmap);
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Unable to load your roadmap.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await api.generateRoadmap();
      setRoadmap(res.roadmap);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to generate your weekly roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (task: RoadmapTask) => {
    setTogglingId(task.id);
    setError(null);
    try {
      const res = await api.toggleRoadmapTask(task.id, !task.completed);
      setRoadmap(res.roadmap);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update task status.');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <p className="text-sm font-medium">Loading your revision roadmap...</p>
      </div>
    );
  }

  const completedCount = roadmap ? roadmap.tasks.filter((t) => t.completed).length : 0;
  const totalCount = roadmap ? roadmap.tasks.length : 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <section className="rounded-2xl hero-gradient text-white p-7 sm:p-9 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
            Module 7 · Weekly Learning Plan
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
            Personalized Revision Roadmap
          </h1>
          <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
            Built directly from your SkillDecay Predictor priorities and Interview Arena feedback, with concise revision notes, practice prompts, and coding exercises.
          </p>
        </div>

        <button
          type="button"
          disabled={generating}
          onClick={() => void handleGenerate()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-white/25 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          {generating ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : roadmap ? (
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          )}
          {roadmap ? 'Refresh Weekly Roadmap' : 'Generate Weekly Roadmap'}
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!roadmap ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mx-auto">
            <BookOpenText className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#0B1536]">No roadmap generated yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Generate your personalized 7-day plan based on your completed topics, retention indicators, and interview practice.
          </p>
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            Create My 7-Day Roadmap
          </button>
        </div>
      ) : (
        <>
          {/* Progress Summary */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#0B1536]">This Week’s Focus</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Generated {formatDate(roadmap.generatedAt)} · Based on{' '}
                  {roadmap.basedOnCounts.retentionTopics} tracked topic(s),{' '}
                  {roadmap.basedOnCounts.dueForRevision} due for revision &amp;{' '}
                  {roadmap.basedOnCounts.interviewSessions} mock interview(s)
                </p>
              </div>
              <div className="text-left sm:text-right font-numeric">
                <p className="text-2xl font-bold text-[#6D28D9]">{pct}%</p>
                <p className="text-[11px] text-slate-500">
                  {completedCount}/{totalCount} completed
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{roadmap.focusSummary}</p>

            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </section>

          {/* Task Cards */}
          <section className="space-y-4">
            {roadmap.tasks.map((task) => {
              const isBusy = togglingId === task.id;
              return (
                <article
                  key={task.id}
                  className={`bg-white border rounded-xl p-5 sm:p-6 transition-colors ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/25'
                      : 'border-slate-200 hover:border-[#6D28D9]/40'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={task.completed ? 'Mark task as pending' : 'Mark task as completed'}
                      onClick={() => void handleToggle(task)}
                      className="mt-0.5 shrink-0 text-[#6D28D9] hover:text-[#4C1D95] disabled:opacity-50"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-300 hover:text-[#6D28D9]" aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-[#0B1536]">{task.dayLabel}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full border font-semibold text-[11px] ${priorityStyle(task.priority)}`}
                          >
                            {task.priority} Priority
                          </span>
                          <span className="text-slate-500">{task.topicName}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-numeric">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {task.estimatedMinutes} min
                        </span>
                      </div>

                      <h3
                        className={`text-base font-bold ${
                          task.completed ? 'text-slate-500 line-through' : 'text-[#0B1536]'
                        }`}
                      >
                        {task.title}
                      </h3>

                      <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 leading-relaxed">
                        <p className="font-semibold text-[#0B1536] mb-1">Short Learning Notes</p>
                        <p>{task.shortNotes}</p>
                      </div>

                      {task.practiceQuestions.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-700">Practice Prompts</p>
                          <ul className="space-y-1 text-xs text-slate-600">
                            {task.practiceQuestions.map((q, i) => (
                              <li key={i}>• {q}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {task.codingExerciseHint && (
                        <div className="rounded-lg bg-violet-50/70 border border-violet-200 p-3 text-xs text-[#3B1D8F] flex items-start gap-2">
                          <Code2 className="w-4 h-4 shrink-0 mt-0.5 text-[#6D28D9]" aria-hidden="true" />
                          <span>
                            <strong>Coding Exercise:</strong> {task.codingExerciseHint}
                          </span>
                        </div>
                      )}

                      <div className="pt-1 flex flex-wrap gap-3 text-xs">
                        {task.categoryId && (
                          <button
                            type="button"
                            onClick={() => onOpenCategory(task.categoryId!, task.subtopicId)}
                            className="font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
                          >
                            Open Topic →
                          </button>
                        )}
                        {task.activityType === 'coding-exercise' && (
                          <button
                            type="button"
                            onClick={onOpenCoding}
                            className="font-semibold text-[#0B1536] hover:text-[#6D28D9]"
                          >
                            Open Coding Lab →
                          </button>
                        )}
                        {task.activityType === 'interview-prep' && (
                          <button
                            type="button"
                            onClick={onOpenInterviews}
                            className="font-semibold text-[#0B1536] hover:text-[#6D28D9]"
                          >
                            Practice in Interview Arena →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
