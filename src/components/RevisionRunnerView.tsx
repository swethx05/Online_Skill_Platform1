import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type {
  CategoryId,
  RevisionAssessmentResult,
  StartedRevisionSession,
} from '../../shared/types.ts';
import { formatDate, formatDuration } from '../lib/format.tsx';

interface RevisionRunnerViewProps {
  session?: StartedRevisionSession;
  result?: RevisionAssessmentResult;
  submitting: boolean;
  submitError: string | null;
  onSubmit: (mcqAnswers: Record<string, number | null>, textAnswers: Record<string, string>) => void;
  onCancel: () => void;
  onBackToRetention: () => void;
  onOpenCategory: (categoryId: CategoryId, subtopicId?: string) => void;
  onOpenCoding: () => void;
}

export function RevisionRunnerView({
  session,
  result,
  submitting,
  submitError,
  onSubmit,
  onCancel,
  onBackToRetention,
  onOpenCategory,
  onOpenCoding,
}: RevisionRunnerViewProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number | null>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(session?.timeLimitSeconds ?? 0);

  useEffect(() => {
    if (!session) return;
    setCurrentIdx(0);
    setMcqAnswers({});
    setTextAnswers({});
    setRemainingSeconds(session.timeLimitSeconds);
  }, [session?.sessionId]);

  useEffect(() => {
    if (!session || result || submitting) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session, result, submitting]);

  // --- Result View ---
  if (result) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          type="button"
          onClick={onBackToRetention}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1536]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Retention Analytics
        </button>

        <section className="rounded-2xl hero-gradient text-white p-7 sm:p-9">
          <p className="text-xs uppercase tracking-wider font-semibold text-violet-200">
            Short Revision Check Completed
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold">{result.title}</h1>
          <p className="mt-2 text-sm text-slate-200 max-w-2xl leading-relaxed">
            {result.summaryFeedback}
          </p>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-xs text-violet-200">Score</p>
              <p className="mt-1 text-2xl font-bold font-numeric">
                {result.score}/{result.totalQuestions}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-xs text-violet-200">Percentage</p>
              <p className="mt-1 text-2xl font-bold font-numeric">{result.percentage}%</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-xs text-violet-200">Proficiency</p>
              <p className="mt-1 text-xl font-bold">{result.proficiencyLevel}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-xs text-violet-200">Time spent</p>
              <p className="mt-1 text-xl font-bold font-numeric">
                {formatDuration(result.timeSpentSeconds)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-violet-200">Completed on {formatDate(result.completedAt)}</p>
        </section>

        {/* Previous vs Current Score Comparison */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-[#0B1536] mb-1">
            Previous vs Current Score Comparison
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Measured directly against your earlier topic performance — never penalized for inactivity alone.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.previousVsCurrent.map((cmp) => (
              <div
                key={cmp.key}
                className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0B1536]">{cmp.topicName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-numeric">
                      Previous {cmp.previousScore}% → Current {cmp.currentScore}%
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-numeric ${
                      cmp.delta > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : cmp.delta < 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {cmp.delta > 0 ? (
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : cmp.delta < 0 ? (
                      <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : null}
                    {cmp.delta > 0 ? `+${cmp.delta}%` : `${cmp.delta}%`}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-600">
                    {cmp.needsFurtherRevision ? 'Recommended for further revision' : 'Retention looking strong'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCategory(cmp.categoryId, cmp.subtopicId)}
                    className="text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
                  >
                    Open topic
                  </button>
                </div>
              </div>
            ))}
          </div>

          {result.conceptsToRevise.length > 0 && (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-semibold text-amber-900">Concepts to review next:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.conceptsToRevise.map((c) => (
                  <span
                    key={c}
                    className="px-2.5 py-1 rounded-md bg-white border border-amber-200 text-xs font-medium text-amber-900"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Detailed Question Review */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#0B1536]">Question-by-Question Review</h2>
            <button
              type="button"
              onClick={onOpenCoding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              Practice in Coding Lab
            </button>
          </div>

          <div className="space-y-4">
            {result.review.map((item, idx) => (
              <div
                key={item.questionId}
                className={`rounded-xl border p-4 ${
                  item.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : item.scoreEarned > 0
                      ? 'border-amber-200 bg-amber-50/30'
                      : 'border-rose-200 bg-rose-50/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                        Q{idx + 1} · {item.type === 'mcq' ? 'MCQ' : 'Conceptual'} · {item.topicLabel}
                      </p>
                      <p className="text-sm font-medium text-[#0B1536] mt-1">{item.prompt}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold font-numeric text-slate-700 shrink-0">
                    {item.scoreEarned}/1
                  </span>
                </div>

                {item.codeSnippet && (
                  <pre className="mt-3 p-3 rounded-lg bg-[#0B1536] text-slate-100 text-xs font-mono overflow-x-auto">
                    {item.codeSnippet}
                  </pre>
                )}

                {item.type === 'mcq' && item.options && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {item.options.map((opt, optIdx) => {
                      const isCorrectOpt = optIdx === item.correctIndex;
                      const isSelectedOpt = optIdx === item.selectedIndex;
                      return (
                        <div
                          key={optIdx}
                          className={`px-3 py-2 rounded-lg border ${
                            isCorrectOpt
                              ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950 font-medium'
                              : isSelectedOpt
                                ? 'bg-rose-100/70 border-rose-300 text-rose-950'
                                : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                )}

                {item.type === 'conceptual' && (
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <span className="font-semibold text-slate-600">Your answer: </span>
                      <span className="text-slate-800">
                        {item.studentTextAnswer || '(Left blank)'}
                      </span>
                    </div>
                    {item.referenceAnswer && (
                      <div className="rounded-lg bg-violet-50/70 border border-violet-200 p-3">
                        <span className="font-semibold text-[#5B21B6]">Reference answer: </span>
                        <span className="text-slate-800">{item.referenceAnswer}</span>
                      </div>
                    )}
                  </div>
                )}

                <p className="mt-3 text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // --- Active Runner View ---
  if (!session) return null;

  const question = session.questions[currentIdx];
  const answeredCount = session.questions.filter((q) =>
    q.type === 'mcq'
      ? mcqAnswers[q.id] !== undefined && mcqAnswers[q.id] !== null
      : (textAnswers[q.id] ?? '').trim().length > 0
  ).length;
  const codingEligibleTopics = session.targetTopics.filter((t) => t.supportsCoding);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#6D28D9]">Retained Knowledge Check</p>
          <h1 className="text-xl font-bold text-[#0B1536] mt-0.5">{session.title}</h1>
          <p className="text-xs text-slate-500 mt-1 font-numeric">
            {answeredCount}/{session.questionCount} answered · {session.targetTopics.length} topic(s)
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-mono font-semibold font-numeric ${
              remainingSeconds < 60
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-slate-50 text-[#0B1536] border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            {formatDuration(remainingSeconds)}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1.5"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Question Pills */}
      <div className="flex flex-wrap gap-2">
        {session.questions.map((q, idx) => {
          const isAnswered =
            q.type === 'mcq'
              ? mcqAnswers[q.id] !== undefined && mcqAnswers[q.id] !== null
              : (textAnswers[q.id] ?? '').trim().length > 0;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`w-9 h-9 rounded-lg text-xs font-semibold font-numeric border transition-colors ${
                idx === currentIdx
                  ? 'bg-[#6D28D9] text-white border-[#5B21B6]'
                  : isAnswered
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Question Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#6D28D9]">
            Question {currentIdx + 1} of {session.questionCount} ·{' '}
            {question.type === 'mcq' ? 'Multiple Choice' : 'Short Conceptual Answer'}
          </span>
          <span className="text-slate-500">
            {question.categoryName} · {question.topicLabel} · {question.difficulty}
          </span>
        </div>

        <h2 className="text-base sm:text-lg font-semibold text-[#0B1536] leading-relaxed">
          {question.prompt}
        </h2>

        {question.codeSnippet && (
          <pre className="p-4 rounded-xl bg-[#0B1536] text-slate-100 text-xs sm:text-sm font-mono overflow-x-auto">
            {question.codeSnippet}
          </pre>
        )}

        {question.type === 'mcq' && question.options ? (
          <div className="space-y-2.5">
            {question.options.map((opt, optIdx) => {
              const selected = mcqAnswers[question.id] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    setMcqAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                  }
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-center gap-3 ${
                    selected
                      ? 'bg-[#EDE9FE] border-[#6D28D9] text-[#0B1536] font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                      selected ? 'bg-[#6D28D9] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {question.hint && (
              <p className="text-xs text-slate-500">Hint: {question.hint}</p>
            )}
            <textarea
              rows={5}
              value={textAnswers[question.id] ?? ''}
              onChange={(e) =>
                setTextAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))
              }
              placeholder="Write a clear, concise explanation in your own words..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
            />
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Previous
          </button>

          {currentIdx < session.questionCount - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(session.questionCount - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0B1536] hover:bg-[#1E326D] text-white text-sm font-semibold"
            >
              Next
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => onSubmit(mcqAnswers, textAnswers)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Evaluating...
                </>
              ) : (
                'Submit Revision Check'
              )}
            </button>
          )}
        </div>
      </section>

      {codingEligibleTopics.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-600 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
            Want hands-on coding practice for these topics too?
          </span>
          <button
            type="button"
            onClick={onOpenCoding}
            className="font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
          >
            Open Coding Lab →
          </button>
        </div>
      )}
    </div>
  );
}
