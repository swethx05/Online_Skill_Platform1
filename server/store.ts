import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AssessmentAttemptDetail,
  AssessmentAttemptSummary,
  CategoryId,
  Difficulty,
  InterviewSessionDetail,
  InterviewSessionSummary,
  ProficiencyLevel,
  RevisionAssessmentResult,
  RevisionQuestionType,
  RevisionRoadmap,
  StudentUser,
  SubtopicProgress,
} from '../shared/types.ts';
import type { ServerMcqQuestion } from './bank/programming.ts';
import type { ServerCodingChallenge } from './catalog.ts';
import { formatDayInTimezone, sanitizeTimezone } from './retention.ts';

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface ActiveMcqSessionRecord {
  sessionId: string;
  userId: string;
  categoryId: CategoryId;
  subtopicId?: string;
  subtopicName?: string;
  difficulty: Difficulty;
  questionIds: string[];
  generatedQuestions?: ServerMcqQuestion[];
  timeLimitSeconds: number;
  startedAt: string;
  expiresAt: string;
  submitted: boolean;
}

interface PersistedAttempt extends AssessmentAttemptDetail {
  userId: string;
}

export interface LoginEventRecord {
  userId: string;
  date: string; // YYYY-MM-DD in student's timezone
  timestamp: string;
  timezone: string;
}

export interface ServerRevisionQuestion {
  id: string;
  type: RevisionQuestionType;
  targetKey: string;
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  topicLabel: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options?: [string, string, string, string];
  correctIndex?: number;
  hint?: string;
  referenceAnswer?: string;
  explanation: string;
}

export interface ActiveRevisionSessionRecord {
  sessionId: string;
  userId: string;
  title: string;
  startedAt: string;
  expiresAt: string;
  timeLimitSeconds: number;
  submitted: boolean;
  targetTopics: {
    key: string;
    categoryId: CategoryId;
    categoryName: string;
    subtopicId?: string;
    subtopicName?: string;
    previousScore: number;
    supportsCoding: boolean;
  }[];
  questions: ServerRevisionQuestion[];
}

interface PersistedRevisionResult extends RevisionAssessmentResult {
  userId: string;
}

interface PersistedInterviewSession extends InterviewSessionDetail {
  userId: string;
}

interface PersistedRoadmap extends RevisionRoadmap {
  userId: string;
}

interface StoreShape {
  users: StoredUser[];
  sessions: ActiveMcqSessionRecord[];
  attempts: PersistedAttempt[];
  dynamicChallenges: ServerCodingChallenge[];
  loginEvents: LoginEventRecord[];
  userTimezones: Record<string, string>;
  revisionSessions: ActiveRevisionSessionRecord[];
  revisionResults: PersistedRevisionResult[];
  interviewSessions: PersistedInterviewSession[];
  roadmaps: PersistedRoadmap[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'skillnova-store.json');

// Session signing key: read from env or generate ephemeral in-memory secret
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function emptyStore(): StoreShape {
  return {
    users: [],
    sessions: [],
    attempts: [],
    dynamicChallenges: [],
    loginEvents: [],
    userTimezones: {},
    revisionSessions: [],
    revisionResults: [],
    interviewSessions: [],
    roadmaps: [],
  };
}

function loadStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return emptyStore();
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      dynamicChallenges: Array.isArray(parsed.dynamicChallenges) ? parsed.dynamicChallenges : [],
      loginEvents: Array.isArray(parsed.loginEvents) ? parsed.loginEvents : [],
      userTimezones:
        parsed.userTimezones && typeof parsed.userTimezones === 'object'
          ? (parsed.userTimezones as Record<string, string>)
          : {},
      revisionSessions: Array.isArray(parsed.revisionSessions) ? parsed.revisionSessions : [],
      revisionResults: Array.isArray(parsed.revisionResults) ? parsed.revisionResults : [],
      interviewSessions: Array.isArray(parsed.interviewSessions) ? parsed.interviewSessions : [],
      roadmaps: Array.isArray(parsed.roadmaps) ? parsed.roadmaps : [],
    };
  } catch {
    return emptyStore();
  }
}

