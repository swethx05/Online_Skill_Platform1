import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  AssessmentAttemptDetail,
  CategoryId,
  CodingLanguage,
  DashboardData,
  Difficulty,
  InterviewReadinessReport,
  InterviewSessionDetail,
  InterviewTurn,
  McqReviewItem,
  RetentionAnalyticsData,
  RevisionAssessmentResult,
  RevisionQuestionReview,
  RevisionRoadmap,
  RevisionTopicComparison,
  StudentUser,
  TopicStat,
} from './shared/types.ts';
import {
  getCategoryById,
  getPublicCodingChallenges,
  getQuestionById,
  getServerCodingChallengeById,
  languageDisplayName,
  pickQuestionsForAssessment,
  SKILL_CATEGORIES,
} from './server/catalog.ts';
import {
  ALL_SUBTOPICS,
  getSubtopicById,
  getSubtopicsByCategory,
} from './server/subtopics.ts';
import {
  evaluateCodingSubmission,
  evaluateInterviewTurnAndFollowUp,
  generateInterviewQuestion,
  generateInterviewSummaryNarratives,
  generatePerformanceAnalysis,
  generatePersonalizedRoadmap,
  generateRevisionQuestions,
  generateTopicCodingChallenge,
  generateTopicMcqs,
  gradeConceptualRevisionAnswers,
} from './server/gemini.ts';
import {
  buildHeatmapDays,
  buildLearningStreakInfo,
  buildLoginStreakInfo,
  buildTopicRetentionItems,
  formatDayInTimezone,
} from './server/retention.ts';
import { getInterviewTopicById, INTERVIEW_TOPICS } from './server/interviewTopics.ts';
import {
  attachAiAnalysisToAttempt,
  computeProficiency,
  computeSubtopicProgressForUser,
  createMcqSession,
  createRevisionSession,
  createSessionToken,
  createUser,
  findUserByEmail,
  getAskedQuestionPromptsForUser,
  getAttemptForUser,
  getAttemptsByUser,
  getDynamicChallengeById,
  getInterviewSessionForUser,
  getInterviewSessionsForUser,
  getLoginDatesForUser,
  getMcqSessionById,
  getRevisionResultForUser,
  getRevisionResultsForUser,
  getRevisionSessionById,
  getRoadmapForUser,
  getUserTimezone,
  markMcqSessionSubmitted,
  markRevisionSessionSubmitted,
  recordStudentLogin,
  saveAttempt,
  saveDynamicChallenge,
  saveInterviewSession,
  saveRevisionResult,
  saveRoadmapForUser,
  toAttemptSummary,
  toInterviewSummary,
  toggleRoadmapTaskForUser,
  verifyPassword,
  verifySessionToken,
} from './server/store.ts';

interface AuthRequest extends Request {
  user?: StudentUser;
}

