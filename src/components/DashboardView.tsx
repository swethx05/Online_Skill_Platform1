import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Clock,
  Code2,
  Flame,
  Loader2,
  MessageSquareText,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CategoryId,
  DashboardData,
  Difficulty,
  RetentionAnalyticsData,
} from '../../shared/types.ts';
import { CategoryIcon, formatDate } from '../lib/format.tsx';

interface DashboardViewProps {
  data: DashboardData;
  retention: RetentionAnalyticsData | null;
  startingRevision: boolean;
  onStartMcq: (categoryId: CategoryId, difficulty: Difficulty) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onOpenAssessments: () => void;
  onOpenCoding: () => void;
  onOpenHistory: () => void;
  onOpenRetention: () => void;
  onOpenInterviews: () => void;
  onOpenRoadmap: () => void;
  onStartRevision: () => void;
  onViewReport: (attemptId: string) => void;
}

export function DashboardView({
  data,
  retention,
  startingRevision,
  onStartMcq,
  onSelectCategory,
  onOpenAssessments,
  onOpenCoding,
  onOpenHistory,
  onOpenRetention,
  onOpenInterviews,
  onOpenRoadmap,
  onStartRevision,
  onViewReport,
}: DashboardViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [quickDifficulty, setQuickDifficulty] = useState<Difficulty>('Intermediate');
  const firstName = data.user.fullName.split(' ')[0] || data.user.fullName;

  const progressChartData = data.categoryProgress.map((item) => ({
    name: item.shortName,
    fullName: item.categoryName,
    score: item.averageScore ?? 0,
    attempts: item.attempts,
  }));

  const hasAttempts = data.totalCompleted > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl hero-gradient text-white p-7 sm:p-10">
        {!heroImgFailed && (
          <img
            src="/src/assets/images/skillnova_hero_banner_1798608844363.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#070E24]/95 via-[#0B1536]/80 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm text-violet-200 font-medium">Student Assessment Workspace</p>
            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-balance">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Select any skill track for a 10-question timed MCQ exam, practice C, C++, Java, and Python coding problems, and review personalized Gemini analysis after every attempt.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAssessments}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Quick Start Assessment
            </button>
            <button
              type="button"
              onClick={onOpenCoding}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              Open Coding Lab
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section aria-label="Performance overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Assessments completed</p>
          <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">
            {data.totalCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across MCQ &amp; coding</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average score</p>
          <p className="mt-2 text-3xl font-bold text-[#6D28D9] font-numeric">
            {hasAttempts ? `${data.averagePercentage}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Server-verified mean</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Highest score</p>
          <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">
            {hasAttempts ? `${data.bestPercentage}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Personal best attempt</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Coding submissions</p>
          <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">
            {data.codingCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-500">C, C++, Java &amp; Python</p>
        </div>
      </section>

      {/* SkillDecay Predictor Alert Banner (Module 3) */}
      {retention && retention.dueForRevisionCount > 0 && (
        <section className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-violet-50 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0B1536]">
                {retention.dueForRevisionCount}{' '}
                {retention.dueForRevisionCount === 1 ? 'topic is' : 'topics are'} recommended for a quick revision check
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Priority:{' '}
                {retention.dueForRevision
                  .slice(0, 3)
                  .map((t) => `${t.subtopicName ?? t.categoryName} (${t.daysSinceLastPractice}d gap)`)
                  .join(', ')}
                . This is an estimated revision cue based on score history and practice gap — never an automatic failure.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={startingRevision}
              onClick={onStartRevision}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {startingRevision ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Test Your Retained Knowledge
            </button>
            <button
              type="button"
              onClick={onOpenRetention}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-[#0B1536] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              View Details
            </button>
          </div>
        </section>
      )}

      {/* Module 9: Streaks, SkillDecay, Interview Arena & Roadmap Hub */}
      <section aria-label="Retention and interview readiness">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* My Learning Streak */}
          <button
            type="button"
            onClick={onOpenRetention}
            className="text-left bg-white border border-slate-200 hover:border-[#6D28D9]/40 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-[#5B21B6] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                My Learning Streak
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0B1536] font-numeric">
                {retention?.learningStreak.currentStreak ?? 0}{' '}
                <span className="text-xs font-medium text-slate-500">days</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Best {retention?.learningStreak.longestStreak ?? 0}d ·{' '}
                {retention && retention.learningStreak.totalAttemptedQuestions > 0
                  ? `${retention.learningStreak.overallAccuracy}% accuracy`
                  : 'Complete a quiz to start'}
              </p>
            </div>
          </button>

          {/* My Login Streak */}
          <button
            type="button"
            onClick={onOpenRetention}
            className="text-left bg-white border border-slate-200 hover:border-[#6D28D9]/40 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-[#0B1536] flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                My Login Streak
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0B1536] font-numeric">
                {retention?.loginStreak.currentStreak ?? 0}{' '}
                <span className="text-xs font-medium text-slate-500">days</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Best {retention?.loginStreak.longestStreak ?? 0}d · Monthly calendar
              </p>
            </div>
          </button>

          {/* Interview Arena & AI Interviewer */}
          <button
            type="button"
            onClick={onOpenInterviews}
            className="text-left bg-white border border-slate-200 hover:border-[#6D28D9]/40 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-[#0B1536] flex items-center gap-1.5">
                <MessageSquareText className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                Interview Arena
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-bold text-[#0B1536]">AI Interviewer</p>
              <p className="text-[11px] text-slate-500 mt-1">
                11 subjects · Adaptive Q&amp;A &amp; coding
              </p>
            </div>
          </button>

          {/* Personalized Revision Roadmap */}
          <button
            type="button"
            onClick={onOpenRoadmap}
            className="text-left bg-white border border-slate-200 hover:border-[#6D28D9]/40 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-[#0B1536] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                Revision Roadmap
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-bold text-[#0B1536]">
                {retention?.overallRetentionIndicator !== null && retention?.overallRetentionIndicator !== undefined
                  ? `${retention.overallRetentionIndicator}% Est. Retention`
                  : '7-Day Plan'}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Notes, practice &amp; weekly tracker
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Charts + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-[#0B1536] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                Skill Progress by Category
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Average percentage across completed assessments in each track
              </p>
            </div>
            {!hasAttempts && (
              <span className="text-xs text-slate-500">Complete an assessment to populate bars</span>
            )}
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressChartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                    color: '#0B1536',
                  }}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { fullName?: string; attempts?: number } }) => [
                    `${String(value)}% (${props.payload?.attempts ?? 0} attempts)`,
                    props.payload?.fullName ?? 'Score',
                  ]}
                />
                <Bar dataKey="score" fill="#6D28D9" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-[#0B1536] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                Score Trend
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Last 12 attempts</p>
            </div>
          </div>

          {data.timeline.length >= 2 ? (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.timeline} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown, _n: unknown, props: { payload?: { categoryName?: string } }) => [
                      `${String(value)}%`,
                      props.payload?.categoryName ?? 'Assessment',
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#0B1536"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#6D28D9', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#6D28D9' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <p className="text-sm font-medium text-[#0B1536]">Not enough trend data yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                Complete at least two assessments to see your score progression curve.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Recent Assessments */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1536]">Recent Assessment Scores</h2>
            <p className="text-xs text-slate-500 mt-0.5">Open any row to review answers and AI recommendations</p>
          </div>
          {hasAttempts && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95] whitespace-nowrap"
            >
              View full history
            </button>
          )}
        </div>

        {data.recentAttempts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0B1536]">No completed assessments yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Start your first MCQ assessment below or open the Coding Lab.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="text-left font-medium px-6 py-3">Assessment</th>
                  <th className="text-left font-medium px-4 py-3">Format &amp; Level</th>
                  <th className="text-right font-medium px-4 py-3">Score</th>
                  <th className="text-left font-medium px-4 py-3">Proficiency</th>
                  <th className="text-left font-medium px-4 py-3">Date</th>
                  <th className="text-right font-medium px-6 py-3">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentAttempts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-[#0B1536]">
                      <div>
                        {item.type === 'coding' && item.challengeTitle
                          ? item.challengeTitle
                          : item.categoryName}
                      </div>
                      {item.subtopicName && (
                        <div className="text-xs font-normal text-slate-500 mt-0.5">
                          {item.categoryName} · {item.subtopicName}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">
                      {item.type === 'coding' ? 'Coding' : 'MCQ'} · {item.difficulty}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-numeric font-medium text-[#0B1536] whitespace-nowrap">
                      {item.correctAnswers}/{item.totalQuestions} ({item.percentage}%)
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      {item.proficiencyLevel}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(item.completedAt)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewReport(item.id)}
                        className="text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
                      >
                        View report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Skill Categories Grid */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#0B1536] tracking-tight">Available Skill Categories</h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose a difficulty level and launch any 10-question assessment directly.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
            role="group"
            aria-label="Default assessment difficulty"
          >
            {(['Beginner', 'Intermediate', 'Advanced'] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setQuickDifficulty(diff)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  quickDifficulty === diff
                    ? 'bg-white text-[#0B1536] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1536]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.categories.map((cat) => {
            const stat = data.categoryProgress.find((p) => p.categoryId === cat.id);
            const totalSub = stat?.totalSubtopics ?? cat.totalSubtopics ?? 0;
            const doneSub = stat?.completedSubtopics ?? 0;
            const subPct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;

            return (
              <article
                key={cat.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-[#6D28D9]/40 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#EDE9FE] text-[#5B21B6] flex items-center justify-center shrink-0">
                      <CategoryIcon categoryId={cat.id} className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-slate-500 whitespace-nowrap font-numeric">
                      {stat && stat.bestScore !== null ? `Best ${stat.bestScore}%` : 'Not attempted'}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-[#0B1536]">{cat.name}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{cat.description}</p>

                  {totalSub > 0 && (
                    <div className="mt-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-numeric">
                        <span>{doneSub}/{totalSub} subtopics completed</span>
                        <span>{subPct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                          style={{ width: `${subPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5 font-numeric">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {cat.questionCount} questions · {cat.defaultDurationMinutes} min · {cat.group}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Subtopics
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartMcq(cat.id, quickDifficulty)}
                    className="inline-flex items-center justify-center py-2 px-3 rounded-lg bg-slate-50 hover:bg-[#0B1536] text-[#0B1536] hover:text-white border border-slate-200 hover:border-[#0B1536] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Quick Quiz
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
