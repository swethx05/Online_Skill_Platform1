import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import type {
  CodingLanguage,
  Difficulty,
  SkillCategory,
  SubtopicWithProgress,
} from '../../shared/types.ts';
import { formatDate } from '../lib/format.tsx';
import { Breadcrumbs } from './Breadcrumbs.tsx';

interface TopicDetailViewProps {
  category: SkillCategory;
  subtopic: SubtopicWithProgress;
  startingMcq: boolean;
  generatingCoding: boolean;
  error: string | null;
  onStartTopicMcq: (difficulty: Difficulty) => void;
  onStartTopicCoding: (difficulty: Difficulty, language: CodingLanguage) => void;
  onBackToDashboard: () => void;
  onBackToCategories: () => void;
  onBackToSubtopics: () => void;
}

const LANGUAGES: { id: CodingLanguage; label: string }[] = [
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
];

export function TopicDetailView({
  category,
  subtopic,
  startingMcq,
  generatingCoding,
  error,
  onStartTopicMcq,
  onStartTopicCoding,
  onBackToDashboard,
  onBackToCategories,
  onBackToSubtopics,
}: TopicDetailViewProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>(
    subtopic.progress.lastDifficulty ?? 'Intermediate'
  );
  const [language, setLanguage] = useState<CodingLanguage>(
    subtopic.defaultCodingLanguage ?? 'python'
  );

  const busy = startingMcq || generatingCoding;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', onClick: onBackToDashboard },
            { label: category.name, onClick: onBackToSubtopics },
            { label: subtopic.name },
          ]}
        />
        <button
          type="button"
          onClick={onBackToSubtopics}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B1536] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to {category.name}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Split Workspace: Notes on left, Assessment Launcher on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Topic Intro + Learning Notes */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#5B21B6]">
                Level 3 · {category.name} · Focused Topic Workspace
              </p>
              {subtopic.progress.completed ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Completed ({subtopic.progress.bestScore}% best)
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500">Not attempted yet</span>
              )}
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#0B1536] tracking-tight">
              {subtopic.name}
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {subtopic.introduction}
            </p>
          </div>

          <div className="pt-5 border-t border-slate-100">
            <h2 className="text-base font-semibold text-[#0B1536] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
              Short Learning Notes
            </h2>
            <ul className="mt-3.5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {subtopic.learningNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F6F8FC] border border-slate-200/80"
                >
                  <span className="w-5 h-5 rounded-md bg-[#EDE9FE] text-[#5B21B6] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {subtopic.exampleSnippet && (
            <div className="pt-5 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-[#0B1536] mb-2">
                Quick Syntax Reference
              </h3>
              <pre className="p-4 rounded-xl bg-[#0B1536] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{subtopic.exampleSnippet}</code>
              </pre>
            </div>
          )}
        </section>

        {/* Right: Difficulty Selector + Start Assessment + Optional Coding */}
        <aside className="lg:col-span-5 space-y-5">
          {/* MCQ Launcher Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#0B1536]">
                Topic-Wise MCQ Assessment
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Generates 10 unique MCQs focused strictly on <strong>{subtopic.name}</strong> with no unrelated questions mixed in.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Select Difficulty</p>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg" role="group">
                {(['Beginner', 'Intermediate', 'Advanced'] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                      difficulty === diff
                        ? 'bg-white text-[#0B1536] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B1536]'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 py-2 border-y border-slate-100 font-numeric">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {category.defaultDurationMinutes} min timer
              </span>
              <span>10 MCQs · 4 options each</span>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => onStartTopicMcq(difficulty)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold transition-colors"
            >
              {startingMcq ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Generating 10 {subtopic.name} MCQs...
                </>
              ) : subtopic.progress.completed ? (
                <>
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Retake {difficulty} Assessment
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Start {difficulty} Assessment
                </>
              )}
            </button>
          </div>

          {/* Optional Coding Challenge Launcher Card */}
          {subtopic.supportsCoding && (
            <div className="bg-[#0B1536] text-white border border-[#1E326D] rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-violet-300" aria-hidden="true" />
                  Practice Coding Challenge
                </h2>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Launch a hands-on coding problem specifically testing <strong>{subtopic.name}</strong> at the <strong>{difficulty}</strong> level with safe server-side test verification.
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-300 mb-1.5">Preferred language</p>
                <div className="grid grid-cols-4 gap-1 p-1 bg-white/10 rounded-lg">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setLanguage(lang.id)}
                      className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        language === lang.id
                          ? 'bg-[#6D28D9] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onStartTopicCoding(difficulty, language)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white text-[#0B1536] hover:bg-violet-50 disabled:opacity-60 text-xs font-semibold transition-colors"
              >
                {generatingCoding ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    Preparing coding problem...
                  </>
                ) : (
                  <>
                    <Code2 className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
                    Launch {subtopic.name} Coding Challenge
                  </>
                )}
              </button>
            </div>
          )}

          {/* Student Progress on this Subtopic */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#0B1536]">Your Topic Progress</h3>
            {subtopic.progress.attempts > 0 ? (
              <div className="grid grid-cols-3 gap-3 text-center pt-1">
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[11px] text-slate-500">Attempts</p>
                  <p className="mt-0.5 text-lg font-bold font-numeric text-[#0B1536]">
                    {subtopic.progress.attempts}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[11px] text-slate-500">Best</p>
                  <p className="mt-0.5 text-lg font-bold font-numeric text-emerald-700">
                    {subtopic.progress.bestScore}%
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <p className="text-[11px] text-slate-500">Latest</p>
                  <p className="mt-0.5 text-lg font-bold font-numeric text-[#6D28D9]">
                    {subtopic.progress.latestScore}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Complete this topic’s assessment to record your score and unlock AI study suggestions.
              </p>
            )}
            {subtopic.progress.lastAttemptAt && (
              <p className="text-[11px] text-slate-500 pt-1">
                Last attempted on {formatDate(subtopic.progress.lastAttemptAt)} ({subtopic.progress.lastDifficulty})
              </p>
            )}
            <button
              type="button"
              onClick={onBackToCategories}
              className="text-xs font-medium text-[#6D28D9] hover:text-[#4C1D95] pt-1"
            >
              Browse other skill categories
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
