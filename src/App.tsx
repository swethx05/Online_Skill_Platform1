import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type {
  AiPerformanceAnalysis,
  AssessmentAttemptDetail,
  AssessmentAttemptSummary,
  CategoryId,
  CodingChallengePublic,
  CodingLanguage,
  DashboardData,
  Difficulty,
  RetentionAnalyticsData,
  RevisionAssessmentResult,
  SkillCategory,
  StartedMcqSession,
  StartedRevisionSession,
  StudentUser,
  SubtopicWithProgress,
} from '../shared/types.ts';
import { api, ApiError, setAuthToken } from './lib/api.ts';
import { AuthView } from './components/AuthView.tsx';
import { Navbar, type NavTab } from './components/Navbar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { AssessmentsView } from './components/AssessmentsView.tsx';
import { SubtopicsView } from './components/SubtopicsView.tsx';
import { TopicDetailView } from './components/TopicDetailView.tsx';
import { McqRunnerView } from './components/McqRunnerView.tsx';
import { CodingLabView } from './components/CodingLabView.tsx';
import { ResultReportView } from './components/ResultReportView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { RetentionView } from './components/RetentionView.tsx';
import { RevisionRunnerView } from './components/RevisionRunnerView.tsx';
import { InterviewArenaView } from './components/InterviewArenaView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';

type ViewMode =
  | { kind: 'dashboard' }
  | { kind: 'assessments' }
  | {
      kind: 'subtopics';
      category: SkillCategory;
      subtopics: SubtopicWithProgress[];
      completedCount: number;
      totalCount: number;
    }
  | {
      kind: 'topic';
      category: SkillCategory;
      subtopic: SubtopicWithProgress;
      subtopics: SubtopicWithProgress[];
      completedCount: number;
      totalCount: number;
    }
  | {
      kind: 'coding';
      initialChallengeId?: string;
      initialLanguage?: CodingLanguage;
    }
  | {
      kind: 'mcq';
      session: StartedMcqSession;
      origin: 'assessments' | 'topic';
      topicCtx?: {
        category: SkillCategory;
        subtopic: SubtopicWithProgress;
        subtopics: SubtopicWithProgress[];
        completedCount: number;
        totalCount: number;
      };
    }
  | {
      kind: 'result';
      attempt: AssessmentAttemptDetail;
      returnTo: NavTab;
    }
  | { kind: 'history' }
  | { kind: 'retention' }
  | { kind: 'revision-run'; session: StartedRevisionSession }
  | { kind: 'revision-result'; result: RevisionAssessmentResult }
  | { kind: 'interviews' }
  | { kind: 'roadmap' };

