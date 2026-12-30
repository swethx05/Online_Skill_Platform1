export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type CodingLanguage = 'c' | 'cpp' | 'java' | 'python';

export type CategoryId =
  | 'java'
  | 'python'
  | 'c-programming'
  | 'cpp'
  | 'data-structures'
  | 'dbms-sql'
  | 'aptitude'
  | 'logical-reasoning'
  | 'english-communication';

export type ProficiencyLevel =
  | 'Foundation'
  | 'Developing'
  | 'Proficient'
  | 'Distinction';

export interface SkillCategory {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  questionCount: number;
  defaultDurationMinutes: number;
  supportsCoding: boolean;
  totalSubtopics?: number;
  group: 'Programming' | 'Computer Science' | 'Career Skills';
}

export interface SubtopicInfo {
  id: string;
  categoryId: CategoryId;
  name: string;
  introduction: string;
  learningNotes: string[];
  exampleSnippet?: string;
  supportsCoding: boolean;
  defaultCodingLanguage?: CodingLanguage;
}

export interface SubtopicProgress {
  subtopicId: string;
  attempts: number;
  completed: boolean;
  bestScore: number | null;
  latestScore: number | null;
  lastAttemptAt: string | null;
  lastDifficulty: Difficulty | null;
}

export interface SubtopicWithProgress extends SubtopicInfo {
  progress: SubtopicProgress;
}

export interface StudentUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export interface ClientMcqQuestion {
  id: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
}

export interface StartedMcqSession {
  sessionId: string;
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  difficulty: Difficulty;
  timeLimitSeconds: number;
  startedAt: string;
  expiresAt: string;
  questions: ClientMcqQuestion[];
}

export interface McqReviewItem {
  questionId: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface TopicStat {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface AiPerformanceAnalysis {
  generatedAt: string;
  summary: string;
  strongAreas: string[];
  weakAreas: string[];
  topicsToImprove: string[];
  learningRecommendations: string[];
  suggestedPracticeTopics: string[];
}

export interface PublicTestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
}

export interface CodingChallengePublic {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  subtopicId?: string;
  subtopicName?: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  supportedLanguages: CodingLanguage[];
  starterCode: Record<CodingLanguage, string>;
  sampleTestCases: PublicTestCase[];
  hiddenTestCaseCount: number;
}

export interface CodingTestResult {
  testId: string;
  label: string;
  visibility: 'public' | 'hidden';
  passed: boolean;
  input?: string;
  expectedOutput?: string;
  predictedOutput: string;
  explanation: string;
}

export interface CodingEvaluationResult {
  syntaxValid: boolean;
  compileMessage: string;
  passedCount: number;
  totalCount: number;
  percentage: number;
  timeComplexity: string;
  spaceComplexity: string;
  feedback: string;
  testResults: CodingTestResult[];
  evaluationMethod: 'server-static-trace';
}

export interface AssessmentAttemptSummary {
  id: string;
  type: 'mcq' | 'coding';
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  difficulty: Difficulty;
  challengeTitle?: string;
  language?: CodingLanguage;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredCount: number;
  score: number;
  percentage: number;
  proficiencyLevel: ProficiencyLevel;
  timeSpentSeconds: number;
  completedAt: string;
  hasAiAnalysis: boolean;
}

export interface AssessmentAttemptDetail extends AssessmentAttemptSummary {
  topicBreakdown: TopicStat[];
  mcqReview?: McqReviewItem[];
  codingSubmission?: {
    challengeId: string;
    challengeTitle: string;
    language: CodingLanguage;
    sourceCode: string;
    evaluation: CodingEvaluationResult;
  };
  aiAnalysis?: AiPerformanceAnalysis;
}

export interface DashboardData {
  user: StudentUser;
  totalCompleted: number;
  averagePercentage: number;
  bestPercentage: number;
  codingCompleted: number;
  totalSubtopicsCompleted: number;
  totalSubtopicsAvailable: number;
  recentAttempts: AssessmentAttemptSummary[];
  categoryProgress: {
    categoryId: CategoryId;
    categoryName: string;
    shortName: string;
    attempts: number;
    latestScore: number | null;
    bestScore: number | null;
    averageScore: number | null;
    completedSubtopics: number;
    totalSubtopics: number;
  }[];
  timeline: {
    date: string;
    label: string;
    percentage: number;
    categoryName: string;
    type: 'mcq' | 'coding';
  }[];
  categories: SkillCategory[];
}

// ============================================================
// SKILLDECAY PREDICTOR — Modules 1 through 7 Shared Types
// ============================================================

export interface LoginMonthDay {
  date: string; // YYYY-MM-DD in student's timezone
  dayNumber: number;
  loggedIn: boolean;
  isToday: boolean;
}

export interface LoginStreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string | null;
  timezone: string;
  totalLoginDays: number;
  loginDates: string[];
  monthLabel: string;
  monthStartWeekday: number; // 0 (Sun) - 6 (Sat)
  monthDays: LoginMonthDay[];
}