let state: StoreShape = loadStore();

function saveStore(): void {
  const tmpFile = `${STORE_FILE}.${crypto.randomUUID()}.tmp`;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, STORE_FILE);
  } catch (err) {
    console.error('Failed to persist store file:', err);
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {
      // ignore cleanup error
    }
  }
}

export function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, saltHex: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function signTokenPayload(encodedPayload: string): string {
  const digest = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest();
  return toBase64Url(digest);
}

export function createSessionToken(userId: string): string {
  const payload = {
    sub: userId,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signTokenPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): StudentUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = signTokenPayload(encoded);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(encoded).toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    const found = state.users.find((u) => u.id === parsed.sub);
    if (!found) return null;
    return toPublicUser(found);
  } catch {
    return null;
  }
}

export function toPublicUser(u: StoredUser): StudentUser {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    createdAt: u.createdAt,
  };
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return state.users.find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(userId: string): StudentUser | undefined {
  const u = state.users.find((item) => item.id === userId);
  return u ? toPublicUser(u) : undefined;
}

export function createUser(fullName: string, email: string, password: string): StudentUser {
  const normalizedEmail = email.trim().toLowerCase();
  const { salt, hash } = hashPassword(password);
  const user: StoredUser = {
    id: `stu_${crypto.randomUUID()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  state.users.push(user);
  saveStore();
  return toPublicUser(user);
}

export function createMcqSession(record: ActiveMcqSessionRecord): void {
  // Keep recent sessions bounded
  const now = Date.now();
  state.sessions = state.sessions.filter((s) => {
    if (!s.submitted) return new Date(s.expiresAt).getTime() + 60 * 60 * 1000 > now;
    return false;
  });
  state.sessions.push(record);
  saveStore();
}

export function getMcqSessionById(sessionId: string): ActiveMcqSessionRecord | undefined {
  return state.sessions.find((s) => s.sessionId === sessionId);
}

export function markMcqSessionSubmitted(sessionId: string): void {
  const s = state.sessions.find((item) => item.sessionId === sessionId);
  if (s) {
    s.submitted = true;
    saveStore();
  }
}

export function computeProficiency(percentage: number): ProficiencyLevel {
  if (percentage >= 85) return 'Distinction';
  if (percentage >= 70) return 'Proficient';
  if (percentage >= 50) return 'Developing';
  return 'Foundation';
}

export function saveAttempt(userId: string, attempt: AssessmentAttemptDetail): void {
  state.attempts.unshift({
    ...attempt,
    userId,
  });
  saveStore();
}

export function toAttemptSummary(a: AssessmentAttemptDetail): AssessmentAttemptSummary {
  return {
    id: a.id,
    type: a.type,
    categoryId: a.categoryId,
    categoryName: a.categoryName,
    subtopicId: a.subtopicId,
    subtopicName: a.subtopicName,
    difficulty: a.difficulty,
    challengeTitle: a.challengeTitle,
    language: a.language,
    totalQuestions: a.totalQuestions,
    correctAnswers: a.correctAnswers,
    incorrectAnswers: a.incorrectAnswers,
    unansweredCount: a.unansweredCount,
    score: a.score,
    percentage: a.percentage,
    proficiencyLevel: a.proficiencyLevel,
    timeSpentSeconds: a.timeSpentSeconds,
    completedAt: a.completedAt,
    hasAiAnalysis: Boolean(a.aiAnalysis),
  };
}

export function getAttemptsByUser(userId: string): AssessmentAttemptDetail[] {
  return state.attempts
    .filter((a) => a.userId === userId)
    .map(({ userId: _uid, ...rest }) => rest)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

export function getAttemptForUser(userId: string, attemptId: string): AssessmentAttemptDetail | null {
  const found = state.attempts.find((a) => a.id === attemptId && a.userId === userId);
  if (!found) return null;
  const { userId: _uid, ...rest } = found;
  return rest;
}

export function attachAiAnalysisToAttempt(
  userId: string,
  attemptId: string,
  analysis: NonNullable<AssessmentAttemptDetail['aiAnalysis']>
): AssessmentAttemptDetail | null {
  const found = state.attempts.find((a) => a.id === attemptId && a.userId === userId);
  if (!found) return null;
  found.aiAnalysis = analysis;
  saveStore();
  const { userId: _uid, ...rest } = found;
  return rest;
}

export function saveDynamicChallenge(challenge: ServerCodingChallenge): void {
  const idx = state.dynamicChallenges.findIndex((c) => c.id === challenge.id);
  if (idx !== -1) {
    state.dynamicChallenges[idx] = challenge;
  } else {
    state.dynamicChallenges.unshift(challenge);
    if (state.dynamicChallenges.length > 200) {
      state.dynamicChallenges = state.dynamicChallenges.slice(0, 200);
    }
  }
  saveStore();
}

export function getDynamicChallengeById(id: string): ServerCodingChallenge | undefined {
  return state.dynamicChallenges.find((c) => c.id === id);
}

export function computeSubtopicProgressForUser(
  userId: string,
  subtopicId: string
): SubtopicProgress {
  const matches = getAttemptsByUser(userId).filter((a) => a.subtopicId === subtopicId);
  if (matches.length === 0) {
    return {
      subtopicId,
      attempts: 0,
      completed: false,
      bestScore: null,
      latestScore: null,
      lastAttemptAt: null,
      lastDifficulty: null,
    };
  }
  return {
    subtopicId,
    attempts: matches.length,
    completed: true,
    bestScore: Math.max(...matches.map((a) => a.percentage)),
    latestScore: matches[0].percentage,
    lastAttemptAt: matches[0].completedAt,
    lastDifficulty: matches[0].difficulty,
  };
}

// ============================================================
// Login History & Timezone Helpers (Module 1A)
// ============================================================

export function getUserTimezone(userId: string): string {
  return sanitizeTimezone(state.userTimezones[userId]);
}

export function setUserTimezone(userId: string, timezone: unknown): string {
  const safe = sanitizeTimezone(timezone);
  state.userTimezones[userId] = safe;
  saveStore();
  return safe;
}

export function recordStudentLogin(userId: string, timezone?: unknown): void {
  const safeTz = timezone ? sanitizeTimezone(timezone) : getUserTimezone(userId);
  state.userTimezones[userId] = safeTz;
  const now = new Date();
  const dayStr = formatDayInTimezone(now, safeTz);
  // Deduplicate by (userId, calendar date) so multiple logins on the same day never inflate streaks
  const alreadyRecordedToday = state.loginEvents.some(
    (e) => e.userId === userId && e.date === dayStr
  );
  if (!alreadyRecordedToday) {
    state.loginEvents.push({
      userId,
      date: dayStr,
      timestamp: now.toISOString(),
      timezone: safeTz,
    });
    // Cap history per user to 400 recent calendar days
    const userEvents = state.loginEvents.filter((e) => e.userId === userId);
    if (userEvents.length > 400) {
      const oldestToDrop = new Set(
        userEvents
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(0, userEvents.length - 400)
          .map((e) => `${e.userId}:${e.date}`)
      );
      state.loginEvents = state.loginEvents.filter(
        (e) => !oldestToDrop.has(`${e.userId}:${e.date}`)
      );
    }
  }
  saveStore();
}

export function getLoginDatesForUser(userId: string): string[] {
  return state.loginEvents
    .filter((e) => e.userId === userId)
    .map((e) => e.date)
    .sort()
    .reverse();
}

// ============================================================
// Revision Assessment Sessions & Results (Module 3)
// ============================================================

export function createRevisionSession(record: ActiveRevisionSessionRecord): void {
  const now = Date.now();
  state.revisionSessions = state.revisionSessions.filter((s) => {
    if (!s.submitted) return new Date(s.expiresAt).getTime() + 60 * 60 * 1000 > now;
    return false;
  });
  state.revisionSessions.push(record);
  saveStore();
}

export function getRevisionSessionById(sessionId: string): ActiveRevisionSessionRecord | undefined {
  return state.revisionSessions.find((s) => s.sessionId === sessionId);
}

export function markRevisionSessionSubmitted(sessionId: string): void {
  const s = state.revisionSessions.find((item) => item.sessionId === sessionId);
  if (s) {
    s.submitted = true;
    saveStore();
  }
}

export function saveRevisionResult(userId: string, result: RevisionAssessmentResult): void {
  state.revisionResults.unshift({ ...result, userId });
  saveStore();
}

export function getRevisionResultsForUser(userId: string): RevisionAssessmentResult[] {
  return state.revisionResults
    .filter((r) => r.userId === userId)
    .map(({ userId: _uid, ...rest }) => rest)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

export function getRevisionResultForUser(
  userId: string,
  resultId: string
): RevisionAssessmentResult | null {
  const found = state.revisionResults.find((r) => r.id === resultId && r.userId === userId);
  if (!found) return null;
  const { userId: _uid, ...rest } = found;
  return rest;
}

export function getAskedQuestionPromptsForUser(userId: string): string[] {
  const prompts = new Set<string>();
  for (const a of state.attempts) {
    if (a.userId !== userId) continue;
    for (const q of a.mcqReview ?? []) {
      prompts.add(q.prompt.trim().toLowerCase());
    }
  }
  for (const r of state.revisionResults) {
    if (r.userId !== userId) continue;
    for (const q of r.review ?? []) {
      prompts.add(q.prompt.trim().toLowerCase());
    }
  }
  return Array.from(prompts).slice(-120);
}

// ============================================================
// Interview Arena Sessions (Modules 5 & 6)
// ============================================================

export function saveInterviewSession(userId: string, session: InterviewSessionDetail): void {
  const idx = state.interviewSessions.findIndex(
    (s) => s.id === session.id && s.userId === userId
  );
  if (idx !== -1) {
    state.interviewSessions[idx] = { ...session, userId };
  } else {
    state.interviewSessions.unshift({ ...session, userId });
  }
  saveStore();
}

export function getInterviewSessionsForUser(userId: string): InterviewSessionDetail[] {
  return state.interviewSessions
    .filter((s) => s.userId === userId)
    .map(({ userId: _uid, ...rest }) => rest)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
}

export function getInterviewSessionForUser(
  userId: string,
  sessionId: string
): InterviewSessionDetail | null {
  const found = state.interviewSessions.find((s) => s.id === sessionId && s.userId === userId);
  if (!found) return null;
  const { userId: _uid, ...rest } = found;
  return rest;
}

export function toInterviewSummary(s: InterviewSessionDetail): InterviewSessionSummary {
  return {
    id: s.id,
    topicId: s.topicId,
    topicName: s.topicName,
    initialDifficulty: s.initialDifficulty,
    currentDifficulty: s.currentDifficulty,
    mode: s.mode,
    turnsAnswered: s.turnsAnswered,
    totalTurns: s.totalTurns,
    status: s.status,
    startedAt: s.startedAt,
    completedAt: s.completedAt,
    overallReadiness: s.overallReadiness,
  };
}

// ============================================================
// Personalized Revision Roadmap (Module 7)
// ============================================================

export function saveRoadmapForUser(userId: string, roadmap: RevisionRoadmap): void {
  const idx = state.roadmaps.findIndex((r) => r.userId === userId);
  if (idx !== -1) {
    state.roadmaps[idx] = { ...roadmap, userId };
  } else {
    state.roadmaps.unshift({ ...roadmap, userId });
  }
  saveStore();
}

export function getRoadmapForUser(userId: string): RevisionRoadmap | null {
  const found = state.roadmaps.find((r) => r.userId === userId);
  if (!found) return null;
  const { userId: _uid, ...rest } = found;
  return rest;
}

export function toggleRoadmapTaskForUser(
  userId: string,
  taskId: string,
  completed: boolean
): RevisionRoadmap | null {
  const found = state.roadmaps.find((r) => r.userId === userId);
  if (!found) return null;
  const task = found.tasks.find((t) => t.id === taskId);
  if (!task) return null;
  task.completed = completed;
  task.completedAt = completed ? new Date().toISOString() : undefined;
  saveStore();
  const { userId: _uid, ...rest } = found;
  return rest;
}