export default function App() {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [view, setView] = useState<ViewMode>({ kind: 'dashboard' });
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [challenges, setChallenges] = useState<CodingChallengePublic[]>([]);
  const [historyItems, setHistoryItems] = useState<AssessmentAttemptSummary[]>([]);
  const [retention, setRetention] = useState<RetentionAnalyticsData | null>(null);
  const [startingRevision, setStartingRevision] = useState(false);
  const [revisionError, setRevisionError] = useState<string | null>(null);
  const [submittingRevision, setSubmittingRevision] = useState(false);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [startingCategoryId, setStartingCategoryId] = useState<CategoryId | null>(null);
  const [startingTopicMcq, setStartingTopicMcq] = useState(false);
  const [generatingTopicCoding, setGeneratingTopicCoding] = useState(false);
  const [topicError, setTopicError] = useState<string | null>(null);
  const [submittingMcq, setSubmittingMcq] = useState(false);
  const [mcqSubmitError, setMcqSubmitError] = useState<string | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setGlobalError(null);
    try {
      const [dashRes, histRes, codeRes, retRes] = await Promise.all([
        api.dashboard(),
        api.history(),
        api.codingChallenges(),
        api.retentionOverview(),
      ]);
      setDashboard(dashRes);
      setHistoryItems(histRes.attempts);
      setRetention(retRes);
      setChallenges((prev) => {
        const dynamicOnly = prev.filter((c) => c.id.startsWith('dyn_'));
        return [...dynamicOnly, ...codeRes.challenges];
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthToken(null);
        setUser(null);
      } else {
        setGlobalError(
          err instanceof ApiError ? err.message : 'Unable to load your workspace data.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadWorkspaceData();
    }
  }, [user, loadWorkspaceData]);

  const handleAuthenticated = (authenticatedUser: StudentUser) => {
    setUser(authenticatedUser);
    setView({ kind: 'dashboard' });
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Clear local session regardless of network hiccup
    }
    setAuthToken(null);
    setUser(null);
    setDashboard(null);
    setHistoryItems([]);
    setChallenges([]);
    setRetention(null);
    setRevisionError(null);
    setView({ kind: 'dashboard' });
    setGlobalError(null);
  };

  const handleNavigate = (tab: NavTab) => {
    setGlobalError(null);
    setTopicError(null);
    setRevisionError(null);
    if (tab === 'dashboard') {
      setView({ kind: 'dashboard' });
      void loadWorkspaceData();
    } else if (tab === 'assessments') {
      setView({ kind: 'assessments' });
    } else if (tab === 'coding') {
      setView({ kind: 'coding' });
    } else if (tab === 'retention') {
      setView({ kind: 'retention' });
      void loadWorkspaceData();
    } else if (tab === 'interviews') {
      setView({ kind: 'interviews' });
    } else if (tab === 'roadmap') {
      setView({ kind: 'roadmap' });
    } else if (tab === 'history') {
      setView({ kind: 'history' });
      void loadWorkspaceData();
    }
  };

  const handleStartRevision = async (questionCount = 7, topicKeys?: string[]) => {
    setStartingRevision(true);
    setRevisionError(null);
    setGlobalError(null);
    try {
      const session = await api.startRevision({ questionCount, topicKeys });
      setView({ kind: 'revision-run', session });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to start a retained knowledge check right now.';
      setRevisionError(msg);
      if (view.kind !== 'retention') {
        setGlobalError(msg);
      }
    } finally {
      setStartingRevision(false);
    }
  };

  const handleSubmitRevision = async (
    mcqAnswers: Record<string, number | null>,
    textAnswers: Record<string, string>
  ) => {
    if (view.kind !== 'revision-run') return;
    setSubmittingRevision(true);
    setRevisionError(null);
    try {
      const { result } = await api.submitRevision(
        view.session.sessionId,
        mcqAnswers,
        textAnswers
      );
      setView({ kind: 'revision-result', result });
      void loadWorkspaceData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setRevisionError(
        err instanceof ApiError ? err.message : 'Failed to evaluate your revision answers.'
      );
    } finally {
      setSubmittingRevision(false);
    }
  };

  const handleOpenRevisionResult = async (resultId: string) => {
    setLoading(true);
    setGlobalError(null);
    try {
      const { result } = await api.revisionResult(resultId);
      setView({ kind: 'revision-result', result });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGlobalError(err instanceof ApiError ? err.message : 'Unable to load revision report.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCategory = async (categoryId: CategoryId, focusSubtopicId?: string) => {
    setLoading(true);
    setGlobalError(null);
    setTopicError(null);
    try {
      const res = await api.subtopics(categoryId);
      if (focusSubtopicId) {
        const match = res.subtopics.find((s) => s.id === focusSubtopicId);
        if (match) {
          setView({
            kind: 'topic',
            category: res.category,
            subtopic: match,
            subtopics: res.subtopics,
            completedCount: res.completedCount,
            totalCount: res.totalCount,
          });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
      setView({
        kind: 'subtopics',
        category: res.category,
        subtopics: res.subtopics,
        completedCount: res.completedCount,
        totalCount: res.totalCount,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Unable to load subtopics for this skill.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuickMcq = async (categoryId: CategoryId, difficulty: Difficulty) => {
    setStartingCategoryId(categoryId);
    setGlobalError(null);
    setMcqSubmitError(null);
    try {
      const session = await api.startAssessment(categoryId, difficulty);
      setView({ kind: 'mcq', session, origin: 'assessments' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Unable to start the selected assessment.'
      );
    } finally {
      setStartingCategoryId(null);
    }
  };

  const handleStartTopicMcq = async (difficulty: Difficulty) => {
    if (view.kind !== 'topic') return;
    setStartingTopicMcq(true);
    setTopicError(null);
    setMcqSubmitError(null);
    try {
      const session = await api.startAssessment(
        view.category.id,
        difficulty,
        view.subtopic.id
      );
      setView({
        kind: 'mcq',
        session,
        origin: 'topic',
        topicCtx: {
          category: view.category,
          subtopic: view.subtopic,
          subtopics: view.subtopics,
          completedCount: view.completedCount,
          totalCount: view.totalCount,
        },
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setTopicError(
        err instanceof ApiError
          ? err.message
          : 'Unable to generate 10 topic-specific questions right now. Please try again.'
      );
    } finally {
      setStartingTopicMcq(false);
    }
  };

  const handleStartTopicCoding = async (difficulty: Difficulty, language: CodingLanguage) => {
    if (view.kind !== 'topic') return;
    setGeneratingTopicCoding(true);
    setTopicError(null);
    try {
      const { challenge } = await api.generateCodingChallenge(
        view.category.id,
        view.subtopic.id,
        difficulty,
        language
      );
      setChallenges((prev) => [challenge, ...prev.filter((c) => c.id !== challenge.id)]);
      setView({
        kind: 'coding',
        initialChallengeId: challenge.id,
        initialLanguage: language,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setTopicError(
        err instanceof ApiError
          ? err.message
          : 'Unable to prepare a coding challenge for this subtopic right now.'
      );
    } finally {
      setGeneratingTopicCoding(false);
    }
  };

  const handleSubmitMcq = async (answers: Record<string, number | null>) => {
    if (view.kind !== 'mcq') return;
    setSubmittingMcq(true);
    setMcqSubmitError(null);
    try {
      const { result } = await api.submitAssessment(view.session.sessionId, answers);
      setView({
        kind: 'result',
        attempt: result,
        returnTo: view.origin === 'topic' ? 'assessments' : 'dashboard',
      });
      void loadWorkspaceData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setMcqSubmitError(
        err instanceof ApiError ? err.message : 'Failed to submit assessment. Please try again.'
      );
    } finally {
      setSubmittingMcq(false);
    }
  };

  const handleCodingComplete = (attempt: AssessmentAttemptDetail) => {
    setView({ kind: 'result', attempt, returnTo: 'coding' });
    void loadWorkspaceData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewReport = async (attemptId: string, returnTo: NavTab) => {
    setLoading(true);
    setGlobalError(null);
    try {
      const { attempt } = await api.historyDetail(attemptId);
      setView({ kind: 'result', attempt, returnTo });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Unable to load the selected assessment report.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisGenerated = (attemptId: string, analysis: AiPerformanceAnalysis) => {
    setView((prev) => {
      if (prev.kind === 'result' && prev.attempt.id === attemptId) {
        return {
          ...prev,
          attempt: {
            ...prev.attempt,
            hasAiAnalysis: true,
            aiAnalysis: analysis,
          },
        };
      }
      return prev;
    });
    setHistoryItems((prev) =>
      prev.map((item) => (item.id === attemptId ? { ...item, hasAiAnalysis: true } : item))
    );
  };

  if (!user) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  const activeNavTab: NavTab =
    view.kind === 'dashboard'
      ? 'dashboard'
      : view.kind === 'assessments' ||
          view.kind === 'subtopics' ||
          view.kind === 'topic' ||
          view.kind === 'mcq'
        ? 'assessments'
        : view.kind === 'coding'
          ? 'coding'
          : view.kind === 'retention' ||
              view.kind === 'revision-run' ||
              view.kind === 'revision-result'
            ? 'retention'
            : view.kind === 'interviews'
              ? 'interviews'
              : view.kind === 'roadmap'
                ? 'roadmap'
                : view.kind === 'history'
                  ? 'history'
                  : view.returnTo;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] text-[#0B1536]">
      <Navbar
        activeTab={activeNavTab}
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        isAssessmentActive={view.kind === 'mcq'}
      />

      <main className="flex-1">
        {globalError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{globalError}</span>
            </div>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-600">
            <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" aria-hidden="true" />
            <p className="text-sm font-medium">Loading your workspace...</p>
          </div>
        ) : view.kind === 'dashboard' && dashboard ? (
          <DashboardView
            data={dashboard}
            retention={retention}
            startingRevision={startingRevision}
            onStartMcq={handleStartQuickMcq}
            onSelectCategory={(catId) => void handleOpenCategory(catId)}
            onOpenAssessments={() => setView({ kind: 'assessments' })}
            onOpenCoding={() => setView({ kind: 'coding' })}
            onOpenHistory={() => setView({ kind: 'history' })}
            onOpenRetention={() => handleNavigate('retention')}
            onOpenInterviews={() => handleNavigate('interviews')}
            onOpenRoadmap={() => handleNavigate('roadmap')}
            onStartRevision={() => void handleStartRevision(7)}
            onViewReport={(id) => void handleViewReport(id, 'dashboard')}
          />
        ) : view.kind === 'assessments' && dashboard ? (
          <AssessmentsView
            categories={dashboard.categories}
            categoryProgress={dashboard.categoryProgress}
            startingCategoryId={startingCategoryId}
            onSelectCategory={(catId) => void handleOpenCategory(catId)}
            onStartMcq={handleStartQuickMcq}
            onOpenCoding={() => setView({ kind: 'coding' })}
          />
        ) : view.kind === 'subtopics' ? (
          <SubtopicsView
            category={view.category}
            subtopics={view.subtopics}
            completedCount={view.completedCount}
            totalCount={view.totalCount}
            onSelectSubtopic={(st) => {
              setTopicError(null);
              setView({
                kind: 'topic',
                category: view.category,
                subtopic: st,
                subtopics: view.subtopics,
                completedCount: view.completedCount,
                totalCount: view.totalCount,
              });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onBackToCategories={() => setView({ kind: 'assessments' })}
          />
        ) : view.kind === 'topic' ? (
          <TopicDetailView
            category={view.category}
            subtopic={view.subtopic}
            startingMcq={startingTopicMcq}
            generatingCoding={generatingTopicCoding}
            error={topicError}
            onStartTopicMcq={(diff) => void handleStartTopicMcq(diff)}
            onStartTopicCoding={(diff, lang) => void handleStartTopicCoding(diff, lang)}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onBackToCategories={() => setView({ kind: 'assessments' })}
            onBackToSubtopics={() =>
              setView({
                kind: 'subtopics',
                category: view.category,
                subtopics: view.subtopics,
                completedCount: view.completedCount,
                totalCount: view.totalCount,
              })
            }
          />
        ) : view.kind === 'mcq' ? (
          <McqRunnerView
            session={view.session}
            submitting={submittingMcq}
            submitError={mcqSubmitError}
            onSubmit={handleSubmitMcq}
            onCancel={() => {
              if (view.origin === 'topic' && view.topicCtx) {
                setView({
                  kind: 'topic',
                  category: view.topicCtx.category,
                  subtopic: view.topicCtx.subtopic,
                  subtopics: view.topicCtx.subtopics,
                  completedCount: view.topicCtx.completedCount,
                  totalCount: view.topicCtx.totalCount,
                });
              } else {
                setView({ kind: 'assessments' });
              }
            }}
          />
        ) : view.kind === 'coding' ? (
          <CodingLabView
            challenges={challenges}
            initialChallengeId={view.initialChallengeId}
            initialLanguage={view.initialLanguage}
            onSubmissionComplete={handleCodingComplete}
          />
        ) : view.kind === 'result' ? (
          <ResultReportView
            attempt={view.attempt}
            onAnalysisGenerated={handleAnalysisGenerated}
            onDashboard={() => handleNavigate('dashboard')}
            onOpenCategory={(catId) => void handleOpenCategory(catId)}
            onBack={() => handleNavigate(view.returnTo)}
            onRetake={() => {
              if (view.attempt.subtopicId) {
                void handleOpenCategory(view.attempt.categoryId, view.attempt.subtopicId);
              } else if (view.attempt.type === 'coding') {
                setView({ kind: 'coding' });
              } else {
                setView({ kind: 'assessments' });
              }
            }}
          />
        ) : view.kind === 'history' ? (
          <HistoryView
            attempts={historyItems}
            onViewReport={(id) => void handleViewReport(id, 'history')}
            onStartFirst={() => setView({ kind: 'assessments' })}
          />
        ) : view.kind === 'retention' && retention ? (
          <RetentionView
            data={retention}
            startingRevision={startingRevision}
            revisionError={revisionError}
            onStartRevision={(cnt, keys) => void handleStartRevision(cnt, keys)}
            onOpenRevisionResult={(id) => void handleOpenRevisionResult(id)}
            onOpenCategory={(catId, stId) => void handleOpenCategory(catId, stId)}
            onOpenRoadmap={() => handleNavigate('roadmap')}
            onOpenAssessments={() => setView({ kind: 'assessments' })}
          />
        ) : view.kind === 'revision-run' ? (
          <RevisionRunnerView
            session={view.session}
            submitting={submittingRevision}
            submitError={revisionError}
            onSubmit={(mcq, txt) => void handleSubmitRevision(mcq, txt)}
            onCancel={() => handleNavigate('retention')}
            onBackToRetention={() => handleNavigate('retention')}
            onOpenCategory={(catId, stId) => void handleOpenCategory(catId, stId)}
            onOpenCoding={() => setView({ kind: 'coding' })}
          />
        ) : view.kind === 'revision-result' ? (
          <RevisionRunnerView
            result={view.result}
            submitting={false}
            submitError={null}
            onSubmit={() => {}}
            onCancel={() => handleNavigate('retention')}
            onBackToRetention={() => handleNavigate('retention')}
            onOpenCategory={(catId, stId) => void handleOpenCategory(catId, stId)}
            onOpenCoding={() => setView({ kind: 'coding' })}
          />
        ) : view.kind === 'interviews' ? (
          <InterviewArenaView onOpenRoadmap={() => handleNavigate('roadmap')} />
        ) : view.kind === 'roadmap' ? (
          <RoadmapView
            onOpenCategory={(catId, stId) => void handleOpenCategory(catId, stId)}
            onOpenCoding={() => setView({ kind: 'coding' })}
            onOpenInterviews={() => handleNavigate('interviews')}
          />
        ) : null}
      </main>

      <footer className="mt-12 border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>SkillNova · Online Skill Assessment Platform for College Students</span>
          <span>Java · Python · C · C++ · DSA · DBMS &amp; SQL · Aptitude · Reasoning · English</span>
        </div>
      </footer>
    </div>
  );
}