export interface LearningDayActivity {
  date: string;
  activitiesCount: number;
  mcqCount: number;
  codingCount: number;
  revisionCount: number;
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
}

export interface LearningStreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastLearningDate: string | null;
  activeDaysCount: number;
  totalCorrectAnswers: number;
  totalAttemptedQuestions: number;
  overallAccuracy: number;
  dailyActivities: LearningDayActivity[];
}

export type RetentionStatus =
  | 'Good Retention'
  | 'Revision Recommended'
  | 'Reassessment Needed';

export interface TopicScoreSnapshot {
  date: string;
  percentage: number;
  type: 'mcq' | 'coding' | 'revision';
  difficulty: Difficulty;
}

export interface TopicRetentionItem {
  key: string;
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  displayName: string;
  initialScore: number;
  latestScore: number;
  recentAccuracy: number;
  previousScores: TopicScoreSnapshot[];
  lastPracticeDate: string;
  daysSinceLastPractice: number;
  completedAssessments: number;
  difficulty: Difficulty;
  retentionIndex: number; // 0-100 estimated revision-risk indicator
  status: RetentionStatus;
  reason: string;
  isDueForRevision: boolean;
  supportsCoding: boolean;
}

export type RevisionQuestionType = 'mcq' | 'conceptual';

export interface ClientRevisionQuestion {
  id: string;
  type: RevisionQuestionType;
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  topicLabel: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options?: [string, string, string, string];
  hint?: string;
}

export interface StartedRevisionSession {
  sessionId: string;
  title: string;
  questionCount: number;
  timeLimitSeconds: number;
  startedAt: string;
  expiresAt: string;
  targetTopics: {
    key: string;
    categoryId: CategoryId;
    categoryName: string;
    subtopicId?: string;
    subtopicName?: string;
    previousScore: number;
    supportsCoding: boolean;
  }[];
  questions: ClientRevisionQuestion[];
}

export interface RevisionQuestionReview {
  questionId: string;
  type: RevisionQuestionType;
  topicLabel: string;
  categoryName: string;
  subtopicName?: string;
  prompt: string;
  codeSnippet?: string;
  options?: [string, string, string, string];
  selectedIndex?: number | null;
  correctIndex?: number;
  studentTextAnswer?: string;
  referenceAnswer?: string;
  isCorrect: boolean;
  scoreEarned: number; // 0 to 1
  explanation: string;
}

export interface RevisionTopicComparison {
  key: string;
  topicName: string;
  categoryId: CategoryId;
  subtopicId?: string;
  previousScore: number;
  currentScore: number;
  delta: number;
  needsFurtherRevision: boolean;
}

export interface RevisionAssessmentResult {
  id: string;
  title: string;
  completedAt: string;
  timeSpentSeconds: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  percentage: number;
  proficiencyLevel: ProficiencyLevel;
  previousVsCurrent: RevisionTopicComparison[];
  conceptsToRevise: string[];
  summaryFeedback: string;
  review: RevisionQuestionReview[];
}

