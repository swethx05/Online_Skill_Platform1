import { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CategoryId,
  RetentionAnalyticsData,
  RetentionStatus,
} from '../../shared/types.ts';
import { formatDate } from '../lib/format.tsx';

interface RetentionViewProps {
  data: RetentionAnalyticsData;
  startingRevision: boolean;
  revisionError: string | null;
  onStartRevision: (questionCount: number, topicKeys?: string[]) => void;
  onOpenRevisionResult: (resultId: string) => void;
  onOpenCategory: (categoryId: CategoryId, subtopicId?: string) => void;
  onOpenRoadmap: () => void;
  onOpenAssessments: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function statusBadgeClasses(status: RetentionStatus): string {
  switch (status) {
    case 'Good Retention':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Revision Recommended':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Reassessment Needed':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function heatCellClass(level: 0 | 1 | 2 | 3 | 4): string {
  switch (level) {
    case 0:
      return 'bg-slate-100 border-slate-200/70';
    case 1:
      return 'bg-violet-200 border-violet-300/70';
    case 2:
      return 'bg-violet-400 border-violet-500/70';
    case 3:
      return 'bg-[#6D28D9] border-[#5B21B6]';
    case 4:
      return 'bg-[#0B1536] border-[#070E24]';
  }
}

export function RetentionView({
  data,
  startingRevision,
  revisionError,
  onStartRevision,
  onOpenRevisionResult,
  onOpenCategory,
  onOpenRoadmap,
  onOpenAssessments,
}: RetentionViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | RetentionStatus>('All');
  const [revisionLength, setRevisionLength] = useState<5 | 7 | 10>(7);

  const filteredTopics = useMemo(() => {
    if (statusFilter === 'All') return data.topics;
    return data.topics.filter((t) => t.status === statusFilter);
  }, [data.topics, statusFilter]);

  const { loginStreak, learningStreak } = data;
  const monthGridPadding = Array.from({ length: loginStreak.monthStartWeekday });

  // Group 84 heatmap days into 12 columns of 7 days
  const heatmapWeeks = useMemo(() => {
    const weeks: RetentionAnalyticsData['heatmapDays'][] = [];
    for (let i = 0; i < data.heatmapDays.length; i += 7) {
      weeks.push(data.heatmapDays.slice(i, i + 7));
    }
    return weeks;
  }, [data.heatmapDays]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl hero-gradient text-white p-7 sm:p-9 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">
            SkillDecay Predictor · Retention Analytics
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
            Knowledge Retention &amp; Smart Streaks
          </h1>
          <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
            Monitor separate login and learning streaks, spot topics with estimated revision risk from your real practice history, and launch short non-repetitive revision checks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 bg-white/10 p-1 rounded-lg border border-white/15">
            {([5, 7, 10] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setRevisionLength(cnt)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors font-numeric ${
                  revisionLength === cnt
                    ? 'bg-white text-[#0B1536]'
                    : 'text-violet-100 hover:bg-white/10'
                }`}
              >
                {cnt}Q
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={startingRevision || data.topics.length === 0}
            onClick={() => onStartRevision(revisionLength)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-white/20 disabled:text-white/60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            {startingRevision ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            )}
            Test Your Retained Knowledge
          </button>
        </div>
      </section>

      {revisionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{revisionError}</span>
        </div>
      )}

      {/* Transparency Note */}
      <div className="rounded-xl border border-violet-200 bg-[#EDE9FE]/55 px-5 py-3.5 text-xs text-[#3B1D8F] flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6D28D9]" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>How SkillDecay works:</strong> The retention indicator (0–100) is an estimated revision-risk score calculated transparently from your weighted score history (45 pts), days since last practice (35 pts), and assessment frequency (20 pts). It is a practical study cue — not a scientific measurement of memory decay — and inactivity alone never marks a topic as failed.
        </p>
      </div>

      {/* MODULE 1: Two Separate Streak Systems */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1A: Login Streak + Monthly Calendar */}
        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#0B1536] flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  My Login Streak
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consecutive calendar days signed in ({loginStreak.timezone})
                </p>
              </div>
              <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                1 count / day max
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Current</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1536] font-numeric">
                  {loginStreak.currentStreak}
                  <span className="text-xs font-medium text-slate-500 ml-1">days</span>
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Longest</p>
                <p className="mt-1 text-2xl font-bold text-[#6D28D9] font-numeric">
                  {loginStreak.longestStreak}
                  <span className="text-xs font-medium text-slate-500 ml-1">days</span>
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Total days</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1536] font-numeric">
                  {loginStreak.totalLoginDays}
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#0B1536]">{loginStreak.monthLabel}</span>
              <span className="text-[11px] text-slate-500">Highlighted = logged in</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="text-[10px] font-medium text-slate-400 pb-1">
                  {wd}
                </div>
              ))}
              {monthGridPadding.map((_, idx) => (
                <div key={`pad-${idx}`} />
              ))}
              {loginStreak.monthDays.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}${day.loggedIn ? ' · Signed in' : ''}`}
                  className={`h-8 rounded-md flex items-center justify-center text-xs font-numeric border transition-colors ${
                    day.loggedIn
                      ? 'bg-[#6D28D9] text-white border-[#5B21B6] font-semibold'
                      : day.isToday
                        ? 'bg-violet-50 text-[#5B21B6] border-[#6D28D9] font-semibold'
                        : 'bg-slate-50 text-slate-500 border-slate-200/70'
                  }`}
                >
                  {day.dayNumber}
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* 1B: Learning Streak */}
        <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#0B1536] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  My Learning Streak
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Counts only completed MCQs, coding challenges &amp; revision tests
                </p>
              </div>
              <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                Login excluded
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <div className="rounded-lg bg-violet-50/70 border border-violet-200/70 p-3">
                <p className="text-[11px] text-[#5B21B6] font-medium">Current</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1536] font-numeric">
                  {learningStreak.currentStreak}
                  <span className="text-xs font-medium text-slate-500 ml-1">d</span>
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Longest</p>
                <p className="mt-1 text-2xl font-bold text-[#6D28D9] font-numeric">
                  {learningStreak.longestStreak}
                  <span className="text-xs font-medium text-slate-500 ml-1">d</span>
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Accuracy</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1536] font-numeric">
                  {learningStreak.totalAttemptedQuestions > 0
                    ? `${learningStreak.overallAccuracy}%`
                    : '—'}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500 font-medium">Correct</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1536] font-numeric">
                  {learningStreak.totalCorrectAnswers}
                  <span className="text-xs font-medium text-slate-400">
                    /{learningStreak.totalAttemptedQuestions}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#0B1536] mb-2.5">Recent Daily Learning Activity</h3>
            {learningStreak.dailyActivities.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                <p className="text-xs font-medium text-slate-700">No learning days recorded yet</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Complete any MCQ, Coding Lab problem, or Revision Check to start your learning streak.
                </p>
                <button
                  type="button"
                  onClick={onOpenAssessments}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
                >
                  Browse assessments
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                {learningStreak.dailyActivities.slice(0, 7).map((act) => (
                  <div
                    key={act.date}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0B1536] font-numeric">{act.date}</p>
                      <p className="text-[11px] text-slate-500">
                        {act.mcqCount > 0 ? `${act.mcqCount} MCQ ` : ''}
                        {act.codingCount > 0 ? `${act.codingCount} Coding ` : ''}
                        {act.revisionCount > 0 ? `${act.revisionCount} Revision` : ''}
                      </p>
                    </div>
                    <div className="text-right font-numeric">
                      <p className="font-semibold text-[#6D28D9]">{act.accuracy}% acc</p>
                      <p className="text-[11px] text-slate-500">
                        {act.correctAnswers}/{act.totalQuestions} Q
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>
      </section>

      {/* MODULE 4: Knowledge Retention Analytics KPIs + Charts */}
      <section className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Overall retention indicator</p>
            <p className="mt-2 text-3xl font-bold text-[#6D28D9] font-numeric">
              {data.overallRetentionIndicator !== null ? `${data.overallRetentionIndicator}%` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Estimated across tracked topics</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-emerald-700">Good Retention</p>
            <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">{data.goodCount}</p>
            <p className="mt-1 text-[11px] text-slate-500">Score 72–100 indicator</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-amber-700">Revision Recommended</p>
            <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">{data.recommendedCount}</p>
            <p className="mt-1 text-[11px] text-slate-500">Score 48–71 indicator</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-rose-700">Reassessment Needed</p>
            <p className="mt-2 text-3xl font-bold text-[#0B1536] font-numeric">{data.reassessmentCount}</p>
            <p className="mt-1 text-[11px] text-slate-500">Score below 48 indicator</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Initial vs Latest Score Comparison */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#0B1536] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
              Initial vs Latest Assessment Scores
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Track whether knowledge improved or dipped since your first attempt
            </p>
            {data.scoreComparison.length === 0 ? (
              <div className="h-[240px] flex items-center justify-center text-xs text-slate-500 text-center">
                Complete assessments to compare initial versus latest scores.
              </div>
            ) : (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.scoreComparison}
                    margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="topic"
                      tick={{ fill: '#475569', fontSize: 11 }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="initialScore" name="Initial %" fill="#94A3B8" radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="latestScore" name="Latest %" fill="#6D28D9" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Daily Accuracy Trend */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#0B1536] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
              Accuracy Trends by Learning Day
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Recent daily accuracy across MCQs, coding tests, and revisions
            </p>
            {data.accuracyTrend.length < 1 ? (
              <div className="h-[240px] flex items-center justify-center text-xs text-slate-500 text-center">
                Daily accuracy points will appear after your first completed learning session.
              </div>
            ) : (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.accuracyTrend}
                    margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#6D28D9" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                      formatter={(val: unknown, _n: unknown, props: { payload?: { questions?: number; activities?: number } }) => [
                        `${String(val)}% (${props.payload?.questions ?? 0} Q across ${props.payload?.activities ?? 0} activities)`,
                        'Accuracy',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#6D28D9"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#accGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* 12-Week Calendar Heatmap */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0B1536]">
                84-Day Learning Activity Heatmap
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Darker squares represent more completed assessments, coding tasks, and revisions
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={`w-3.5 h-3.5 rounded-sm border ${heatCellClass(lvl)}`}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="inline-flex gap-1.5 min-w-max">
              {heatmapWeeks.map((week, wIdx) => (
                <div key={`wk-${wIdx}`} className="flex flex-col gap-1.5">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      title={`${day.date} · ${day.activitiesCount} learning activit${day.activitiesCount === 1 ? 'y' : 'ies'}${day.accuracy !== null ? ` · ${day.accuracy}% accuracy` : ''}${day.loggedIn ? ' · Signed in' : ''}`}
                      className={`w-4 h-4 rounded-[4px] border transition-transform hover:scale-110 ${heatCellClass(day.level)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MODULE 2: SkillDecay Predictor Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1536] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
              SkillDecay Predictor — Topic Retention Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sorted by estimated revision priority so you know which completed topic to refresh first
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Reassessment Needed', 'Revision Recommended', 'Good Retention'] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    statusFilter === f
                      ? 'bg-[#0B1536] text-white border-[#0B1536]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-[#0B1536]'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0B1536]">
              {data.topics.length === 0
                ? 'No completed topics tracked yet'
                : 'No topics match this retention filter'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {data.topics.length === 0
                ? 'Finish an MCQ or subtopic assessment to activate SkillDecay Predictor.'
                : 'Try selecting All to view every tracked topic.'}
            </p>
            {data.topics.length === 0 && (
              <button
                type="button"
                onClick={onOpenAssessments}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors"
              >
                Start First Assessment
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="text-left font-medium px-6 py-3">Main Skill &amp; Subtopic</th>
                  <th className="text-left font-medium px-4 py-3">Status</th>
                  <th className="text-left font-medium px-4 py-3">Est. Retention</th>
                  <th className="text-right font-medium px-4 py-3">Init / Latest</th>
                  <th className="text-right font-medium px-4 py-3">Practice Gap</th>
                  <th className="text-right font-medium px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTopics.map((item) => (
                  <tr key={item.key} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#0B1536]">
                        {item.subtopicName ?? item.categoryName}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{item.categoryName}</span>
                        <span>·</span>
                        <span>{item.difficulty}</span>
                        <span>·</span>
                        <span className="font-numeric">{item.completedAssessments} attempts</span>
                        {item.supportsCoding && (
                          <span className="inline-flex items-center gap-0.5 text-[#6D28D9]">
                            · <Code2 className="w-3 h-3" aria-hidden="true" /> Coding
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{item.reason}</p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-semibold ${statusBadgeClasses(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 min-w-[140px]">
                      <div className="flex items-center justify-between text-xs font-numeric mb-1">
                        <span className="font-semibold text-[#0B1536]">{item.retentionIndex}%</span>
                        <span className="text-slate-400">{item.recentAccuracy}% recent</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            item.status === 'Good Retention'
                              ? 'bg-emerald-500'
                              : item.status === 'Revision Recommended'
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                          }`}
                          style={{ width: `${item.retentionIndex}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-numeric text-xs whitespace-nowrap">
                      <span className="text-slate-500">{item.initialScore}%</span>
                      <span className="mx-1 text-slate-300">→</span>
                      <span className="font-semibold text-[#0B1536]">{item.latestScore}%</span>
                    </td>
                    <td className="px-4 py-4 text-right text-xs text-slate-600 font-numeric whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 justify-end">
                        <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {item.daysSinceLastPractice === 0
                          ? 'Today'
                          : `${item.daysSinceLastPractice}d ago`}
                      </span>
                      <div className="text-[11px] text-slate-400">{formatDate(item.lastPracticeDate)}</div>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={startingRevision}
                          onClick={() => onStartRevision(5, [item.key])}
                          className="text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95] disabled:text-slate-400"
                        >
                          Quick check
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCategory(item.categoryId, item.subtopicId)}
                          className="text-xs font-medium text-slate-600 hover:text-[#0B1536]"
                        >
                          Study
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Revision Checks + Roadmap Link */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#0B1536] mb-1">
            Recent Retained Knowledge Checks
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Compare how your recall scores moved compared with earlier topic attempts
          </p>
          {data.recentRevisions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No short revision checks completed yet. Click &ldquo;Test Your Retained Knowledge&rdquo; above to begin.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.recentRevisions.map((rev) => (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => onOpenRevisionResult(rev.id)}
                  className="w-full text-left rounded-lg border border-slate-200 hover:border-[#6D28D9]/40 bg-slate-50/50 hover:bg-violet-50/30 px-4 py-3 flex items-center justify-between gap-4 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0B1536]">{rev.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDate(rev.completedAt)} · {rev.totalQuestions} questions · {rev.proficiencyLevel}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-numeric">
                    <span className="text-sm font-bold text-[#6D28D9]">{rev.percentage}%</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-[#0B1536]">
              Turn Insights Into a Weekly Plan
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Generate a prioritized 7-day revision roadmap combining your SkillDecay topics, short learning notes, practice prompts, and coding exercises.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                Prioritizes high-risk topics first
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                Tracks completed vs pending tasks
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={onOpenRoadmap}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0B1536] hover:bg-[#1E326D] text-white text-xs font-semibold transition-colors"
          >
            Open Revision Roadmap
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
