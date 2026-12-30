import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  Search,
} from 'lucide-react';
import type { SkillCategory, SubtopicWithProgress } from '../../shared/types.ts';
import { CategoryIcon } from '../lib/format.tsx';
import { Breadcrumbs } from './Breadcrumbs.tsx';

interface SubtopicsViewProps {
  category: SkillCategory;
  subtopics: SubtopicWithProgress[];
  completedCount: number;
  totalCount: number;
  onSelectSubtopic: (subtopic: SubtopicWithProgress) => void;
  onBackToDashboard: () => void;
  onBackToCategories: () => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';

export function SubtopicsView({
  category,
  subtopics,
  completedCount,
  totalCount,
  onSelectSubtopic,
  onBackToDashboard,
  onBackToCategories,
}: SubtopicsViewProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subtopics.filter((st) => {
      if (filter === 'completed' && !st.progress.completed) return false;
      if (filter === 'pending' && st.progress.completed) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.introduction.toLowerCase().includes(q)
      );
    });
  }, [subtopics, filter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', onClick: onBackToDashboard },
            { label: 'Skills', onClick: onBackToCategories },
            { label: category.name },
          ]}
        />
        <button
          type="button"
          onClick={onBackToCategories}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0B1536] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Skills
        </button>
      </div>

      {/* Main Skill Header with Progress */}
      <section className="hero-gradient text-white rounded-2xl p-7 sm:p-9">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <CategoryIcon categoryId={category.id} className="w-6 h-6 text-violet-200" />
            </div>
            <div>
              <p className="text-xs font-medium text-violet-200">
                Level 2 · Select a subtopic · {category.group}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
                {category.name} Subtopics
              </h1>
              <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                {category.description} Choose any individual subtopic to review learning notes and launch a focused 10-question assessment covering strictly that topic.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-72 bg-white/10 border border-white/15 rounded-xl p-4 shrink-0">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-violet-100">Subtopic progress</span>
              <span className="font-mono font-numeric text-white">
                {completedCount}/{totalCount} ({completionPct}%)
              </span>
            </div>
            <div className="mt-2.5 h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-300 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-200 font-numeric">
              {totalCount - completedCount} pending · {completedCount} completed
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${category.name} subtopics...`}
            className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
          />
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
          role="tablist"
          aria-label="Filter subtopics by completion"
        >
          {([
            { id: 'all', label: `All (${totalCount})` },
            { id: 'pending', label: `Pending (${totalCount - completedCount})` },
            { id: 'completed', label: `Completed (${completedCount})` },
          ] as { id: StatusFilter; label: string }[]).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap font-numeric ${
                filter === item.id
                  ? 'bg-white text-[#0B1536] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1536]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subtopic Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No subtopics match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((st, idx) => {
            const done = st.progress.completed;
            return (
              <article
                key={st.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-[#6D28D9]/50 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-mono font-numeric text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                        done ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {done ? 'Completed' : 'Pending'}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-base font-semibold text-[#0B1536] leading-snug">
                    {st.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {st.introduction}
                  </p>

                  <p className="mt-3 text-[11px] text-slate-500 flex flex-wrap items-center gap-2 font-numeric">
                    <span>10 MCQs</span>
                    {st.supportsCoding && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#5B21B6] font-medium">
                          <Code2 className="w-3 h-3" aria-hidden="true" />
                          Coding challenge
                        </span>
                      </>
                    )}
                    {done && st.progress.bestScore !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-medium">
                          Best {st.progress.bestScore}%
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSubtopic(st)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-50 hover:bg-[#6D28D9] text-[#0B1536] hover:text-white border border-slate-200 hover:border-[#6D28D9] text-xs font-semibold transition-colors"
                >
                  {done ? 'Review & Retake Topic' : 'Learn & Start Assessment'}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
