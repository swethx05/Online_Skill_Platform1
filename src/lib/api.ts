import type {
  AiPerformanceAnalysis,
  AssessmentAttemptDetail,
  AssessmentAttemptSummary,
  CategoryId,
  CodingChallengePublic,
  CodingEvaluationResult,
  CodingLanguage,
  DashboardData,
  Difficulty,
  InterviewSessionDetail,
  InterviewSessionSummary,
  InterviewTopicId,
  InterviewTopicMeta,
  RetentionAnalyticsData,
  RevisionAssessmentResult,
  RevisionRoadmap,
  SkillCategory,
  StartedMcqSession,
  StartedRevisionSession,
  StudentUser,
  SubtopicWithProgress,
} from '../../shared/types.ts';

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

// Session token is kept strictly in JS memory (never localStorage/sessionStorage).
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const api = {
  register(payload: { fullName: string; email: string; password: string }) {
    return request<{ token: string; user: StudentUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...payload, timezone: detectTimezone() }),
    });
  },
  login(payload: { email: string; password: string }) {
    return request<{ token: string; user: StudentUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ ...payload, timezone: detectTimezone() }),
    });
  },
  me() {
    return request<{ user: StudentUser }>('/api/auth/me');
  },
  logout() {
    return request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
  },
  categories() {
    return request<{ categories: SkillCategory[] }>('/api/categories');
  },
  subtopics(categoryId: CategoryId) {
    return request<{
      category: SkillCategory;
      completedCount: number;
      totalCount: number;
      subtopics: SubtopicWithProgress[];
    }>(`/api/skills/${encodeURIComponent(categoryId)}/subtopics`);
  },
  dashboard() {
    return request<DashboardData>('/api/dashboard');
  },
  startAssessment(categoryId: CategoryId, difficulty: Difficulty, subtopicId?: string) {
    return request<StartedMcqSession>('/api/assessments/start', {
      method: 'POST',
      body: JSON.stringify({
        categoryId,
        difficulty,
        ...(subtopicId ? { subtopicId } : {}),
      }),
    });
  },
  submitAssessment(sessionId: string, answers: Record<string, number | null>) {
    return request<{ result: AssessmentAttemptDetail }>('/api/assessments/submit', {
      method: 'POST',
      body: JSON.stringify({ sessionId, answers }),
    });
  },
  codingChallenges() {
    return request<{ challenges: CodingChallengePublic[] }>('/api/coding/challenges');
  },
  generateCodingChallenge(
    categoryId: CategoryId,
    subtopicId: string,
    difficulty: Difficulty,
    language: CodingLanguage
  ) {
    return request<{ challenge: CodingChallengePublic }>('/api/coding/generate', {
      method: 'POST',
      body: JSON.stringify({ categoryId, subtopicId, difficulty, language }),
    });
  },
  runCodingSample(challengeId: string, language: CodingLanguage, sourceCode: string) {
    return request<{ evaluation: CodingEvaluationResult }>('/api/coding/run', {
      method: 'POST',
      body: JSON.stringify({ challengeId, language, sourceCode }),
    });
  },
  submitCoding(
    challengeId: string,
    language: CodingLanguage,
    sourceCode: string,
    timeSpentSeconds: number
  ) {
    return request<{ result: AssessmentAttemptDetail }>('/api/coding/submit', {
      method: 'POST',
      body: JSON.stringify({ challengeId, language, sourceCode, timeSpentSeconds }),
    });
  },
  history() {
    return request<{ attempts: AssessmentAttemptSummary[] }>('/api/history');
  },
  historyDetail(id: string) {
    return request<{ attempt: AssessmentAttemptDetail }>(`/api/history/${encodeURIComponent(id)}`);
  },
  analyzeAttempt(id: string) {
    return request<{ analysis: AiPerformanceAnalysis }>(
      `/api/history/${encodeURIComponent(id)}/analyze`,
      { method: 'POST' }
    );
  },
  // SkillDecay Predictor & Streaks (Modules 1-4)
  retentionOverview() {
    const tz = encodeURIComponent(detectTimezone());
    return request<RetentionAnalyticsData>(`/api/retention/overview?tz=${tz}`);
  },
  startRevision(options?: { questionCount?: number; topicKeys?: string[] }) {
    return request<StartedRevisionSession>('/api/retention/start', {
      method: 'POST',
      body: JSON.stringify(options ?? {}),
    });
  },
  submitRevision(
    sessionId: string,
    mcqAnswers: Record<string, number | null>,
    textAnswers: Record<string, string>
  ) {
    return request<{ result: RevisionAssessmentResult }>('/api/retention/submit', {
      method: 'POST',
      body: JSON.stringify({ sessionId, mcqAnswers, textAnswers }),
    });
  },
  revisionResult(id: string) {
    return request<{ result: RevisionAssessmentResult }>(
      `/api/retention/results/${encodeURIComponent(id)}`
    );
  },
  // Interview Arena & AI Interviewer (Modules 5-6)
  interviewTopics() {
    return request<{ topics: InterviewTopicMeta[] }>('/api/interview/topics');
  },
  interviewSessions() {
    return request<{ sessions: InterviewSessionSummary[] }>('/api/interview/sessions');
  },
  interviewSessionDetail(id: string) {
    return request<{ session: InterviewSessionDetail }>(
      `/api/interview/sessions/${encodeURIComponent(id)}`
    );
  },
  startInterview(payload: {
    topicId: InterviewTopicId;
    difficulty: Difficulty;
    mode: 'mixed' | 'conceptual' | 'coding';
    totalTurns: number;
  }) {
    return request<{ session: InterviewSessionDetail }>('/api/interview/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  submitInterviewAnswer(id: string, answer: string, code?: string) {
    return request<{ session: InterviewSessionDetail }>(
      `/api/interview/${encodeURIComponent(id)}/answer`,
      {
        method: 'POST',
        body: JSON.stringify({ answer, ...(code !== undefined ? { code } : {}) }),
      }
    );
  },
  finishInterview(id: string) {
    return request<{ session: InterviewSessionDetail }>(
      `/api/interview/${encodeURIComponent(id)}/finish`,
      { method: 'POST' }
    );
  },
  // Personalized Revision Roadmap (Module 7)
  getRoadmap() {
    return request<{ roadmap: RevisionRoadmap | null }>('/api/roadmap');
  },
  generateRoadmap() {
    return request<{ roadmap: RevisionRoadmap }>('/api/roadmap/generate', {
      method: 'POST',
    });
  },
  toggleRoadmapTask(taskId: string, completed: boolean) {
    return request<{ roadmap: RevisionRoadmap }>(
      `/api/roadmap/tasks/${encodeURIComponent(taskId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      }
    );
  },
};
