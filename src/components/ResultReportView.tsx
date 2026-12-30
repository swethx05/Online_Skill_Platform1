import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  Lock,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AiPerformanceAnalysis, AssessmentAttemptDetail, CategoryId } from '../../shared/types.ts';
import { api, ApiError } from '../lib/api.ts';
import { formatDateTime, formatDuration } from '../lib/format.tsx';
import { Breadcrumbs } from './Breadcrumbs.tsx';

interface ResultReportViewProps {
  attempt: AssessmentAttemptDetail;
  onAnalysisGenerated: (attemptId: string, analysis: AiPerformanceAnalysis) => void;
  onBack: () => void;
  onDashboard: () => void;
  onOpenCategory?: (categoryId: CategoryId) => void;
  onRetake?: () => void;
}

export function ResultReportView({
  attempt,
  onAnalysisGenerated,
  onBack,
  onDashboard,
  onOpenCategory,
  onRetake,
}: ResultReportViewProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAi = async () => {
    setAiError(null);
    setAnalyzing(true);
    try {
      const { analysis } = await api.analyzeAttempt(attempt.id);
      onAnalysisGenerated(attempt.id, analysis);
    } catch (err) {
      setAiError(
        err instanceof ApiError
          ? err.message
          : 'Unable to generate AI performance analysis right now.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const pieData = [
    { name: 'Correct / Passed', value: attempt.correctAnswers, color: '#047857' },
    { name: 'Incorrect / Failed', value: attempt.incorrectAnswers, color: '#BE123C' },
    ...(attempt.unansweredCount > 0
      ? [{ name: 'Unanswered', value: attempt.unansweredCount, color: '#94A3B8' }]
      : []),
  ].filter((d) => d.value > 0);

  const ai = attempt.aiAnalysis;
  const optionLabels = ['A', 'B', 'C', 'D'] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb & Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', onClick: onDashboard },
            ...(onOpenCategory
              ? [
                  {
                    label: attempt.categoryName,
                    onClick: () => onOpenCategory(attempt.categoryId),
                  },
                ]
              : [{ label: attempt.categoryName }]),
            ...(attempt.subtopicName ? [{ label: attempt.subtopicName }] : []),
            { label: 'Result Report' },
          ]}
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B1536] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back
          </button>

          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors"
            >
              {attempt.subtopicName
                ? 'Retake Topic Assessment'
                : attempt.type === 'coding'
                  ? 'Try Another Challenge'
                  : 'Take Another Assessment'}
            </button>
          )}
        </div>
      </div>

      {/* Result Summary Hero */}
      <section className="hero-gradient text-white rounded-2xl p-7 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-violet-200">
              {attempt.type === 'coding' ? 'Coding Evaluation Report' : 'MCQ Assessment Report'} · {attempt.difficulty} · Completed {formatDateTime(attempt.completedAt)}
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
              {attempt.subtopicName
                ? attempt.subtopicName
                : attempt.type === 'coding' && attempt.challengeTitle
                  ? attempt.challengeTitle
                  : attempt.categoryName}
            </h1>
            <p className="mt-2 text-sm text-slate-200">
              Main skill: <strong className="text-white">{attempt.categoryName}</strong>
              {attempt.subtopicName && (
                <>
                  {' '}· Subtopic: <strong className="text-white">{attempt.subtopicName}</strong>
                </>
              )}{' '}
              · Proficiency: <strong className="text-white">{attempt.proficiencyLevel}</strong> · Time:{' '}
              <span className="font-mono font-numeric">{formatDuration(attempt.timeSpentSeconds)}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-2 shrink-0">
            <span className="text-5xl sm:text-6xl font-bold font-numeric tracking-tight">
              {attempt.percentage}%
            </span>
            <span className="text-sm text-violet-200 font-mono font-numeric">
              ({attempt.correctAnswers}/{attempt.totalQuestions})
            </span>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {attempt.type === 'coding' ? 'Total test cases' : 'Total questions'}
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">
            {attempt.totalQuestions}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {attempt.type === 'coding' ? 'Passed tests' : 'Correct answers'}
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-700 font-numeric">
            {attempt.correctAnswers}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {attempt.type === 'coding' ? 'Failed tests' : 'Incorrect answers'}
          </p>
          <p className="mt-2 text-3xl font-bold text-rose-700 font-numeric">
            {attempt.incorrectAnswers}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Proficiency level</p>
          <p className="mt-2 text-2xl font-bold text-[#6D28D9]">
            {attempt.proficiencyLevel}
          </p>
        </div>
      </section>

      {/* Performance Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#0B1536]">Accuracy Distribution</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ratio of {attempt.type === 'coding' ? 'passed to failed tests' : 'correct, incorrect, and unanswered items'}
          </p>
          <div className="h-[220px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={2}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-600 mt-2">
            {pieData.map((entry) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 font-numeric">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                {entry.name}: <strong>{entry.value}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#0B1536]">Topic Accuracy Breakdown</h2>
          <p className="text-xs text-slate-500 mt-0.5">Percentage accuracy grouped by concept</p>
          <div className="h-[250px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attempt.topicBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="topic"
                  width={130}
                  tick={{ fill: '#334155', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  formatter={(value: unknown, _n: unknown, props: { payload?: { correct?: number; total?: number } }) => [
                    `${String(value)}% (${props.payload?.correct ?? 0}/${props.payload?.total ?? 0})`,
                    'Accuracy',
                  ]}
                />
                <Bar dataKey="percentage" fill="#6D28D9" radius={[0, 6, 6, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Gemini AI Performance Analysis Section */}
      <section className="bg-white border border-[#6D28D9]/25 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-[#0B1536] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#6D28D9]" aria-hidden="true" />
              Gemini AI Performance Analysis
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Grounded strictly in your verified score ({attempt.correctAnswers}/{attempt.totalQuestions}, {attempt.percentage}%) and actual responses.
            </p>
          </div>

          {!ai && (
            <button
              type="button"
              disabled={analyzing}
              onClick={handleGenerateAi}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {analyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              )}
              {analyzing ? 'Analyzing results...' : 'Generate AI Analysis'}
            </button>
          )}
        </div>

        {aiError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{aiError}</span>
          </div>
        )}

        {!ai && !analyzing && (
          <p className="text-sm text-slate-600 leading-relaxed">
            Click <strong>Generate AI Analysis</strong> to receive a personalized breakdown of your strong skill areas, weak areas, topics to revise, and concrete next practice steps generated securely on the server.
          </p>
        )}

        {ai && (
          <div className="space-y-6">
            <div className="rounded-xl bg-[#F6F8FC] border border-slate-200 p-5">
              <h3 className="text-xs font-semibold text-[#5B21B6] mb-1.5">Performance Summary</h3>
              <p className="text-sm text-[#0B1536] leading-relaxed">{ai.summary}</p>
              <p className="mt-2 text-[11px] text-slate-500">
                Generated {formatDateTime(ai.generatedAt)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
                <h3 className="text-sm font-semibold text-emerald-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  Strong Skill Areas
                </h3>
                {ai.strongAreas.length > 0 ? (
                  <ul className="mt-3 space-y-2 text-sm text-emerald-950">
                    {ai.strongAreas.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs text-emerald-900/80">
                    No mastered topics recorded on this attempt yet—focus on fundamentals first.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5">
                <h3 className="text-sm font-semibold text-rose-900 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4" aria-hidden="true" />
                  Weak Skill Areas
                </h3>
                {ai.weakAreas.length > 0 ? (
                  <ul className="mt-3 space-y-2 text-sm text-rose-950">
                    {ai.weakAreas.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs text-rose-900/80">
                    No weak areas flagged on this attempt—excellent accuracy!
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="border border-slate-200 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[#0B1536] flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  Topics to Improve
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700 leading-relaxed">
                  {ai.topicsToImprove.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-slate-200 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[#0B1536] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  Learning Recommendations
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700 leading-relaxed">
                  {ai.learningRecommendations.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-slate-200 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[#0B1536] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  Suggested Practice Topics
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700 leading-relaxed">
                  {ai.suggestedPracticeTopics.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Detailed Answer Review (MCQ) */}
      {attempt.type === 'mcq' && attempt.mcqReview && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0B1536]">Question-by-Question Review</h2>
          <div className="space-y-3">
            {attempt.mcqReview.map((q, idx) => (
              <article
                key={q.questionId}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <p className="text-xs text-slate-500 font-numeric">
                    Q{idx + 1} · {q.topic} · {q.difficulty}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      q.isCorrect
                        ? 'text-emerald-700'
                        : q.selectedIndex === null
                          ? 'text-slate-600'
                          : 'text-rose-700'
                    }`}
                  >
                    {q.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                    )}
                    {q.isCorrect
                      ? 'Correct'
                      : q.selectedIndex === null
                        ? 'Unanswered'
                        : 'Incorrect'}
                  </span>
                </div>

                <h3 className="mt-3.5 text-sm sm:text-base font-semibold text-[#0B1536]">
                  {q.prompt}
                </h3>

                {q.codeSnippet && (
                  <pre className="mt-3 p-3.5 rounded-lg bg-[#0B1536] text-slate-100 font-mono text-xs overflow-x-auto">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === q.correctIndex;
                    const isSelectedWrong = optIdx === q.selectedIndex && !q.isCorrect;
                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-lg border flex items-start gap-2 ${
                          isCorrectOpt
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : isSelectedWrong
                              ? 'bg-rose-50 border-rose-200 text-rose-950'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="font-mono font-semibold shrink-0">{optionLabels[optIdx]}.</span>
                        <span>
                          {opt}
                          {isCorrectOpt && <strong className="ml-1.5">(Answer)</strong>}
                          {isSelectedWrong && <strong className="ml-1.5">(Your choice)</strong>}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3.5 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-[#0B1536]">Explanation:</strong> {q.explanation}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Coding Submission Review */}
      {attempt.type === 'coding' && attempt.codingSubmission && (
        <section className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-[#0B1536]">Test Case Results</h2>
              <span className="text-xs font-mono text-slate-600">
                Time {attempt.codingSubmission.evaluation.timeComplexity} · Space {attempt.codingSubmission.evaluation.spaceComplexity}
              </span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {attempt.codingSubmission.evaluation.feedback}
            </p>

            <div className="space-y-2.5">
              {attempt.codingSubmission.evaluation.testResults.map((tr) => (
                <div
                  key={tr.testId}
                  className={`rounded-xl border p-4 text-xs ${
                    tr.passed
                      ? 'border-emerald-200 bg-emerald-50/60'
                      : 'border-rose-200 bg-rose-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className="text-[#0B1536] inline-flex items-center gap-1.5">
                      {tr.visibility === 'hidden' && (
                        <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      )}
                      {tr.label} ({tr.visibility === 'hidden' ? 'Hidden' : 'Sample'})
                    </span>
                    <span className={tr.passed ? 'text-emerald-800' : 'text-rose-800'}>
                      {tr.passed ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-slate-700">
                    Output check: <strong>{tr.predictedOutput}</strong>
                  </p>
                  <p className="mt-1 text-slate-600">{tr.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0B1536] rounded-2xl overflow-hidden border border-[#1E326D]">
            <div className="px-5 py-3 border-b border-white/10 text-xs text-slate-300 font-medium">
              Submitted {attempt.codingSubmission.language.toUpperCase()} Source Code
            </div>
            <pre className="p-5 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto leading-relaxed">
              <code>{attempt.codingSubmission.sourceCode}</code>
            </pre>
          </div>
        </section>
      )}
    </div>
  );
}
