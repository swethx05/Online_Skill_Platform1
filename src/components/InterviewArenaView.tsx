import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  Difficulty,
  InterviewSessionDetail,
  InterviewSessionSummary,
  InterviewTopicId,
  InterviewTopicMeta,
} from '../../shared/types.ts';
import { api, ApiError } from '../lib/api.ts';
import { formatDate } from '../lib/format.tsx';

interface InterviewArenaViewProps {
  onOpenRoadmap: () => void;
}

const GROUPS: InterviewTopicMeta['group'][] = ['Programming', 'Core CS', 'Placement Skills'];
const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export function InterviewArenaView({ onOpenRoadmap }: InterviewArenaViewProps) {
  const [topics, setTopics] = useState<InterviewTopicMeta[]>([]);
  const [sessions, setSessions] = useState<InterviewSessionSummary[]>([]);
  const [activeSession, setActiveSession] = useState<InterviewSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Picker settings
  const [selectedTopicId, setSelectedTopicId] = useState<InterviewTopicId>('java');
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate');
  const [mode, setMode] = useState<'mixed' | 'conceptual' | 'coding'>('mixed');
  const [totalTurns, setTotalTurns] = useState<number>(4);
  const [starting, setStarting] = useState(false);

  // Active turn inputs
  const [answerDraft, setAnswerDraft] = useState('');
  const [codeDraft, setCodeDraft] = useState('');
  const [submittingTurn, setSubmittingTurn] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const loadArena = async () => {
    setLoading(true);
    setError(null);
    try {
      const [topicRes, sessRes] = await Promise.all([
        api.interviewTopics(),
        api.interviewSessions(),
      ]);
      setTopics(topicRes.topics);
      setSessions(sessRes.sessions);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load Interview Arena.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadArena();
  }, []);

  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];

  useEffect(() => {
    if (!activeSession) return;
    const latestTurn = activeSession.turns[activeSession.turns.length - 1];
    if (latestTurn && !latestTurn.evaluation) {
      setAnswerDraft('');
      setCodeDraft(latestTurn.starterCode ?? '');
    }
  }, [activeSession?.id, activeSession?.turns.length]);

  const handleStart = async () => {
    if (!selectedTopic) return;
    setStarting(true);
    setError(null);
    try {
      const effectiveMode = selectedTopic.supportsCoding ? mode : 'conceptual';
      const { session } = await api.startInterview({
        topicId: selectedTopic.id,
        difficulty,
        mode: effectiveMode,
        totalTurns,
      });
      setActiveSession(session);
      setSessions((prev) => [
        {
          id: session.id,
          topicId: session.topicId,
          topicName: session.topicName,
          initialDifficulty: session.initialDifficulty,
          currentDifficulty: session.currentDifficulty,
          mode: session.mode,
          turnsAnswered: session.turnsAnswered,
          totalTurns: session.totalTurns,
          status: session.status,
          startedAt: session.startedAt,
          overallReadiness: session.overallReadiness,
        },
        ...prev,
      ]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to start interview session.');
    } finally {
      setStarting(false);
    }
  };

  const handleOpenSession = async (id: string) => {
    setError(null);
    setLoading(true);
    try {
      const { session } = await api.interviewSessionDetail(id);
      setActiveSession(session);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to open interview session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!activeSession) return;
    setSubmittingTurn(true);
    setError(null);
    try {
      const currentTurn = activeSession.turns[activeSession.turns.length - 1];
      const { session } = await api.submitInterviewAnswer(
        activeSession.id,
        answerDraft,
        currentTurn?.questionType === 'coding' ? codeDraft : undefined
      );
      setActiveSession(session);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === session.id
            ? {
                ...s,
                currentDifficulty: session.currentDifficulty,
                turnsAnswered: session.turnsAnswered,
              }
            : s
        )
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to evaluate your answer.');
    } finally {
      setSubmittingTurn(false);
    }
  };

  const handleFinish = async () => {
    if (!activeSession) return;
    setFinishing(true);
    setError(null);
    try {
      const { session } = await api.finishInterview(activeSession.id);
      setActiveSession(session);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === session.id
            ? {
                ...s,
                status: 'completed',
                completedAt: session.completedAt,
                overallReadiness: session.overallReadiness,
              }
            : s
        )
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to generate readiness report.');
    } finally {
      setFinishing(false);
    }
  };

  if (loading && topics.length === 0) {
    return (
      <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <p className="text-sm font-medium">Loading Interview Arena...</p>
      </div>
    );
  }

  // --- Active Interview Session / Report ---
  if (activeSession) {
    const report = activeSession.report;
    const latestTurn = activeSession.turns[activeSession.turns.length - 1];
    const awaitingAnswer = activeSession.status === 'active' && latestTurn && !latestTurn.evaluation;
    const canFinish = activeSession.turnsAnswered >= 1 && activeSession.status === 'active';

    const reportChartData = report
      ? [
          { metric: 'Technical', score: report.technicalKnowledge },
          { metric: 'Conceptual', score: report.conceptualUnderstanding },
          { metric: 'Problem Solving', score: report.problemSolvingAbility },
          { metric: 'Clarity', score: report.answerClarity },
          ...(report.codingAccuracy !== null
            ? [{ metric: 'Coding', score: report.codingAccuracy }]
            : []),
        ]
      : [];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveSession(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1536]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Interview Arena
          </button>

          <span className="text-xs font-medium text-slate-500 font-numeric">
            {activeSession.turnsAnswered}/{activeSession.totalTurns} questions answered · Difficulty:{' '}
            <strong className="text-[#0B1536]">{activeSession.currentDifficulty}</strong>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Session Header */}
        <section className="rounded-2xl hero-gradient text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-violet-200">
              AI Technical Interviewer · {activeSession.mode} mode
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold">{activeSession.topicName}</h1>
            <p className="mt-1.5 text-xs text-slate-200">
              Started at {activeSession.initialDifficulty} · Adapts dynamically based on your evaluated answers
            </p>
          </div>

          {canFinish && (
            <button
              type="button"
              disabled={finishing}
              onClick={() => void handleFinish()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#0B1536] hover:bg-violet-50 disabled:opacity-60 text-xs font-semibold transition-colors shrink-0"
            >
              {finishing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Award className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
              )}
              Generate Readiness Report
            </button>
          )}
        </section>

        {/* Interview Readiness Report */}
        {report && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#0B1536] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#6D28D9]" aria-hidden="true" />
                  Interview Readiness Report
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Computed directly from your {activeSession.turnsAnswered} evaluated interview turns
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-500">Overall Readiness</p>
                <p className="text-3xl font-bold text-[#6D28D9] font-numeric">
                  {report.overallReadiness}%
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{report.summary}</p>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportChartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fill: '#475569', fontSize: 12 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                  <Bar dataKey="score" fill="#6D28D9" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                <h3 className="text-xs font-semibold text-emerald-900 mb-2">Demonstrated Strengths</h3>
                <ul className="space-y-1.5 text-xs text-emerald-950">
                  {report.strengths.length > 0 ? (
                    report.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{s}</span>
                      </li>
                    ))
                  ) : (
                    <li>Complete more turns to highlight consistent strengths.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl bg-violet-50/70 border border-violet-200 p-4">
                <h3 className="text-xs font-semibold text-[#5B21B6] mb-2">Recommended Preparation Topics</h3>
                <ul className="space-y-1.5 text-xs text-slate-800">
                  {report.recommendedTopics.map((t, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-[#6D28D9] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenRoadmap}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Update My Revision Roadmap
              </button>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#0B1536] text-xs font-semibold"
              >
                Start Another Mock Interview
              </button>
            </div>
          </section>
        )}

        {/* Turn History */}
        <div className="space-y-5">
          {activeSession.turns.map((turn) => (
            <article
              key={turn.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#6D28D9]">
                  Question {turn.turnNumber} ·{' '}
                  {turn.questionType === 'coding'
                    ? `Coding (${turn.language ?? 'python'})`
                    : turn.questionType === 'scenario'
                      ? 'Scenario'
                      : 'Conceptual'}
                  {turn.isFollowUp ? ' · Follow-up' : ''}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                  {turn.difficulty}
                </span>
              </div>

              <p className="text-base font-semibold text-[#0B1536] leading-relaxed">
                {turn.question}
              </p>

              {turn.evaluation ? (
                <div className="space-y-4 pt-2">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Your Answer</p>
                    <p className="whitespace-pre-wrap">{turn.studentAnswer}</p>
                    {turn.studentCode && (
                      <pre className="mt-3 p-3 rounded-lg bg-[#0B1536] text-slate-100 text-xs font-mono overflow-x-auto">
                        {turn.studentCode}
                      </pre>
                    )}
                  </div>

                  <div className="rounded-xl bg-violet-50/55 border border-violet-200 p-4 space-y-3">
                    <div className="flex flex-wrap gap-3 text-xs font-numeric">
                      <span className="px-2.5 py-1 rounded-md bg-white border border-violet-200 text-[#0B1536] font-semibold">
                        Correctness: {turn.evaluation.correctnessScore}%
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white border border-violet-200 text-[#0B1536] font-semibold">
                        Clarity: {turn.evaluation.clarityScore}%
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white border border-violet-200 text-[#0B1536] font-semibold">
                        Concepts: {turn.evaluation.conceptualScore}%
                      </span>
                      {turn.evaluation.codingAccuracyScore !== null && (
                        <span className="px-2.5 py-1 rounded-md bg-white border border-violet-200 text-[#6D28D9] font-semibold">
                          Coding: {turn.evaluation.codingAccuracyScore}%
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {turn.evaluation.feedback}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {turn.evaluation.strengths.length > 0 && (
                        <div>
                          <p className="font-semibold text-emerald-800 mb-1">Strengths</p>
                          <ul className="space-y-1 text-slate-700">
                            {turn.evaluation.strengths.map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {turn.evaluation.improvements.length > 0 && (
                        <div>
                          <p className="font-semibold text-amber-800 mb-1">Improvements</p>
                          <ul className="space-y-1 text-slate-700">
                            {turn.evaluation.improvements.map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : awaitingAnswer ? (
                <div className="space-y-4 pt-2">
                  <div>
                    <label
                      htmlFor={`interview-answer-${turn.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Your Answer / Explanation
                    </label>
                    <textarea
                      id={`interview-answer-${turn.id}`}
                      rows={4}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      placeholder="Explain your reasoning clearly, mentioning edge cases or trade-offs where helpful..."
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
                    />
                  </div>

                  {turn.questionType === 'coding' && (
                    <div>
                      <label
                        htmlFor={`interview-code-${turn.id}`}
                        className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5"
                      >
                        <Code2 className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
                        Code Solution ({turn.language ?? 'python'})
                      </label>
                      <textarea
                        id={`interview-code-${turn.id}`}
                        rows={9}
                        value={codeDraft}
                        onChange={(e) => setCodeDraft(e.target.value)}
                        spellCheck={false}
                        className="w-full rounded-xl border border-slate-700 bg-[#0B1536] text-slate-100 px-4 py-3 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/50"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Gemini will evaluate correctness, clarity, and concepts and adapt the next question.
                    </span>
                    <button
                      type="button"
                      disabled={submittingTurn || (answerDraft.trim().length < 3 && codeDraft.trim().length < 3)}
                      onClick={() => void handleSubmitAnswer()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold"
                    >
                      {submittingTurn ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Analyzing Answer...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          Submit Answer
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    );
  }

  // --- Arena Picker View ---
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="rounded-2xl hero-gradient text-white p-7 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
          Modules 5 &amp; 6 · Adaptive Mock Interviews
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
          Interview Arena &amp; AI Technical Interviewer
        </h1>
        <p className="mt-2.5 text-sm text-slate-200 max-w-2xl leading-relaxed">
          Practice realistic placement questions across 11 core subjects and three difficulty tiers. Receive live feedback on correctness, clarity, conceptual depth, and coding accuracy with adaptive follow-up questions.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Topic Selector */}
        <div className="lg:col-span-2 space-y-6">
          {GROUPS.map((group) => {
            const items = topics.filter((t) => t.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <h2 className="text-sm font-bold text-[#0B1536] uppercase tracking-wide mb-3">
                  {group}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((topic) => {
                    const active = selectedTopic?.id === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedTopicId(topic.id)}
                        className={`text-left rounded-xl border p-4 transition-all ${
                          active
                            ? 'bg-[#EDE9FE]/60 border-[#6D28D9] ring-1 ring-[#6D28D9]'
                            : 'bg-white border-slate-200 hover:border-[#6D28D9]/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-bold text-[#0B1536]">{topic.name}</span>
                          {topic.supportsCoding && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5B21B6] bg-[#EDE9FE] px-2 py-0.5 rounded-full">
                              <Code2 className="w-3 h-3" aria-hidden="true" />
                              Coding
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {topic.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Launch Configuration Panel */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#6D28D9]">Selected Track</p>
              <h3 className="text-xl font-bold text-[#0B1536] mt-0.5">
                {selectedTopic?.name ?? 'Choose a topic'}
              </h3>
              {selectedTopic && (
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {selectedTopic.sampleFocus[difficulty]}
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Starting Difficulty</p>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                      difficulty === d
                        ? 'bg-white text-[#0B1536] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B1536]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {selectedTopic?.supportsCoding && (
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Interview Style</p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['mixed', 'conceptual', 'coding'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`py-2 text-xs font-semibold rounded-md capitalize transition-colors ${
                        mode === m
                          ? 'bg-white text-[#0B1536] shadow-sm'
                          : 'text-slate-600 hover:text-[#0B1536]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Questions in Session</p>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {[3, 4, 5, 6].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setTotalTurns(cnt)}
                    className={`py-1.5 text-xs font-semibold font-numeric rounded-md transition-colors ${
                      totalTurns === cnt
                        ? 'bg-white text-[#0B1536] shadow-sm'
                        : 'text-slate-600 hover:text-[#0B1536]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={starting || !selectedTopic}
              onClick={() => void handleStart()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold transition-colors"
            >
              {starting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Preparing Interviewer...
                </>
              ) : (
                <>
                  <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                  Start AI Interview
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Past Mock Interview Sessions */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#0B1536] mb-1">Past Interview Sessions</h2>
        <p className="text-xs text-slate-500 mb-4">
          Resume an active interview or open any completed readiness report
        </p>

        {sessions.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No interview sessions yet. Choose any topic above to launch your first AI technical interview.
          </p>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => void handleOpenSession(s.id)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-[#6D28D9]/40 bg-slate-50/50 hover:bg-violet-50/30 px-4 py-3.5 flex items-center justify-between gap-4 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0B1536]">
                    {s.topicName} · {s.initialDifficulty} ({s.mode})
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDate(s.startedAt)} · {s.turnsAnswered}/{s.totalTurns} answered ·{' '}
                    <span className={s.status === 'completed' ? 'text-emerald-700 font-medium' : 'text-[#6D28D9] font-medium'}>
                      {s.status === 'completed' ? 'Completed' : 'In Progress'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {s.overallReadiness !== null && (
                    <span className="text-sm font-bold text-[#6D28D9] font-numeric">
                      {s.overallReadiness}% ready
                    </span>
                  )}
                  <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