const VALID_DIFFICULTIES = new Set<Difficulty>(['Beginner', 'Intermediate', 'Advanced']);
const VALID_LANGUAGES = new Set<CodingLanguage>(['c', 'cpp', 'java', 'python']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const user = verifySessionToken(token);
  if (!user) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  req.user = user;
  next();
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'AI service key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.toLowerCase().includes('rate limit')
  ) {
    return {
      status: 429,
      message: 'AI quota reached for the moment. Please try again shortly.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'The server Gemini API key could not be authorized. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.toLowerCase().includes('timeout') || raw.toLowerCase().includes('aborted')) {
    return {
      status: 504,
      message: 'The AI service took too long to respond. Please try again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI analysis service right now. Please try again.',
  };
}

function mapLanguageToCategoryId(lang: CodingLanguage): CategoryId {
  switch (lang) {
    case 'c':
      return 'c-programming';
    case 'cpp':
      return 'cpp';
    case 'java':
      return 'java';
    case 'python':
      return 'python';
  }
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Basic security headers (do not set X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- Auth Routes ---
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const user = createUser(fullName, email, password);
    recordStudentLogin(user.id, req.body?.timezone);
    const token = createSessionToken(user.id);
    res.status(201).json({ token, user });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please provide both a valid email and password.' });
      return;
    }

    const stored = findUserByEmail(email);
    if (!stored || !verifyPassword(password, stored.passwordSalt, stored.passwordHash)) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }

    recordStudentLogin(stored.id, req.body?.timezone);
    const token = createSessionToken(stored.id);
    res.json({
      token,
      user: {
        id: stored.id,
        fullName: stored.fullName,
        email: stored.email,
        createdAt: stored.createdAt,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res: Response) => {
    res.json({ user: req.user });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // --- Catalog ---
  app.get('/api/categories', (_req: Request, res: Response) => {
    res.json({ categories: SKILL_CATEGORIES });
  });

  // --- Hierarchical Subtopics ---
  app.get('/api/skills/:categoryId/subtopics', requireAuth, (req: AuthRequest, res: Response) => {
    const categoryId = String(req.params.categoryId ?? '');
    const category = getCategoryById(categoryId);
    if (!category) {
      res.status(404).json({ error: 'Skill category not found.' });
      return;
    }

    const subtopics = getSubtopicsByCategory(category.id).map((st) => ({
      ...st,
      progress: computeSubtopicProgressForUser(req.user!.id, st.id),
    }));
    const completedCount = subtopics.filter((st) => st.progress.completed).length;

    res.json({
      category,
      completedCount,
      totalCount: subtopics.length,
      subtopics,
    });
  });

  // --- Student Dashboard ---
  app.get('/api/dashboard', requireAuth, (req: AuthRequest, res: Response) => {
    const user = req.user!;
    const attempts = getAttemptsByUser(user.id);
    const totalCompleted = attempts.length;
    const codingCompleted = attempts.filter((a) => a.type === 'coding').length;
    const averagePercentage =
      totalCompleted > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / totalCompleted)
        : 0;
    const bestPercentage =
      totalCompleted > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 0;

    const completedSubtopicIds = new Set(
      attempts.map((a) => a.subtopicId).filter((id): id is string => Boolean(id))
    );

    const categoryProgress = SKILL_CATEGORIES.map((cat) => {
      const catAttempts = attempts.filter((a) => a.categoryId === cat.id);
      const catSubtopics = getSubtopicsByCategory(cat.id);
      const completedSubtopics = catSubtopics.filter((s) =>
        completedSubtopicIds.has(s.id)
      ).length;
      return {
        categoryId: cat.id,
        categoryName: cat.name,
        shortName: cat.shortName,
        attempts: catAttempts.length,
        latestScore: catAttempts.length > 0 ? catAttempts[0].percentage : null,
        bestScore: catAttempts.length > 0 ? Math.max(...catAttempts.map((a) => a.percentage)) : null,
        averageScore:
          catAttempts.length > 0
            ? Math.round(catAttempts.reduce((s, a) => s + a.percentage, 0) / catAttempts.length)
            : null,
        completedSubtopics,
        totalSubtopics: catSubtopics.length,
      };
    });

    const timeline = [...attempts]
      .reverse()
      .slice(-12)
      .map((a, idx) => ({
        date: a.completedAt,
        label: `#${idx + 1}`,
        percentage: a.percentage,
        categoryName: a.subtopicName ? `${a.categoryName} · ${a.subtopicName}` : a.categoryName,
        type: a.type,
      }));

    const data: DashboardData = {
      user,
      totalCompleted,
      averagePercentage,
      bestPercentage,
      codingCompleted,
      totalSubtopicsCompleted: completedSubtopicIds.size,
      totalSubtopicsAvailable: ALL_SUBTOPICS.length,
      recentAttempts: attempts.slice(0, 6).map(toAttemptSummary),
      categoryProgress,
      timeline,
      categories: SKILL_CATEGORIES,
    };

    res.json(data);
  });

  // --- MCQ Assessment Routes ---
  app.post('/api/assessments/start', requireAuth, async (req: AuthRequest, res: Response) => {
    const categoryId = typeof req.body?.categoryId === 'string' ? req.body.categoryId : '';
    const subtopicId =
      typeof req.body?.subtopicId === 'string' && req.body.subtopicId.trim()
        ? req.body.subtopicId.trim()
        : undefined;
    const difficulty =
      typeof req.body?.difficulty === 'string'
        ? (req.body.difficulty as Difficulty)
        : 'Beginner';

    const category = getCategoryById(categoryId);
    if (!category) {
      res.status(400).json({ error: 'Invalid skill category selected.' });
      return;
    }
    if (!VALID_DIFFICULTIES.has(difficulty)) {
      res.status(400).json({ error: 'Invalid difficulty level selected.' });
      return;
    }

    let picked;
    let resolvedSubtopicId: string | undefined;
    let resolvedSubtopicName: string | undefined;

    if (subtopicId) {
      const subtopic = getSubtopicById(subtopicId);
      if (!subtopic || subtopic.categoryId !== category.id) {
        res.status(404).json({ error: 'Selected subtopic was not found in this skill category.' });
        return;
      }
      resolvedSubtopicId = subtopic.id;
      resolvedSubtopicName = subtopic.name;
      try {
        picked = await generateTopicMcqs(category.id, category.name, subtopic.name, difficulty);
      } catch (err) {
        console.error('Topic MCQ generation error:', err);
        const formatted = formatGeminiError(err);
        res.status(formatted.status).json({ error: formatted.message });
        return;
      }
    } else {
      picked = pickQuestionsForAssessment(category.id, difficulty, 10);
    }

    const timeLimitSeconds = category.defaultDurationMinutes * 60;
    const now = Date.now();
    const startedAt = new Date(now).toISOString();
    const expiresAt = new Date(now + timeLimitSeconds * 1000).toISOString();
    const sessionId = `mcq_${crypto.randomUUID()}`;

    createMcqSession({
      sessionId,
      userId: req.user!.id,
      categoryId: category.id,
      ...(resolvedSubtopicId ? { subtopicId: resolvedSubtopicId } : {}),
      ...(resolvedSubtopicName ? { subtopicName: resolvedSubtopicName } : {}),
      difficulty,
      questionIds: picked.map((q) => q.id),
      ...(resolvedSubtopicId ? { generatedQuestions: picked } : {}),
      timeLimitSeconds,
      startedAt,
      expiresAt,
      submitted: false,
    });

    // Strictly strip correctIndex and explanation before returning to client
    const sanitizedQuestions = picked.map((q) => ({
      id: q.id,
      topic: q.topic,
      difficulty: q.difficulty,
      prompt: q.prompt,
      ...(q.codeSnippet ? { codeSnippet: q.codeSnippet } : {}),
      options: q.options,
    }));

    res.status(201).json({
      sessionId,
      categoryId: category.id,
      categoryName: category.name,
      ...(resolvedSubtopicId ? { subtopicId: resolvedSubtopicId } : {}),
      ...(resolvedSubtopicName ? { subtopicName: resolvedSubtopicName } : {}),
      difficulty,
      timeLimitSeconds,
      startedAt,
      expiresAt,
      questions: sanitizedQuestions,
    });
  });

  app.post('/api/assessments/submit', requireAuth, (req: AuthRequest, res: Response) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
    const rawAnswers = req.body?.answers;

    const session = getMcqSessionById(sessionId);
    if (!session || session.userId !== req.user!.id) {
      res.status(404).json({ error: 'Assessment session not found for your account.' });
      return;
    }
    if (session.submitted) {
      res.status(409).json({ error: 'This assessment session has already been submitted.' });
      return;
    }

    const answersMap: Record<string, number | null> =
      rawAnswers && typeof rawAnswers === 'object' && !Array.isArray(rawAnswers)
        ? (rawAnswers as Record<string, number | null>)
        : {};

    const category = getCategoryById(session.categoryId);
    const startedMs = new Date(session.startedAt).getTime();
    const elapsedSeconds = Math.min(
      session.timeLimitSeconds,
      Math.max(1, Math.round((Date.now() - startedMs) / 1000))
    );

    const review: McqReviewItem[] = [];
    const topicBuckets = new Map<string, { correct: number; total: number }>();

    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unansweredCount = 0;

    const generatedById = new Map(
      (session.generatedQuestions ?? []).map((item) => [item.id, item])
    );

    for (const qId of session.questionIds) {
      const q = generatedById.get(qId) ?? getQuestionById(qId);
      if (!q) continue;

      const candidate = answersMap[q.id];
      const selectedIndex =
        typeof candidate === 'number' && Number.isInteger(candidate) && candidate >= 0 && candidate <= 3
          ? candidate
          : null;

      const isCorrect = selectedIndex === q.correctIndex;
      if (selectedIndex === null) {
        unansweredCount += 1;
      } else if (isCorrect) {
        correctAnswers += 1;
      } else {
        incorrectAnswers += 1;
      }

      const bucket = topicBuckets.get(q.topic) ?? { correct: 0, total: 0 };
      bucket.total += 1;
      if (isCorrect) bucket.correct += 1;
      topicBuckets.set(q.topic, bucket);

      review.push({
        questionId: q.id,
        topic: q.topic,
        difficulty: q.difficulty,
        prompt: q.prompt,
        ...(q.codeSnippet ? { codeSnippet: q.codeSnippet } : {}),
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = review.length;
    const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const topicBreakdown: TopicStat[] = Array.from(topicBuckets.entries())
      .map(([topic, stat]) => ({
        topic,
        correct: stat.correct,
        total: stat.total,
        percentage: Math.round((stat.correct / stat.total) * 100),
      }))
      .sort((a, b) => a.percentage - b.percentage);

    const attempt: AssessmentAttemptDetail = {
      id: `att_${crypto.randomUUID()}`,
      type: 'mcq',
      categoryId: session.categoryId,
      categoryName: category?.name ?? session.categoryId,
      ...(session.subtopicId ? { subtopicId: session.subtopicId } : {}),
      ...(session.subtopicName ? { subtopicName: session.subtopicName } : {}),
      difficulty: session.difficulty,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      unansweredCount,
      score: correctAnswers,
      percentage,
      proficiencyLevel: computeProficiency(percentage),
      timeSpentSeconds: elapsedSeconds,
      completedAt: new Date().toISOString(),
      hasAiAnalysis: false,
      topicBreakdown,
      mcqReview: review,
    };

    markMcqSessionSubmitted(sessionId);
    saveAttempt(req.user!.id, attempt);

    res.status(201).json({ result: attempt });
  });

  // --- Coding Assessment Routes ---
  app.get('/api/coding/challenges', requireAuth, (_req: AuthRequest, res: Response) => {
    res.json({ challenges: getPublicCodingChallenges() });
  });

  app.post('/api/coding/generate', requireAuth, async (req: AuthRequest, res: Response) => {
    const categoryId = typeof req.body?.categoryId === 'string' ? req.body.categoryId : '';
    const subtopicId = typeof req.body?.subtopicId === 'string' ? req.body.subtopicId : '';
    const difficulty =
      typeof req.body?.difficulty === 'string'
        ? (req.body.difficulty as Difficulty)
        : 'Intermediate';
    const language =
      typeof req.body?.language === 'string'
        ? (req.body.language as CodingLanguage)
        : 'python';

    const category = getCategoryById(categoryId);
    const subtopic = getSubtopicById(subtopicId);
    if (!category || !subtopic || subtopic.categoryId !== category.id) {
      res.status(404).json({ error: 'Selected skill subtopic was not found.' });
      return;
    }
    if (!subtopic.supportsCoding) {
      res.status(400).json({ error: 'Coding challenges are not configured for this conceptual subtopic.' });
      return;
    }
    if (!VALID_DIFFICULTIES.has(difficulty) || !VALID_LANGUAGES.has(language)) {
      res.status(400).json({ error: 'Invalid difficulty or programming language.' });
      return;
    }

    try {
      const serverChallenge = await generateTopicCodingChallenge(
        category.name,
        subtopic.id,
        subtopic.name,
        difficulty,
        language
      );
      saveDynamicChallenge(serverChallenge);
      const { testCases: _tc, referenceNotes: _rn, ...publicChallenge } = serverChallenge;
      res.status(201).json({ challenge: publicChallenge });
    } catch (err) {
      console.error('Topic coding generation error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/coding/run', requireAuth, async (req: AuthRequest, res: Response) => {
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId : '';
    const language = typeof req.body?.language === 'string' ? (req.body.language as CodingLanguage) : 'python';
    const sourceCode = typeof req.body?.sourceCode === 'string' ? req.body.sourceCode : '';

    const challenge =
      getServerCodingChallengeById(challengeId) ?? getDynamicChallengeById(challengeId);
    if (!challenge) {
      res.status(404).json({ error: 'Coding challenge not found.' });
      return;
    }
    if (!VALID_LANGUAGES.has(language)) {
      res.status(400).json({ error: 'Unsupported programming language.' });
      return;
    }
    if (!sourceCode.trim() || sourceCode.length > 20000) {
      res.status(400).json({ error: 'Please enter valid source code (up to 20,000 characters).' });
      return;
    }

    try {
      const publicCases = challenge.testCases.filter((tc) => tc.visibility === 'public');
      const evaluation = await evaluateCodingSubmission(challenge, language, sourceCode, publicCases, false);
      res.json({ evaluation });
    } catch (err) {
      console.error('Coding sample run error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/coding/submit', requireAuth, async (req: AuthRequest, res: Response) => {
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId : '';
    const language = typeof req.body?.language === 'string' ? (req.body.language as CodingLanguage) : 'python';
    const sourceCode = typeof req.body?.sourceCode === 'string' ? req.body.sourceCode : '';
    const elapsedRaw = typeof req.body?.timeSpentSeconds === 'number' ? req.body.timeSpentSeconds : 60;
    const timeSpentSeconds = Math.max(1, Math.min(7200, Math.round(elapsedRaw)));

    const challenge =
      getServerCodingChallengeById(challengeId) ?? getDynamicChallengeById(challengeId);
    if (!challenge) {
      res.status(404).json({ error: 'Coding challenge not found.' });
      return;
    }
    if (!VALID_LANGUAGES.has(language)) {
      res.status(400).json({ error: 'Unsupported programming language.' });
      return;
    }
    if (!sourceCode.trim() || sourceCode.length > 20000) {
      res.status(400).json({ error: 'Please enter valid source code (up to 20,000 characters).' });
      return;
    }

    try {
      const evaluation = await evaluateCodingSubmission(
        challenge,
        language,
        sourceCode,
        challenge.testCases,
        true
      );

      const categoryId = challenge.subtopicId
        ? (getSubtopicById(challenge.subtopicId)?.categoryId ?? mapLanguageToCategoryId(language))
        : mapLanguageToCategoryId(language);
      const categoryObj = getCategoryById(categoryId);
      const incorrectAnswers = evaluation.totalCount - evaluation.passedCount;

      const attempt: AssessmentAttemptDetail = {
        id: `att_${crypto.randomUUID()}`,
        type: 'coding',
        categoryId,
        categoryName: categoryObj?.name ?? `${languageDisplayName(language)} Coding`,
        ...(challenge.subtopicId ? { subtopicId: challenge.subtopicId } : {}),
        ...(challenge.subtopicName ? { subtopicName: challenge.subtopicName } : {}),
        difficulty: challenge.difficulty,
        challengeTitle: challenge.title,
        language,
        totalQuestions: evaluation.totalCount,
        correctAnswers: evaluation.passedCount,
        incorrectAnswers,
        unansweredCount: 0,
        score: evaluation.passedCount,
        percentage: evaluation.percentage,
        proficiencyLevel: computeProficiency(evaluation.percentage),
        timeSpentSeconds,
        completedAt: new Date().toISOString(),
        hasAiAnalysis: false,
        topicBreakdown: [
          {
            topic: challenge.subtopicName ?? challenge.category,
            correct: evaluation.passedCount,
            total: evaluation.totalCount,
            percentage: evaluation.percentage,
          },
        ],
        codingSubmission: {
          challengeId: challenge.id,
          challengeTitle: challenge.title,
          language,
          sourceCode,
          evaluation,
        },
      };

      saveAttempt(req.user!.id, attempt);
      res.status(201).json({ result: attempt });
    } catch (err) {
      console.error('Coding submission error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // --- History & AI Performance Analysis ---
  app.get('/api/history', requireAuth, (req: AuthRequest, res: Response) => {
    const attempts = getAttemptsByUser(req.user!.id);
    res.json({
      attempts: attempts.map(toAttemptSummary),
    });
  });

  app.get('/api/history/:id', requireAuth, (req: AuthRequest, res: Response) => {
    const attemptId = String(req.params.id ?? '');
    const attempt = getAttemptForUser(req.user!.id, attemptId);
    if (!attempt) {
      res.status(404).json({ error: 'Assessment report not found.' });
      return;
    }
    res.json({ attempt });
  });

  app.post('/api/history/:id/analyze', requireAuth, async (req: AuthRequest, res: Response) => {
    const attemptId = String(req.params.id ?? '');
    const attempt = getAttemptForUser(req.user!.id, attemptId);
    if (!attempt) {
      res.status(404).json({ error: 'Assessment report not found.' });
      return;
    }

    if (attempt.aiAnalysis) {
      res.json({ analysis: attempt.aiAnalysis });
      return;
    }

    try {
      const priorAttempts = getAttemptsByUser(req.user!.id);
      const analysis = await generatePerformanceAnalysis(req.user!.fullName, attempt, priorAttempts);
      attachAiAnalysisToAttempt(req.user!.id, attemptId, analysis);
      res.json({ analysis });
    } catch (err) {
      console.error('AI analysis error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // ============================================================
  // SKILLDECAY PREDICTOR: Streaks, Retention & Revision (Modules 1-4)
  // ============================================================
  app.get('/api/retention/overview', requireAuth, (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const tzQuery = typeof req.query.tz === 'string' ? req.query.tz : undefined;
    const timeZone = tzQuery || getUserTimezone(userId);
    // Keep daily login tracked if the authenticated student opens their workspace on a new day
    const loginDates = getLoginDatesForUser(userId);
    const attempts = getAttemptsByUser(userId);
    const revisions = getRevisionResultsForUser(userId);

    const loginStreak = buildLoginStreakInfo(loginDates, timeZone);
    const learningStreak = buildLearningStreakInfo(attempts, revisions, timeZone);
    const topics = buildTopicRetentionItems(attempts, revisions, timeZone);
    const dueForRevision = topics.filter((t) => t.isDueForRevision);

    const goodCount = topics.filter((t) => t.status === 'Good Retention').length;
    const recommendedCount = topics.filter((t) => t.status === 'Revision Recommended').length;
    const reassessmentCount = topics.filter((t) => t.status === 'Reassessment Needed').length;

    const overallRetentionIndicator =
      topics.length > 0
        ? Math.round(topics.reduce((sum, t) => sum + t.retentionIndex, 0) / topics.length)
        : null;

    const scoreComparison = topics.slice(0, 10).map((t) => ({
      topic: t.subtopicName
        ? t.subtopicName.length > 16
          ? `${t.subtopicName.slice(0, 15)}…`
          : t.subtopicName
        : t.categoryName.length > 16
          ? `${t.categoryName.slice(0, 15)}…`
          : t.categoryName,
      fullName: t.displayName,
      initialScore: t.initialScore,
      latestScore: t.latestScore,
      daysSince: t.daysSinceLastPractice,
    }));

    const accuracyTrend = [...learningStreak.dailyActivities]
      .reverse()
      .slice(-14)
      .map((d) => ({
        date: d.date,
        label: d.date.slice(5),
        accuracy: d.accuracy,
        questions: d.totalQuestions,
        activities: d.activitiesCount,
      }));

    const heatmapDays = buildHeatmapDays(loginDates, learningStreak.dailyActivities, timeZone, 84);

    const payload: RetentionAnalyticsData = {
      loginStreak,
      learningStreak,
      overallRetentionIndicator,
      goodCount,
      recommendedCount,
      reassessmentCount,
      dueForRevisionCount: dueForRevision.length,
      topics,
      dueForRevision,
      scoreComparison,
      accuracyTrend,
      heatmapDays,
      recentRevisions: revisions.slice(0, 10).map(({ review: _rev, ...summary }) => summary),
    };

    res.json(payload);
  });

  app.post('/api/retention/start', requireAuth, async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const requestedCount = Number(req.body?.questionCount);
    const questionCount = Number.isFinite(requestedCount)
      ? Math.max(5, Math.min(10, Math.round(requestedCount)))
      : 7;
    const requestedKeys: string[] = Array.isArray(req.body?.topicKeys)
      ? req.body.topicKeys.filter((k: unknown): k is string => typeof k === 'string')
      : [];

    const attempts = getAttemptsByUser(userId);
    const revisions = getRevisionResultsForUser(userId);
    const timeZone = getUserTimezone(userId);
    const allTopics = buildTopicRetentionItems(attempts, revisions, timeZone);

    if (allTopics.length === 0) {
      res.status(400).json({
        error:
          'Complete at least one skill assessment first so SkillDecay Predictor can build a personalized revision test from your completed topics.',
      });
      return;
    }

    let targets =
      requestedKeys.length > 0
        ? allTopics.filter((t) => requestedKeys.includes(t.key))
        : allTopics.filter((t) => t.isDueForRevision);

    if (targets.length === 0) {
      targets = allTopics.slice(0, Math.min(3, allTopics.length));
    } else {
      targets = targets.slice(0, 4);
    }

    try {
      const avoidPrompts = getAskedQuestionPromptsForUser(userId);
      const generated = await generateRevisionQuestions(
        targets.map((t) => ({
          key: t.key,
          categoryId: t.categoryId,
          categoryName: t.categoryName,
          subtopicId: t.subtopicId,
          subtopicName: t.subtopicName,
          difficulty: t.difficulty,
          previousScore: t.latestScore,
        })),
        questionCount,
        avoidPrompts
      );

      const timeLimitSeconds = Math.max(300, generated.length * 90);
      const now = Date.now();
      const sessionId = `rvs_${crypto.randomUUID()}`;
      const startedAt = new Date(now).toISOString();
      const expiresAt = new Date(now + timeLimitSeconds * 1000).toISOString();
      const title =
        targets.length === 1
          ? `Revision Check · ${targets[0].subtopicName ?? targets[0].categoryName}`
          : `Retained Knowledge Check (${targets.length} Topics)`;

      const targetTopics = targets.map((t) => ({
        key: t.key,
        categoryId: t.categoryId,
        categoryName: t.categoryName,
        subtopicId: t.subtopicId,
        subtopicName: t.subtopicName,
        previousScore: t.latestScore,
        supportsCoding: t.supportsCoding,
      }));

      createRevisionSession({
        sessionId,
        userId,
        title,
        startedAt,
        expiresAt,
        timeLimitSeconds,
        submitted: false,
        targetTopics,
        questions: generated,
      });

      // Strictly omit answers/referenceAnswers/explanations before sending to browser
      const clientQuestions = generated.map((q) => ({
        id: q.id,
        type: q.type,
        categoryId: q.categoryId,
        categoryName: q.categoryName,
        subtopicId: q.subtopicId,
        subtopicName: q.subtopicName,
        topicLabel: q.topicLabel,
        difficulty: q.difficulty,
        prompt: q.prompt,
        ...(q.codeSnippet ? { codeSnippet: q.codeSnippet } : {}),
        ...(q.options ? { options: q.options } : {}),
        ...(q.hint ? { hint: q.hint } : {}),
      }));

      res.status(201).json({
        sessionId,
        title,
        questionCount: clientQuestions.length,
        timeLimitSeconds,
        startedAt,
        expiresAt,
        targetTopics,
        questions: clientQuestions,
      });
    } catch (err) {
      console.error('Revision assessment generation error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/retention/submit', requireAuth, async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
    const mcqAnswers =
      req.body?.mcqAnswers && typeof req.body.mcqAnswers === 'object'
        ? (req.body.mcqAnswers as Record<string, number | null>)
        : {};
    const textAnswers =
      req.body?.textAnswers && typeof req.body.textAnswers === 'object'
        ? (req.body.textAnswers as Record<string, string>)
        : {};

    const session = getRevisionSessionById(sessionId);
    if (!session || session.userId !== userId) {
      res.status(404).json({ error: 'Revision assessment session not found.' });
      return;
    }
    if (session.submitted) {
      res.status(409).json({ error: 'This revision assessment has already been submitted.' });
      return;
    }

    const conceptualToGrade = session.questions
      .filter((q) => q.type === 'conceptual')
      .map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        referenceAnswer: q.referenceAnswer ?? q.explanation,
        studentAnswer:
          typeof textAnswers[q.id] === 'string' ? textAnswers[q.id].slice(0, 2000) : '',
      }));

    let conceptualGrades = new Map<
      string,
      { scoreEarned: number; isCorrect: boolean; feedback: string }
    >();
    if (conceptualToGrade.length > 0) {
      try {
        conceptualGrades = await gradeConceptualRevisionAnswers(conceptualToGrade);
      } catch (err) {
        console.error('Conceptual revision grading error:', err);
        const formatted = formatGeminiError(err);
        res.status(formatted.status).json({ error: formatted.message });
        return;
      }
    }

    const review: RevisionQuestionReview[] = [];
    const topicBuckets = new Map<string, { earned: number; total: number }>();
    const conceptsToReviseSet = new Set<string>();
    let totalEarned = 0;
    let correctCount = 0;

    for (const q of session.questions) {
      let scoreEarned = 0;
      let isCorrect = false;
      let explanation = q.explanation;
      let selectedIndex: number | null | undefined;
      let studentTextAnswer: string | undefined;

      if (q.type === 'mcq') {
        const rawSel = mcqAnswers[q.id];
        selectedIndex =
          typeof rawSel === 'number' && Number.isInteger(rawSel) && rawSel >= 0 && rawSel <= 3
            ? rawSel
            : null;
        isCorrect = selectedIndex === q.correctIndex;
        scoreEarned = isCorrect ? 1 : 0;
      } else {
        studentTextAnswer =
          typeof textAnswers[q.id] === 'string' ? textAnswers[q.id].trim().slice(0, 2000) : '';
        const graded = conceptualGrades.get(q.id);
        scoreEarned = graded ? graded.scoreEarned : 0;
        isCorrect = graded ? graded.isCorrect : false;
        if (graded?.feedback) {
          explanation = `${graded.feedback} ${q.explanation ? `Key note: ${q.explanation}` : ''}`.trim();
        }
      }

      totalEarned += scoreEarned;
      if (isCorrect) correctCount += 1;
      else conceptsToReviseSet.add(q.topicLabel);

      const bucket = topicBuckets.get(q.targetKey) ?? { earned: 0, total: 0 };
      bucket.earned += scoreEarned;
      bucket.total += 1;
      topicBuckets.set(q.targetKey, bucket);

      review.push({
        questionId: q.id,
        type: q.type,
        topicLabel: q.topicLabel,
        categoryName: q.categoryName,
        subtopicName: q.subtopicName,
        prompt: q.prompt,
        ...(q.codeSnippet ? { codeSnippet: q.codeSnippet } : {}),
        ...(q.options ? { options: q.options, selectedIndex, correctIndex: q.correctIndex } : {}),
        ...(q.type === 'conceptual'
          ? { studentTextAnswer, referenceAnswer: q.referenceAnswer ?? q.explanation }
          : {}),
        isCorrect,
        scoreEarned,
        explanation,
      });
    }

    const totalQuestions = session.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((totalEarned / totalQuestions) * 100) : 0;
    const elapsedSeconds = Math.min(
      session.timeLimitSeconds,
      Math.max(1, Math.round((Date.now() - new Date(session.startedAt).getTime()) / 1000))
    );

    const previousVsCurrent: RevisionTopicComparison[] = session.targetTopics
      .filter((t) => topicBuckets.has(t.key))
      .map((t) => {
        const b = topicBuckets.get(t.key)!;
        const currentScore = Math.round((b.earned / b.total) * 100);
        return {
          key: t.key,
          topicName: t.subtopicName ? `${t.categoryName} · ${t.subtopicName}` : t.categoryName,
          categoryId: t.categoryId,
          subtopicId: t.subtopicId,
          previousScore: t.previousScore,
          currentScore,
          delta: currentScore - t.previousScore,
          needsFurtherRevision: currentScore < 70,
        };
      });

    const conceptsToRevise = Array.from(conceptsToReviseSet).slice(0, 6);
    const summaryFeedback =
      percentage >= 80
        ? `Strong retention check: you scored ${percentage}% across ${totalQuestions} questions. Keep practicing periodically to maintain mastery.`
        : percentage >= 55
          ? `Solid recall (${percentage}%). A quick refresher on ${conceptsToRevise.slice(0, 2).join(' and ') || 'the missed concepts'} will lock these ideas in.`
          : `You scored ${percentage}% on this short check—an ideal signal to revisit ${conceptsToRevise.slice(0, 3).join(', ') || 'the highlighted topics'} before taking a full reassessment.`;

    const result: RevisionAssessmentResult = {
      id: `rvr_${crypto.randomUUID()}`,
      title: session.title,
      completedAt: new Date().toISOString(),
      timeSpentSeconds: elapsedSeconds,
      totalQuestions,
      correctAnswers: Math.round(totalEarned * 10) / 10,
      incorrectAnswers: Math.round((totalQuestions - totalEarned) * 10) / 10,
      score: Math.round(totalEarned * 10) / 10,
      percentage,
      proficiencyLevel: computeProficiency(percentage),
      previousVsCurrent,
      conceptsToRevise,
      summaryFeedback,
      review,
    };

    markRevisionSessionSubmitted(sessionId);
    saveRevisionResult(userId, result);
    res.status(201).json({ result });
  });

  app.get('/api/retention/results/:id', requireAuth, (req: AuthRequest, res: Response) => {
    const result = getRevisionResultForUser(req.user!.id, String(req.params.id ?? ''));
    if (!result) {
      res.status(404).json({ error: 'Revision report not found.' });
      return;
    }
    res.json({ result });
  });

  // ============================================================
  // INTERVIEW ARENA & AI INTERVIEWER (Modules 5 & 6)
  // ============================================================
  app.get('/api/interview/topics', requireAuth, (_req: AuthRequest, res: Response) => {
    res.json({ topics: INTERVIEW_TOPICS });
  });

  app.get('/api/interview/sessions', requireAuth, (req: AuthRequest, res: Response) => {
    const sessions = getInterviewSessionsForUser(req.user!.id).map(toInterviewSummary);
    res.json({ sessions });
  });

  app.get('/api/interview/sessions/:id', requireAuth, (req: AuthRequest, res: Response) => {
    const session = getInterviewSessionForUser(req.user!.id, String(req.params.id ?? ''));
    if (!session) {
      res.status(404).json({ error: 'Interview session not found.' });
      return;
    }
    res.json({ session });
  });

  app.post('/api/interview/start', requireAuth, async (req: AuthRequest, res: Response) => {
    const topicId = typeof req.body?.topicId === 'string' ? req.body.topicId : '';
    const difficulty =
      typeof req.body?.difficulty === 'string'
        ? (req.body.difficulty as Difficulty)
        : 'Beginner';
    const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'mixed';
    const requestedTurns = Number(req.body?.totalTurns);
    const totalTurns = Number.isFinite(requestedTurns)
      ? Math.max(3, Math.min(6, Math.round(requestedTurns)))
      : 4;

    const topic = getInterviewTopicById(topicId);
    if (!topic) {
      res.status(400).json({ error: 'Please select a valid Interview Arena topic.' });
      return;
    }
    if (!VALID_DIFFICULTIES.has(difficulty)) {
      res.status(400).json({ error: 'Please select a valid difficulty level.' });
      return;
    }
    const mode: 'mixed' | 'conceptual' | 'coding' =
      topic.supportsCoding && (rawMode === 'coding' || rawMode === 'mixed')
        ? rawMode
        : 'conceptual';

    try {
      const firstPrompt = await generateInterviewQuestion(
        topic.name,
        difficulty,
        mode,
        topic.supportsCoding,
        topic.defaultLanguage,
        []
      );

      const firstTurn: InterviewTurn = {
        id: `turn_${crypto.randomUUID().slice(0, 8)}`,
        turnNumber: 1,
        question: firstPrompt.question,
        questionType: firstPrompt.questionType,
        difficulty: firstPrompt.difficulty,
        isFollowUp: false,
        ...(firstPrompt.language ? { language: firstPrompt.language } : {}),
        ...(firstPrompt.starterCode ? { starterCode: firstPrompt.starterCode } : {}),
        expectedFocus: firstPrompt.expectedFocus,
        askedAt: new Date().toISOString(),
      };

      const session: InterviewSessionDetail = {
        id: `int_${crypto.randomUUID()}`,
        topicId: topic.id,
        topicName: topic.name,
        initialDifficulty: difficulty,
        currentDifficulty: difficulty,
        mode,
        turnsAnswered: 0,
        totalTurns,
        status: 'active',
        startedAt: new Date().toISOString(),
        overallReadiness: null,
        turns: [firstTurn],
      };

      saveInterviewSession(req.user!.id, session);
      res.status(201).json({ session });
    } catch (err) {
      console.error('Interview start error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/interview/:id/answer', requireAuth, async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const sessionId = String(req.params.id ?? '');
    const answerText = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
    const codeText = typeof req.body?.code === 'string' ? req.body.code : '';

    const session = getInterviewSessionForUser(userId, sessionId);
    if (!session) {
      res.status(404).json({ error: 'Interview session not found.' });
      return;
    }
    if (session.status === 'completed') {
      res.status(409).json({ error: 'This interview session is already completed.' });
      return;
    }

    const currentTurn = session.turns[session.turns.length - 1];
    if (!currentTurn || currentTurn.evaluation) {
      res.status(400).json({ error: 'No active interview question is awaiting an answer.' });
      return;
    }
    if (answerText.length < 3 && codeText.trim().length < 3) {
      res.status(400).json({ error: 'Please write an answer before submitting.' });
      return;
    }
    if (answerText.length > 6000 || codeText.length > 20000) {
      res.status(400).json({ error: 'Response exceeds the maximum allowed length.' });
      return;
    }

    const topic = getInterviewTopicById(session.topicId);
    const shouldGenerateFollowUp = session.turnsAnswered + 1 < session.totalTurns;

    try {
      const result = await evaluateInterviewTurnAndFollowUp({
        topicName: session.topicName,
        currentDifficulty: currentTurn.difficulty,
        question: currentTurn.question,
        questionType: currentTurn.questionType,
        expectedFocus: currentTurn.expectedFocus,
        language: currentTurn.language,
        studentAnswer: answerText || '(Student submitted code only)',
        studentCode: currentTurn.questionType === 'coding' ? codeText : undefined,
        mode: session.mode,
        supportsCoding: Boolean(topic?.supportsCoding),
        defaultLanguage: topic?.defaultLanguage,
        shouldGenerateFollowUp,
        priorQuestions: session.turns.map((t) => t.question),
      });

      currentTurn.studentAnswer = answerText;
      if (currentTurn.questionType === 'coding') {
        currentTurn.studentCode = codeText;
      }
      currentTurn.evaluation = {
        correctnessScore: result.correctnessScore,
        clarityScore: result.clarityScore,
        conceptualScore: result.conceptualScore,
        codingAccuracyScore: result.codingAccuracyScore,
        feedback: result.feedback,
        strengths: result.strengths,
        improvements: result.improvements,
        nextRecommendedDifficulty: result.nextRecommendedDifficulty,
        evaluatedAt: new Date().toISOString(),
      };

      session.turnsAnswered += 1;
      session.currentDifficulty = result.nextRecommendedDifficulty;

      if (shouldGenerateFollowUp && result.followUpQuestion) {
        session.turns.push({
          id: `turn_${crypto.randomUUID().slice(0, 8)}`,
          turnNumber: session.turns.length + 1,
          question: result.followUpQuestion.question,
          questionType: result.followUpQuestion.questionType,
          difficulty: result.followUpQuestion.difficulty,
          isFollowUp: true,
          ...(result.followUpQuestion.language ? { language: result.followUpQuestion.language } : {}),
          ...(result.followUpQuestion.starterCode
            ? { starterCode: result.followUpQuestion.starterCode }
            : {}),
          expectedFocus: result.followUpQuestion.expectedFocus,
          askedAt: new Date().toISOString(),
        });
      }

      saveInterviewSession(userId, session);
      res.json({ session });
    } catch (err) {
      console.error('Interview turn evaluation error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/interview/:id/finish', requireAuth, async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const session = getInterviewSessionForUser(userId, String(req.params.id ?? ''));
    if (!session) {
      res.status(404).json({ error: 'Interview session not found.' });
      return;
    }
    if (session.report && session.status === 'completed') {
      res.json({ session });
      return;
    }

    const evaluatedTurns = session.turns.filter((t) => Boolean(t.evaluation));
    if (evaluatedTurns.length === 0) {
      res.status(400).json({ error: 'Answer at least one question before generating a report.' });
      return;
    }

    const avg = (nums: number[]) =>
      nums.length > 0 ? Math.round(nums.reduce((s, n) => s + n, 0) / nums.length) : 0;

    // Strictly compute numeric readiness metrics from actual evaluated turns (no fabricated AI numbers)
    const technicalKnowledge = avg(evaluatedTurns.map((t) => t.evaluation!.correctnessScore));
    const conceptualUnderstanding = avg(evaluatedTurns.map((t) => t.evaluation!.conceptualScore));
    const answerClarity = avg(evaluatedTurns.map((t) => t.evaluation!.clarityScore));
    const codingScores = evaluatedTurns
      .map((t) => t.evaluation!.codingAccuracyScore)
      .filter((s): s is number => typeof s === 'number');
    const codingAccuracy = codingScores.length > 0 ? avg(codingScores) : null;
    const problemSolvingAbility =
      codingAccuracy !== null
        ? Math.round(technicalKnowledge * 0.5 + codingAccuracy * 0.5)
        : Math.round(technicalKnowledge * 0.6 + conceptualUnderstanding * 0.4);

    const overallParts = [
      technicalKnowledge,
      conceptualUnderstanding,
      problemSolvingAbility,
      answerClarity,
      ...(codingAccuracy !== null ? [codingAccuracy] : []),
    ];
    const overallReadiness = avg(overallParts);

    const strengthsSeen = Array.from(
      new Set(evaluatedTurns.flatMap((t) => t.evaluation!.strengths))
    ).slice(0, 6);
    const improvementsSeen = Array.from(
      new Set(evaluatedTurns.flatMap((t) => t.evaluation!.improvements))
    ).slice(0, 6);

    try {
      const narrative = await generateInterviewSummaryNarratives({
        topicName: session.topicName,
        metrics: {
          technicalKnowledge,
          conceptualUnderstanding,
          problemSolvingAbility,
          answerClarity,
          codingAccuracy,
          overallReadiness,
        },
        improvementsSeen,
        strengthsSeen,
      });

      const report: InterviewReadinessReport = {
        generatedAt: new Date().toISOString(),
        technicalKnowledge,
        conceptualUnderstanding,
        problemSolvingAbility,
        answerClarity,
        codingAccuracy,
        overallReadiness,
        summary: narrative.summary,
        recommendedTopics: narrative.recommendedTopics,
        strengths: narrative.strengths.length > 0 ? narrative.strengths : strengthsSeen,
      };

      session.status = 'completed';
      session.completedAt = new Date().toISOString();
      session.overallReadiness = overallReadiness;
      session.report = report;
      saveInterviewSession(userId, session);
      res.json({ session });
    } catch (err) {
      console.error('Interview finish error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // ============================================================
  // PERSONALIZED REVISION ROADMAP (Module 7)
  // ============================================================
  app.get('/api/roadmap', requireAuth, (req: AuthRequest, res: Response) => {
    const roadmap = getRoadmapForUser(req.user!.id);
    res.json({ roadmap });
  });

  app.post('/api/roadmap/generate', requireAuth, async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const attempts = getAttemptsByUser(userId);
    const revisions = getRevisionResultsForUser(userId);
    const timeZone = getUserTimezone(userId);
    const retentionTopics = buildTopicRetentionItems(attempts, revisions, timeZone);
    const interviews = getInterviewSessionsForUser(userId).filter((s) => s.status === 'completed');

    try {
      const generated = await generatePersonalizedRoadmap({
        studentName: req.user!.fullName,
        retentionTopics: retentionTopics.slice(0, 8).map((t) => ({
          categoryId: t.categoryId,
          subtopicId: t.subtopicId,
          topicName: t.displayName,
          latestScore: t.latestScore,
          daysSinceLastPractice: t.daysSinceLastPractice,
          status: t.status,
          supportsCoding: t.supportsCoding,
        })),
        interviewGaps: interviews.slice(0, 5).map((s) => ({
          topicName: s.topicName,
          overallReadiness: s.overallReadiness,
          recommendedTopics: s.report?.recommendedTopics ?? [],
        })),
      });

      const roadmap: RevisionRoadmap = {
        id: `rm_${crypto.randomUUID()}`,
        generatedAt: new Date().toISOString(),
        focusSummary: generated.focusSummary,
        basedOnCounts: {
          retentionTopics: retentionTopics.length,
          dueForRevision: retentionTopics.filter((t) => t.isDueForRevision).length,
          interviewSessions: interviews.length,
        },
        tasks: generated.tasks.map((t, idx) => ({
          id: `task_${crypto.randomUUID().slice(0, 8)}_${idx + 1}`,
          ...t,
          completed: false,
        })),
      };

      saveRoadmapForUser(userId, roadmap);
      res.status(201).json({ roadmap });
    } catch (err) {
      console.error('Roadmap generation error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.patch('/api/roadmap/tasks/:taskId', requireAuth, (req: AuthRequest, res: Response) => {
    const completed = Boolean(req.body?.completed);
    const updated = toggleRoadmapTaskForUser(
      req.user!.id,
      String(req.params.taskId ?? ''),
      completed
    );
    if (!updated) {
      res.status(404).json({ error: 'Roadmap task not found.' });
      return;
    }
    res.json({ roadmap: updated });
  });

  // --- Health check ---
  app.get('/api/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      geminiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
      categories: SKILL_CATEGORIES.length,
      subtopics: ALL_SUBTOPICS.length,
      interviewTopics: INTERVIEW_TOPICS.length,
      todayUtc: formatDayInTimezone(new Date(), 'UTC'),
    });
  });

  // --- JSON 404 & Error handling for API routes ---
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    if (res.headersSent) return;
    res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
  });

  // --- Vite / Static Frontend Serving ---
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillNova server running at http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start SkillNova server:', err);
  process.exit(1);
});
