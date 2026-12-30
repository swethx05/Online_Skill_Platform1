import type {
  AssessmentAttemptDetail,
  CategoryId,
  Difficulty,
  LearningDayActivity,
  LearningStreakInfo,
  LoginMonthDay,
  LoginStreakInfo,
  RetentionHeatmapDay,
  RetentionStatus,
  RevisionAssessmentResult,
  TopicRetentionItem,
  TopicScoreSnapshot,
} from '../shared/types.ts';
import { getCategoryById } from './catalog.ts';
import { getSubtopicById } from './subtopics.ts';

export function sanitizeTimezone(input: unknown): string {
  if (typeof input !== 'string' || !input.trim()) return 'UTC';
  const tz = input.trim();
  if (tz.length > 64) return 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

export function formatDayInTimezone(dateOrIso: Date | string, timeZone: string): string {
  const date = typeof dateOrIso === 'string' ? new Date(dateOrIso) : dateOrIso;
  if (Number.isNaN(date.getTime())) return '1970-01-01';
  const safeTz = sanitizeTimezone(timeZone);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

function dayStringToUtcMs(dayStr: string): number {
  const [y, m, d] = dayStr.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

function addDaysToDayString(dayStr: string, offsetDays: number): string {
  const ms = dayStringToUtcMs(dayStr) + offsetDays * 86400000;
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDaysBetween(olderDayStr: string, newerDayStr: string): number {
  return Math.round((dayStringToUtcMs(newerDayStr) - dayStringToUtcMs(olderDayStr)) / 86400000);
}

function computeStreakStats(
  uniqueSortedDaysDesc: string[],
  todayStr: string
): { currentStreak: number; longestStreak: number; lastDate: string | null } {
  if (uniqueSortedDaysDesc.length === 0) {
    return { currentStreak: 0, longestStreak: 0, lastDate: null };
  }

  const lastDate = uniqueSortedDaysDesc[0];
  const ascending = [...uniqueSortedDaysDesc].sort();

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < ascending.length; i++) {
    const gap = diffDaysBetween(ascending[i - 1], ascending[i]);
    if (gap === 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (gap > 1) {
      running = 1;
    }
  }

  // Current streak stays alive if the latest day is today or yesterday in the student's timezone
  const gapFromToday = diffDaysBetween(lastDate, todayStr);
  let currentStreak = 0;
  if (gapFromToday === 0 || gapFromToday === 1) {
    currentStreak = 1;
    for (let i = 1; i < uniqueSortedDaysDesc.length; i++) {
      const gap = diffDaysBetween(uniqueSortedDaysDesc[i], uniqueSortedDaysDesc[i - 1]);
      if (gap === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak, longestStreak, lastDate };
}

export function buildLoginStreakInfo(
  rawLoginDates: string[],
  timeZone: string,
  now: Date = new Date()
): LoginStreakInfo {
  const safeTz = sanitizeTimezone(timeZone);
  const todayStr = formatDayInTimezone(now, safeTz);
  const uniqueSet = new Set(rawLoginDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  const sortedDesc = Array.from(uniqueSet).sort().reverse();

  const { currentStreak, longestStreak, lastDate } = computeStreakStats(sortedDesc, todayStr);

  // Build current calendar month grid in student's timezone
  const [yearNum, monthNum] = todayStr.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(yearNum, monthNum, 0)).getUTCDate();
  const firstDayStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-01`;
  const monthStartWeekday = new Date(dayStringToUtcMs(firstDayStr)).getUTCDay();
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(dayStringToUtcMs(firstDayStr)));

  const monthDays: LoginMonthDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    monthDays.push({
      date: dateStr,
      dayNumber: d,
      loggedIn: uniqueSet.has(dateStr),
      isToday: dateStr === todayStr,
    });
  }

  return {
    currentStreak,
    longestStreak,
    lastLoginDate: lastDate,
    timezone: safeTz,
    totalLoginDays: uniqueSet.size,
    loginDates: sortedDesc.slice(0, 120),
    monthLabel,
    monthStartWeekday,
    monthDays,
  };
}

export function buildLearningStreakInfo(
  attempts: AssessmentAttemptDetail[],
  revisions: RevisionAssessmentResult[],
  timeZone: string,
  now: Date = new Date()
): LearningStreakInfo {
  const safeTz = sanitizeTimezone(timeZone);
  const todayStr = formatDayInTimezone(now, safeTz);
  const byDay = new Map<
    string,
    {
      activitiesCount: number;
      mcqCount: number;
      codingCount: number;
      revisionCount: number;
      correctAnswers: number;
      totalQuestions: number;
    }
  >();

  const ensureDay = (dayStr: string) => {
    let bucket = byDay.get(dayStr);
    if (!bucket) {
      bucket = {
        activitiesCount: 0,
        mcqCount: 0,
        codingCount: 0,
        revisionCount: 0,
        correctAnswers: 0,
        totalQuestions: 0,
      };
      byDay.set(dayStr, bucket);
    }
    return bucket;
  };

  let totalCorrectAnswers = 0;
  let totalAttemptedQuestions = 0;

  for (const a of attempts) {
    const dayStr = formatDayInTimezone(a.completedAt, safeTz);
    const b = ensureDay(dayStr);
    b.activitiesCount += 1;
    if (a.type === 'coding') b.codingCount += 1;
    else b.mcqCount += 1;
    b.correctAnswers += a.correctAnswers;
    b.totalQuestions += a.totalQuestions;
    totalCorrectAnswers += a.correctAnswers;
    totalAttemptedQuestions += a.totalQuestions;
  }

  for (const r of revisions) {
    const dayStr = formatDayInTimezone(r.completedAt, safeTz);
    const b = ensureDay(dayStr);
    b.activitiesCount += 1;
    b.revisionCount += 1;
    b.correctAnswers += r.correctAnswers;
    b.totalQuestions += r.totalQuestions;
    totalCorrectAnswers += r.correctAnswers;
    totalAttemptedQuestions += r.totalQuestions;
  }

  const sortedDaysDesc = Array.from(byDay.keys()).sort().reverse();
  const { currentStreak, longestStreak, lastDate } = computeStreakStats(sortedDaysDesc, todayStr);

  const dailyActivities: LearningDayActivity[] = sortedDaysDesc.slice(0, 60).map((date) => {
    const b = byDay.get(date)!;
    const accuracy =
      b.totalQuestions > 0 ? Math.round((b.correctAnswers / b.totalQuestions) * 100) : 0;
    return {
      date,
      activitiesCount: b.activitiesCount,
      mcqCount: b.mcqCount,
      codingCount: b.codingCount,
      revisionCount: b.revisionCount,
      correctAnswers: Math.round(b.correctAnswers * 10) / 10,
      totalQuestions: b.totalQuestions,
      accuracy,
    };
  });

  const overallAccuracy =
    totalAttemptedQuestions > 0
      ? Math.round((totalCorrectAnswers / totalAttemptedQuestions) * 100)
      : 0;

  return {
    currentStreak,
    longestStreak,
    lastLearningDate: lastDate,
    activeDaysCount: sortedDaysDesc.length,
    totalCorrectAnswers: Math.round(totalCorrectAnswers * 10) / 10,
    totalAttemptedQuestions,
    overallAccuracy,
    dailyActivities,
  };
}

function recencyPoints(daysSince: number): number {
  if (daysSince <= 2) return 35;
  if (daysSince <= 6) return 29;
  if (daysSince <= 13) return 22;
  if (daysSince <= 20) return 15;
  if (daysSince <= 30) return 9;
  return 5;
}

/**
 * Computes a transparent, non-punitive estimated revision-risk indicator (0-100).
 * Combines weighted score performance (45 pts), practice recency (35 pts),
 * and assessment frequency (20 pts). Never labels inactivity as failure.
 */
export function buildTopicRetentionItems(
  attempts: AssessmentAttemptDetail[],
  revisions: RevisionAssessmentResult[],
  timeZone: string,
  now: Date = new Date()
): TopicRetentionItem[] {
  const safeTz = sanitizeTimezone(timeZone);
  const todayStr = formatDayInTimezone(now, safeTz);

  interface Bucket {
    key: string;
    categoryId: CategoryId;
    categoryName: string;
    subtopicId?: string;
    subtopicName?: string;
    snapshots: TopicScoreSnapshot[];
    latestDifficulty: Difficulty;
  }

  const buckets = new Map<string, Bucket>();

  // Chronological ascending order for accurate initial vs latest
  const orderedAttempts = [...attempts].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  for (const a of orderedAttempts) {
    const key = a.subtopicId ? a.subtopicId : `cat:${a.categoryId}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        key,
        categoryId: a.categoryId,
        categoryName: a.categoryName,
        subtopicId: a.subtopicId,
        subtopicName: a.subtopicName,
        snapshots: [],
        latestDifficulty: a.difficulty,
      };
      buckets.set(key, bucket);
    }
    bucket.snapshots.push({
      date: a.completedAt,
      percentage: a.percentage,
      type: a.type,
      difficulty: a.difficulty,
    });
    bucket.latestDifficulty = a.difficulty;
  }

  // Fold revision test topic scores back into matching topic buckets
  const orderedRevs = [...revisions].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );
  for (const rev of orderedRevs) {
    for (const cmp of rev.previousVsCurrent) {
      const bucket = buckets.get(cmp.key);
      if (bucket) {
        bucket.snapshots.push({
          date: rev.completedAt,
          percentage: cmp.currentScore,
          type: 'revision',
          difficulty: bucket.latestDifficulty,
        });
      }
    }
  }

  const items: TopicRetentionItem[] = [];
  for (const b of buckets.values()) {
    const sorted = [...b.snapshots].sort(
      (x, y) => new Date(x.date).getTime() - new Date(y.date).getTime()
    );
    const initialScore = sorted[0].percentage;
    const latest = sorted[sorted.length - 1];
    const latestScore = latest.percentage;
    const recentSlice = sorted.slice(-3);
    const recentAccuracy = Math.round(
      recentSlice.reduce((sum, s) => sum + s.percentage, 0) / recentSlice.length
    );

    const lastPracticeDay = formatDayInTimezone(latest.date, safeTz);
    const daysSinceLastPractice = Math.max(0, diffDaysBetween(lastPracticeDay, todayStr));
    const completedAssessments = sorted.length;

    const scorePts = Math.round(((latestScore * 0.6 + recentAccuracy * 0.4) / 100) * 45);
    const timePts = recencyPoints(daysSinceLastPractice);
    const freqPts = Math.min(20, completedAssessments * 5);
    const retentionIndex = Math.max(0, Math.min(100, scorePts + timePts + freqPts));

    let status: RetentionStatus;
    if (retentionIndex >= 72) {
      status = 'Good Retention';
    } else if (retentionIndex >= 48) {
      status = 'Revision Recommended';
    } else {
      status = 'Reassessment Needed';
    }

    const reasonParts: string[] = [];
    if (daysSinceLastPractice === 0) {
      reasonParts.push('Practiced today');
    } else if (daysSinceLastPractice === 1) {
      reasonParts.push('1 day since last practice');
    } else {
      reasonParts.push(`${daysSinceLastPractice} days since last practice`);
    }
    reasonParts.push(`recent accuracy ${recentAccuracy}%`);
    reasonParts.push(`${completedAssessments} attempt${completedAssessments === 1 ? '' : 's'}`);

    const categoryMeta = getCategoryById(b.categoryId);
    const subtopicMeta = b.subtopicId ? getSubtopicById(b.subtopicId) : undefined;
    const supportsCoding = subtopicMeta
      ? subtopicMeta.supportsCoding
      : Boolean(categoryMeta?.supportsCoding);

    items.push({
      key: b.key,
      categoryId: b.categoryId,
      categoryName: b.categoryName,
      subtopicId: b.subtopicId,
      subtopicName: b.subtopicName,
      displayName: b.subtopicName ? `${b.categoryName} · ${b.subtopicName}` : b.categoryName,
      initialScore,
      latestScore,
      recentAccuracy,
      previousScores: sorted.slice(-8),
      lastPracticeDate: latest.date,
      daysSinceLastPractice,
      completedAssessments,
      difficulty: b.latestDifficulty,
      retentionIndex,
      status,
      reason: `Estimated from ${reasonParts.join(', ')}.`,
      isDueForRevision: status !== 'Good Retention',
      supportsCoding,
    });
  }

  // Sort highest revision urgency first (lowest retentionIndex, then largest gap)
  return items.sort(
    (a, b) =>
      a.retentionIndex - b.retentionIndex || b.daysSinceLastPractice - a.daysSinceLastPractice
  );
}

export function buildHeatmapDays(
  loginDates: string[],
  learningActivities: LearningDayActivity[],
  timeZone: string,
  daysCount = 84,
  now: Date = new Date()
): RetentionHeatmapDay[] {
  const safeTz = sanitizeTimezone(timeZone);
  const todayStr = formatDayInTimezone(now, safeTz);
  const loginSet = new Set(loginDates);
  const activityMap = new Map(learningActivities.map((d) => [d.date, d]));

  const days: RetentionHeatmapDay[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const dateStr = addDaysToDayString(todayStr, -i);
    const act = activityMap.get(dateStr);
    const count = act?.activitiesCount ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
    days.push({
      date: dateStr,
      level,
      activitiesCount: count,
      accuracy: act ? act.accuracy : null,
      loggedIn: loginSet.has(dateStr),
    });
  }
  return days;
}
