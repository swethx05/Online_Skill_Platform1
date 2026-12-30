import { useState } from 'react';
import { ArrowRight, Clock, Code2, Layers } from 'lucide-react';
import type { CategoryId, DashboardData, Difficulty, SkillCategory } from '../../shared/types.ts';
import { CategoryIcon } from '../lib/format.tsx';

interface AssessmentsViewProps {
  categories: SkillCategory[];
  categoryProgress: DashboardData['categoryProgress'];
  startingCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId) => void;
  onStartMcq: (categoryId: CategoryId, difficulty: Difficulty) => void;
  onOpenCoding: () => void;
}

type GroupFilter = 'All' | 'Programming' | 'Computer Science' | 'Career Skills';

export function AssessmentsView({
  categories,
  categoryProgress,
  startingCategoryId,
  onSelectCategory,
  onStartMcq,
  onOpenCoding,
}: AssessmentsViewProps) {
  const [group, setGroup] = useState<GroupFilter>('All');
  const [difficultyByCat, setDifficultyByCat] = useState<Record<string, Difficulty>>({});
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const visibleCategories =
    group === 'All' ? categories : categories.filter((c) => c.group === group);

  const getDiff = (id: CategoryId): Difficulty => difficultyByCat[id] ?? 'Intermediate';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1536] text-white">
        {!bannerImgFailed && (
          <img
            src="/src/assets/images/skillnova_campus_study_1798608845972.jpg"
            alt="Bright modern university library atrium"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#070E24]/95 via-[#0B1536]/85 to-[#3B1D8F]/60"
          aria-hidden="true"
        />
        <div className="relative z-10 p-7 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-200">
              Level 1 · Main Skill Categories
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
              Explore skills by topic or launch a quick exam
            </h1>
            <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
              Click any main skill card to browse all its subtopics, review concise learning notes, and take a focused 10-question assessment strictly on that chosen subtopic.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCoding}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0B1536] hover:bg-violet-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
            Open Coding Lab
          </button>
        </div>
      </section>

      {/* Group Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          role="tablist"
          aria-label="Filter assessment tracks"
        >
          {(['All', 'Programming', 'Computer Science', 'Career Skills'] as GroupFilter[]).map(
            (item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={group === item}
                onClick={() => setGroup(item)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  group === item
                    ? 'bg-white text-[#0B1536] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1536]'
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>
        <p className="text-xs text-slate-500 font-numeric">
          Showing {visibleCategories.length} of {categories.length} main skills
        </p>
      </div>

      {/* Level 1 Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleCategories.map((cat) => {
          const selectedDiff = getDiff(cat.id);
          const isStarting = startingCategoryId === cat.id;
          const prog = categoryProgress.find((p) => p.categoryId === cat.id);
          const doneSub = prog?.completedSubtopics ?? 0;
          const totalSub = prog?.totalSubtopics ?? cat.totalSubtopics ?? 0;
          const pct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;

          return (
            <article
              key={cat.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#6D28D9]/50 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#EDE9FE] text-[#5B21B6] flex items-center justify-center shrink-0">
                    <CategoryIcon categoryId={cat.id} className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-slate-500">{cat.group}</span>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-[#0B1536]">{cat.name}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{cat.description}</p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-numeric">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                      <Layers className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
                      {doneSub}/{totalSub} subtopics completed
                    </span>
                    <span className="text-slate-500">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5 font-numeric">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  10 MCQs per topic · {cat.defaultDurationMinutes} min
                  {cat.supportsCoding ? ' · Coding included' : ''}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
                >
                  Explore {totalSub} Subtopics
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <div className="pt-2 space-y-2">
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {(['Beginner', 'Intermediate', 'Advanced'] as Difficulty[]).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() =>
                          setDifficultyByCat((prev) => ({ ...prev, [cat.id]: diff }))
                        }
                        className={`py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                          selectedDiff === diff
                            ? 'bg-white text-[#0B1536] shadow-sm'
                            : 'text-slate-600 hover:text-[#0B1536]'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={startingCategoryId !== null}
                    onClick={() => onStartMcq(cat.id, selectedDiff)}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#0B1536] text-[#0B1536] hover:text-white hover:border-[#0B1536] disabled:opacity-50 text-xs font-semibold transition-colors"
                  >
                    {isStarting ? 'Preparing exam...' : `Quick Full-Track ${selectedDiff} Quiz`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