export interface RetentionHeatmapDay {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
  activitiesCount: number;
  accuracy: number | null;
  loggedIn: boolean;
}

export interface RetentionAnalyticsData {
  loginStreak: LoginStreakInfo;
  learningStreak: LearningStreakInfo;
  overallRetentionIndicator: number | null;
  goodCount: number;
  recommendedCount: number;
  reassessmentCount: number;
  dueForRevisionCount: number;
  topics: TopicRetentionItem[];
  dueForRevision: TopicRetentionItem[];
  scoreComparison: {
    topic: string;
    fullName: string;
    initialScore: number;
    latestScore: number;
    daysSince: number;
  }[];
  accuracyTrend: {
    date: string;
    label: string;
    accuracy: number;
    questions: number;
    activities: number;
  }[];
  heatmapDays: RetentionHeatmapDay[];
  recentRevisions: Omit<RevisionAssessmentResult, 'review'>[];
}

export type InterviewTopicId =
  | 'java'
  | 'python'
  | 'c'
  | 'cpp'
  | 'data-structures'
  | 'dbms'
  | 'sql'
  | 'operating-systems'
  | 'computer-networks'
  | 'aptitude'
  | 'communication-skills';

export interface InterviewTopicMeta {
  id: InterviewTopicId;
  name: string;
  group: 'Programming' | 'Core CS' | 'Placement Skills';
  description: string;
  supportsCoding: boolean;
  defaultLanguage?: CodingLanguage;
  sampleFocus: Record<Difficulty, string>;
}

export interface InterviewTurnEvaluation {
  correctnessScore: number; // 0-100
  clarityScore: number; // 0-100
  conceptualScore: number; // 0-100
  codingAccuracyScore: number | null; // 0-100 when coding turn
  feedback: string;
  strengths: string[];
  improvements: string[];
  nextRecommendedDifficulty: Difficulty;
  evaluatedAt: string;
}

export interface InterviewTurn {
  id: string;
  turnNumber: number;
  question: string;
  questionType: 'conceptual' | 'coding' | 'scenario';
  difficulty: Difficulty;
  isFollowUp: boolean;
  language?: CodingLanguage;
  starterCode?: string;
  expectedFocus?: string;
  studentAnswer?: string;
  studentCode?: string;
  evaluation?: InterviewTurnEvaluation;
  askedAt: string;
}

export interface InterviewReadinessReport {
  generatedAt: string;
  technicalKnowledge: number;
  conceptualUnderstanding: number;
  problemSolvingAbility: number;
  answerClarity: number;
  codingAccuracy: number | null;
  overallReadiness: number;
  summary: string;
  recommendedTopics: string[];
  strengths: string[];
}

export interface InterviewSessionSummary {
  id: string;
  topicId: InterviewTopicId;
  topicName: string;
  initialDifficulty: Difficulty;
  currentDifficulty: Difficulty;
  mode: 'mixed' | 'conceptual' | 'coding';
  turnsAnswered: number;
  totalTurns: number;
  status: 'active' | 'completed';
  startedAt: string;
  completedAt?: string;
  overallReadiness: number | null;
}

export interface InterviewSessionDetail extends InterviewSessionSummary {
  turns: InterviewTurn[];
  report?: InterviewReadinessReport;
}

export interface RoadmapTask {
  id: string;
  dayLabel: string;
  priority: 'High' | 'Medium' | 'Low';
  activityType: 'revise-notes' | 'mcq-practice' | 'coding-exercise' | 'interview-prep';
  categoryId?: CategoryId;
  subtopicId?: string;
  topicName: string;
  title: string;
  shortNotes: string;
  practiceQuestions: string[];
  codingExerciseHint?: string;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
}

export interface RevisionRoadmap {
  id: string;
  generatedAt: string;
  focusSummary: string;
  basedOnCounts: {
    retentionTopics: number;
    dueForRevision: number;
    interviewSessions: number;
  };
  tasks: RoadmapTask[];
}

