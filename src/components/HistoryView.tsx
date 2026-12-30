import { useMemo, useState } from 'react';
import { Search, TrendingUp } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AssessmentAttemptSummary } from '../../shared/types.ts';
import { formatDate, formatDuration } from '../lib/format.tsx';

interface HistoryViewProps {
  attempts: AssessmentAttemptSummary[];
  onViewReport: (attemptId: string) => void;
  onStartFirst: () => void;
}

type FormatFilter = 'all' | 'mcq' | 'coding';

export function HistoryView({ attempts, onViewReport, onStartFirst }: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [format, setFormat] = useState<FormatFilter>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((a) => {
      if (format !== 'all' && a.type !== format) return false;
      if (!q) return true;
      return (
        a.categoryName.toLowerCase().includes(q) ||
        (a.subtopicName ?? '').toLowerCase().includes(q) ||
        (a.challengeTitle ?? '').toLowerCase().includes(q) ||
        a.difficulty.toLowerCase().includes(q) ||
        a.proficiencyLevel.toLowerCase().includes(q)
      );
    });
  }, [attempts, search, format]);

  const trendData = useMemo(() => {
    return [...filtered]
      .reverse()
      .map((a, idx) => ({
        idx: `#${idx + 1}`,
        percentage: a.percentage,
        title: a.subtopicName
          ? `${a.categoryName} · ${a.subtopicName}`
          : a.type === 'coding' && a.challengeTitle
            ? a.challengeTitle
            : a.categoryName,
        date: formatDate(a.completedAt),
      }));
  }, [filtered]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1536] tracking-tight">
            Assessment History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review every past attempt, score progression, and generated Gemini performance report.
          </p>
        </div>
        <p className="text-xs text-slate-500 font-numeric">
          {filtered.length} {filtered.length === 1 ? 'record' : 'records'} shown
        </p>
      </div>

      {/* Progress Over Time Chart */}
      {trendData.length >= 2 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#0B1536] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
            Progress Over Time
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological score trend for the currently filtered assessments
          </p>
          <div className="h-[230px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="idx" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  formatter={(value: unknown, _n: unknown, props: { payload?: { title?: string; date?: string } }) => [
                    `${String(value)}%`,
                    `${props.payload?.title ?? 'Assessment'} (${props.payload?.date ?? ''})`,
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  stroke="#6D28D9"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0B1536' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by category, challenge, or level..."
            className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          {(['all', 'mcq', 'coding'] as FormatFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                format === f
                  ? 'bg-white text-[#0B1536] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1536]'
              }`}
            >
              {f === 'all' ? 'All' : f === 'mcq' ? 'MCQ' : 'Coding'}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {attempts.length === 0 ? (
          <div className="p-12 text-center">
            <h2 className="text-base font-semibold text-[#0B1536]">Your assessment history is empty</h2>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              Completed MCQ exams and coding submissions are saved securely to your account so you can track improvement over time.
            </p>
            <button
              type="button"
              onClick={onStartFirst}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
            >
              Start Your First Assessment
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No records match your current search filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="text-left font-medium px-6 py-3">Assessment</th>
                  <th className="text-left font-medium px-4 py-3">Type · Difficulty</th>
                  <th className="text-right font-medium px-4 py-3">Score</th>
                  <th className="text-left font-medium px-4 py-3">Proficiency</th>
                  <th className="text-left font-medium px-4 py-3">Duration</th>
                  <th className="text-left font-medium px-4 py-3">AI Report</th>
                  <th className="text-left font-medium px-4 py-3">Date</th>
                  <th className="text-right font-medium px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-[#0B1536]">
                      <div>
                        {item.subtopicName
                          ? item.subtopicName
                          : item.type === 'coding' && item.challengeTitle
                            ? item.challengeTitle
                            : item.categoryName}
                      </div>
                      {(item.subtopicName || item.challengeTitle) && (
                        <div className="text-xs font-normal text-slate-500 mt-0.5">
                          {item.categoryName}
                          {item.type === 'coding' && item.subtopicName && item.challengeTitle
                            ? ` · ${item.challengeTitle}`
                            : ''}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {item.type === 'coding' ? 'Coding' : 'MCQ'} · {item.difficulty}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-numeric font-medium text-[#0B1536] whitespace-nowrap">
                      {item.correctAnswers}/{item.totalQuestions} ({item.percentage}%)
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      {item.proficiencyLevel}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono font-numeric text-slate-600 whitespace-nowrap">
                      {formatDuration(item.timeSpentSeconds)}
                    </td>
                    <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                      {item.hasAiAnalysis ? (
                        <span className="text-emerald-700 font-medium">Ready</span>
                      ) : (
                        <span className="text-slate-400">Available</span>
                      )}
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
                        Open report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
