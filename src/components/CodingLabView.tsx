import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type {
  AssessmentAttemptDetail,
  CodingChallengePublic,
  CodingEvaluationResult,
  CodingLanguage,
} from '../../shared/types.ts';
import { api, ApiError } from '../lib/api.ts';

interface CodingLabViewProps {
  challenges: CodingChallengePublic[];
  initialChallengeId?: string;
  initialLanguage?: CodingLanguage;
  onSubmissionComplete: (attempt: AssessmentAttemptDetail) => void;
}

const LANGUAGES: { id: CodingLanguage; label: string }[] = [
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
];

export function CodingLabView({
  challenges,
  initialChallengeId,
  initialLanguage,
  onSubmissionComplete,
}: CodingLabViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialChallengeId ?? challenges[0]?.id ?? ''
  );
  const [language, setLanguage] = useState<CodingLanguage>(initialLanguage ?? 'python');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>({});
  const [runningSample, setRunningSample] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sampleResult, setSampleResult] = useState<CodingEvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (initialChallengeId) {
      setSelectedId(initialChallengeId);
    }
  }, [initialChallengeId]);

  useEffect(() => {
    if (initialLanguage) {
      setLanguage(initialLanguage);
    }
  }, [initialLanguage]);

  const activeChallenge = challenges.find((c) => c.id === selectedId) ?? challenges[0];

  useEffect(() => {
    startedAtRef.current = Date.now();
    setSampleResult(null);
    setError(null);
  }, [selectedId, language]);

  if (!activeChallenge) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-600">
        No coding challenges are currently available.
      </div>
    );
  }

  const editorKey = `${activeChallenge.id}:${language}`;
  const code = codeByKey[editorKey] ?? activeChallenge.starterCode[language];
  const lineCount = Math.max(12, code.split('\n').length);

  const setCode = (next: string) => {
    setCodeByKey((prev) => ({ ...prev, [editorKey]: next }));
  };

  const handleResetCode = () => {
    setCodeByKey((prev) => ({ ...prev, [editorKey]: activeChallenge.starterCode[language] }));
    setSampleResult(null);
    setError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${code.substring(0, start)}    ${code.substring(end)}`;
      setCode(updated);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleRunSamples = async () => {
    setError(null);
    setRunningSample(true);
    try {
      const { evaluation } = await api.runCodingSample(activeChallenge.id, language, code);
      setSampleResult(evaluation);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to evaluate sample test cases.');
    } finally {
      setRunningSample(false);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    try {
      const { result } = await api.submitCoding(
        activeChallenge.id,
        language,
        code,
        elapsedSeconds
      );
      onSubmissionComplete(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to submit coding solution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1536] tracking-tight flex items-center gap-2.5">
            <Code2 className="w-7 h-7 text-[#6D28D9]" aria-hidden="true" />
            Coding Assessment Lab
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Solve algorithmic problems in C, C++, Java, or Python. Submitted code is checked through isolated server-side static tracing against public and hidden test cases without executing untrusted binaries on the host.
          </p>
        </div>

        {/* Challenge Selector */}
        <div className="flex flex-wrap gap-1.5">
          {challenges.map((c) => {
            const active = c.id === activeChallenge.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0B1536] border-[#0B1536] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                {c.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Problem Statement */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {activeChallenge.category} · {activeChallenge.difficulty} · {activeChallenge.sampleTestCases.length} sample + {activeChallenge.hiddenTestCaseCount} hidden tests
            </p>
            <h2 className="mt-1.5 text-xl font-bold text-[#0B1536]">{activeChallenge.title}</h2>
            <p className="mt-3 text-sm text-slate-700 leading-relaxed">
              {activeChallenge.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <h3 className="text-xs font-semibold text-[#0B1536]">Input Format</h3>
              <pre className="mt-1.5 text-xs text-slate-600 font-mono whitespace-pre-wrap leading-relaxed">
                {activeChallenge.inputFormat}
              </pre>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[#0B1536]">Output Format</h3>
              <pre className="mt-1.5 text-xs text-slate-600 font-mono whitespace-pre-wrap leading-relaxed">
                {activeChallenge.outputFormat}
              </pre>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-[#0B1536]">Constraints</h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 font-mono">
              {activeChallenge.constraints.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-semibold text-[#0B1536]">Sample Test Cases</h3>
            {activeChallenge.sampleTestCases.map((tc) => (
              <div key={tc.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                <p className="text-[11px] font-semibold text-slate-500">{tc.label}</p>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <span className="block text-[10px] font-sans font-medium text-slate-500 mb-1">
                      Input
                    </span>
                    <pre className="text-[#0B1536] whitespace-pre-wrap">{tc.input}</pre>
                  </div>
                  <div>
                    <span className="block text-[10px] font-sans font-medium text-slate-500 mb-1">
                      Expected Output
                    </span>
                    <pre className="text-[#047857] font-semibold whitespace-pre-wrap">
                      {tc.expectedOutput}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
            <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              {activeChallenge.hiddenTestCaseCount} hidden server-side test cases remain sealed until final submission.
            </p>
          </div>
        </section>

        {/* Right: Code Editor + Output */}
        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-[#1E326D] bg-[#0B1536]">
            {/* Editor Toolbar */}
            <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 bg-white/10 rounded-lg" role="tablist">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    role="tab"
                    aria-selected={language === lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                      language === lang.id
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleResetCode}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset starter
              </button>
            </div>

            {/* Monospace Code Area with line numbers */}
            <div className="flex max-h-[430px] overflow-auto">
              <div
                aria-hidden="true"
                className="select-none py-4 px-3 text-right font-mono text-xs leading-6 text-slate-500 bg-[#070E24] border-r border-white/10 min-w-[44px]"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                aria-label={`${language} code editor`}
                spellCheck={false}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={Math.max(15, lineCount)}
                className="flex-1 w-full bg-[#0B1536] text-slate-100 font-mono text-xs sm:text-sm leading-6 p-4 resize-y focus:outline-none"
              />
            </div>

            {/* Actions Footer */}
            <div className="px-4 py-3 border-t border-white/10 bg-[#070E24] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                Server-side static trace · Never runs untrusted code on host
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={runningSample || submitting}
                  onClick={handleRunSamples}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {runningSample ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {runningSample ? 'Checking...' : 'Run Sample Tests'}
                </button>
                <button
                  type="button"
                  disabled={runningSample || submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {submitting ? 'Evaluating All Tests...' : 'Submit Solution'}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {sampleResult && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  {sampleResult.passedCount === sampleResult.totalCount && sampleResult.syntaxValid ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
                  )}
                  <h3 className="text-sm font-bold text-[#0B1536] font-numeric">
                    Sample Tests: {sampleResult.passedCount}/{sampleResult.totalCount} passed
                  </h3>
                </div>
                <span className="text-xs text-slate-500 font-mono">
                  Time {sampleResult.timeComplexity} · Space {sampleResult.spaceComplexity}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{sampleResult.feedback}</p>

              <div className="space-y-2.5">
                {sampleResult.testResults.map((tr) => (
                  <div
                    key={tr.testId}
                    className={`rounded-xl border p-3.5 text-xs ${
                      tr.passed
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-rose-200 bg-rose-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[#0B1536]">{tr.label}</span>
                      <span className={tr.passed ? 'text-emerald-800' : 'text-rose-800'}>
                        {tr.passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-slate-700">
                      Predicted output: <strong>{tr.predictedOutput}</strong>
                      {tr.expectedOutput !== undefined && ` · Expected: ${tr.expectedOutput}`}
                    </p>
                    <p className="mt-1 text-slate-600">{tr.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
