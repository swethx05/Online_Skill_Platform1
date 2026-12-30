import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Send,
} from 'lucide-react';
import type { StartedMcqSession } from '../../shared/types.ts';

interface McqRunnerViewProps {
  session: StartedMcqSession;
  submitting: boolean;
  submitError: string | null;
  onSubmit: (answers: Record<string, number | null>) => void;
  onCancel: () => void;
}

export function McqRunnerView({
  session,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}: McqRunnerViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const remaining = Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000);
    return Math.max(0, Math.min(session.timeLimitSeconds, remaining));
  });

  const autoSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const triggerAutoSubmit = useCallback(() => {
    if (autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    setConfirmOpen(false);
    onSubmit(answersRef.current);
  }, [onSubmit]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        triggerAutoSubmit();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session.expiresAt, triggerAutoSubmit]);

  const currentQuestion = session.questions[currentIndex];
  const answeredCount = session.questions.filter((q) => typeof answers[q.id] === 'number').length;
  const unansweredCount = session.questions.length - answeredCount;
  const minutes = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const isLowTime = secondsLeft <= 60;

  const selectOption = (optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const toggleFlag = () => {
    setFlagged((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }));
  };

  const optionLabels = ['A', 'B', 'C', 'D'] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Exam Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#0B1536]">
            {session.subtopicName ? `${session.subtopicName}` : session.categoryName}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-numeric">
            {session.subtopicName ? `${session.categoryName} · ` : ''}
            {session.difficulty} track · Question {currentIndex + 1} of {session.questions.length} · {answeredCount} answered
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono font-numeric text-sm font-semibold border ${
              isLowTime
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-[#0B1536] border-[#0B1536] text-white'
            }`}
            aria-live="polite"
            aria-label="Time remaining"
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            {String(minutes).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            Submit Exam
          </button>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Main Split: Question Panel + Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <p className="text-xs font-medium text-slate-500">
              Question {currentIndex + 1} · {currentQuestion.topic} · {currentQuestion.difficulty}
            </p>
            <button
              type="button"
              onClick={toggleFlag}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                flagged[currentQuestion.id]
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-[#0B1536]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              {flagged[currentQuestion.id] ? 'Flagged for review' : 'Flag question'}
            </button>
          </div>

          <h2 className="mt-6 text-lg sm:text-xl font-semibold text-[#0B1536] leading-snug">
            {currentQuestion.prompt}
          </h2>

          {currentQuestion.codeSnippet && (
            <pre className="mt-4 p-4 rounded-xl bg-[#0B1536] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
              <code>{currentQuestion.codeSnippet}</code>
            </pre>
          )}

          <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
            {currentQuestion.options.map((opt, idx) => {
              const selected = answers[currentQuestion.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => selectOption(idx)}
                  className={`w-full text-left flex items-start gap-3.5 p-4 rounded-xl border transition-colors ${
                    selected
                      ? 'border-[#6D28D9] bg-[#EDE9FE]/60 text-[#0B1536]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                      selected
                        ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {optionLabels[idx]}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-relaxed pt-0.5">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Prev / Next controls */}
          <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-[#0B1536] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>

            <button
              type="button"
              onClick={() =>
                setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }))
              }
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Clear choice
            </button>

            {currentIndex < session.questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(session.questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1536] hover:bg-[#1E326D] text-white text-sm font-semibold transition-colors"
              >
                Next
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
              >
                Review &amp; Submit
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {/* Navigator Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#0B1536]">Question Navigator</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-numeric">
              {answeredCount} answered · {unansweredCount} remaining
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {session.questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = typeof answers[q.id] === 'number';
              const isFlagged = Boolean(flagged[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
                  className={`relative h-10 rounded-lg font-mono font-numeric text-sm font-semibold border transition-colors ${
                    isCurrent
                      ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                      : isAnswered
                        ? 'bg-[#0B1536] border-[#0B1536] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span
                      className="block text-[9px] leading-none font-sans font-semibold text-amber-400 absolute bottom-0.5 left-0 right-0"
                      aria-hidden="true"
                    >
                      flag
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded bg-[#6D28D9] inline-block shrink-0" aria-hidden="true" />
              <span>Current question</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded bg-[#0B1536] inline-block shrink-0" aria-hidden="true" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded bg-slate-50 border border-slate-300 inline-block shrink-0" aria-hidden="true" />
              <span>Unanswered</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors"
          >
            Exit assessment without saving
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#070E24]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xl">
            <h3 id="submit-dialog-title" className="text-xl font-bold text-[#0B1536]">
              Submit your assessment?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed font-numeric">
              You have answered <strong>{answeredCount}</strong> out of{' '}
              <strong>{session.questions.length}</strong> questions.
              {unansweredCount > 0 && (
                <span>
                  {' '}
                  {unansweredCount} unanswered {unansweredCount === 1 ? 'question' : 'questions'} will be marked incorrect.
                </span>
              )}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Your answers are verified and scored on the server immediately after submission.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Continue Reviewing
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  autoSubmittedRef.current = true;
                  onSubmit(answers);
                }}
                className="px-5 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold"
              >
                {submitting ? 'Grading...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
