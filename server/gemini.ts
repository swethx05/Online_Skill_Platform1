import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import type {
  AiPerformanceAnalysis,
  AssessmentAttemptDetail,
  CategoryId,
  CodingEvaluationResult,
  CodingLanguage,
  Difficulty,
} from '../shared/types.ts';
import type { ServerMcqQuestion } from './bank/programming.ts';
import type { ServerCodingChallenge, ServerTestCase } from './catalog.ts';
import { languageDisplayName } from './catalog.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' }, timeout: 25000 },
  });
}

function parseJsonObject<T>(rawText: string | undefined, contextLabel: string): T {
  const text = (rawText ?? '').trim();
  if (!text) {
    throw new Error(`Empty response received from Gemini during ${contextLabel}.`);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(text.slice(start, end + 1)) as T;
    }
    throw new Error(`Unable to parse structured JSON response during ${contextLabel}.`);
  }
}

export async function generatePerformanceAnalysis(
  studentName: string,
  attempt: AssessmentAttemptDetail,
  priorAttempts: AssessmentAttemptDetail[]
): Promise<AiPerformanceAnalysis> {
  const ai = getGeminiClient();

  const sameCategoryHistory = priorAttempts
    .filter((a) => a.categoryId === attempt.categoryId && a.id !== attempt.id)
    .slice(0, 5)
    .map((a) => ({
      date: a.completedAt,
      difficulty: a.difficulty,
      type: a.type,
      score: `${a.correctAnswers}/${a.totalQuestions}`,
      percentage: a.percentage,
    }));

  const payload =
    attempt.type === 'mcq'
      ? {
          studentName,
          assessmentType: 'MCQ',
          category: attempt.categoryName,
          ...(attempt.subtopicName ? { selectedSubtopic: attempt.subtopicName } : {}),
          difficulty: attempt.difficulty,
          completedAt: attempt.completedAt,
          totalQuestions: attempt.totalQuestions,
          correctAnswers: attempt.correctAnswers,
          incorrectAnswers: attempt.incorrectAnswers,
          unansweredCount: attempt.unansweredCount,
          percentage: attempt.percentage,
          proficiencyLevel: attempt.proficiencyLevel,
          timeSpentSeconds: attempt.timeSpentSeconds,
          topicBreakdown: attempt.topicBreakdown,
          missedOrUnansweredQuestions: (attempt.mcqReview ?? [])
            .filter((q) => !q.isCorrect)
            .map((q) => ({
              topic: q.topic,
              difficulty: q.difficulty,
              prompt: q.prompt,
              studentAnswered: q.selectedIndex === null ? 'Unanswered' : q.options[q.selectedIndex],
              correctAnswer: q.options[q.correctIndex],
            })),
          correctlyAnsweredTopics: (attempt.mcqReview ?? [])
            .filter((q) => q.isCorrect)
            .map((q) => q.topic),
          priorSameCategoryAttempts: sameCategoryHistory,
        }
      : {
          studentName,
          assessmentType: 'Coding Challenge',
          category: attempt.categoryName,
          ...(attempt.subtopicName ? { selectedSubtopic: attempt.subtopicName } : {}),
          challengeTitle: attempt.codingSubmission?.challengeTitle,
          language: attempt.codingSubmission?.language
            ? languageDisplayName(attempt.codingSubmission.language)
            : attempt.language,
          difficulty: attempt.difficulty,
          passedTests: attempt.correctAnswers,
          totalTests: attempt.totalQuestions,
          percentage: attempt.percentage,
          proficiencyLevel: attempt.proficiencyLevel,
          syntaxValid: attempt.codingSubmission?.evaluation.syntaxValid,
          timeComplexity: attempt.codingSubmission?.evaluation.timeComplexity,
          spaceComplexity: attempt.codingSubmission?.evaluation.spaceComplexity,
          evaluatorFeedback: attempt.codingSubmission?.evaluation.feedback,
          testCaseOutcomes: (attempt.codingSubmission?.evaluation.testResults ?? []).map((t) => ({
            label: t.label,
            passed: t.passed,
            explanation: t.explanation,
          })),
          priorSameCategoryAttempts: sameCategoryHistory,
        };

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are an academic mentor for college computer science and placement preparation on SkillNova. ' +
      'Analyze ONLY the exact factual assessment record provided in the JSON input. ' +
      'NEVER invent scores, percentages, dates, badges, or achievements that are not present in the input. ' +
      'If there are zero weak areas (100% score), acknowledge that accurately and suggest deeper extension topics rather than fabricating mistakes. ' +
      'If there are zero strong areas (0% score), state that candidly and encouragingly without inventing mastered topics. ' +
      'Write crisp, encouraging, actionable advice tailored to a college student.',
    input: `Analyze this student assessment attempt strictly from the provided data:\n${JSON.stringify(payload, null, 2)}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: '2-3 sentence factual summary referencing the exact score and category.',
          },
          strongAreas: {
            type: 'array',
            items: { type: 'string' },
            description: 'Specific topics/skills answered correctly in this assessment (empty if none).',
          },
          weakAreas: {
            type: 'array',
            items: { type: 'string' },
            description: 'Specific topics/skills missed or failed in this assessment (empty if 100%).',
          },
          topicsToImprove: {
            type: 'array',
            items: { type: 'string' },
            description: '3-5 focused syllabus concepts to revise based directly on missed items or next-level depth.',
          },
          learningRecommendations: {
            type: 'array',
            items: { type: 'string' },
            description: '3-4 concrete, step-by-step study recommendations tailored to this score.',
          },
          suggestedPracticeTopics: {
            type: 'array',
            items: { type: 'string' },
            description: '3-4 targeted practice drills or problem types.',
          },
        },
        required: [
          'summary',
          'strongAreas',
          'weakAreas',
          'topicsToImprove',
          'learningRecommendations',
          'suggestedPracticeTopics',
        ],
      },
    },
  });

  const parsed = parseJsonObject<Omit<AiPerformanceAnalysis, 'generatedAt'>>(
    interaction.output_text,
    'performance analysis'
  );

  return {
    generatedAt: new Date().toISOString(),
    summary: String(parsed.summary ?? '').trim(),
    strongAreas: Array.isArray(parsed.strongAreas) ? parsed.strongAreas.map(String).slice(0, 6) : [],
    weakAreas: Array.isArray(parsed.weakAreas) ? parsed.weakAreas.map(String).slice(0, 6) : [],
    topicsToImprove: Array.isArray(parsed.topicsToImprove)
      ? parsed.topicsToImprove.map(String).slice(0, 6)
      : [],
    learningRecommendations: Array.isArray(parsed.learningRecommendations)
      ? parsed.learningRecommendations.map(String).slice(0, 6)
      : [],
    suggestedPracticeTopics: Array.isArray(parsed.suggestedPracticeTopics)
      ? parsed.suggestedPracticeTopics.map(String).slice(0, 6)
      : [],
  };
}

interface RawTraceTest {
  testId: string;
  passed: boolean;
  predictedOutput: string;
  explanation: string;
}

interface RawTraceResponse {
  syntaxValid: boolean;
  compileMessage: string;
  timeComplexity: string;
  spaceComplexity: string;
  feedback: string;
  testResults: RawTraceTest[];
}

export async function evaluateCodingSubmission(
  challenge: ServerCodingChallenge,
  language: CodingLanguage,
  sourceCode: string,
  testCases: ServerTestCase[],
  includeHiddenOutputsMasked: boolean
): Promise<CodingEvaluationResult> {
  const ai = getGeminiClient();

  const promptPayload = {
    challengeTitle: challenge.title,
    description: challenge.description,
    inputFormat: challenge.inputFormat,
    outputFormat: challenge.outputFormat,
    constraints: challenge.constraints,
    language: languageDisplayName(language),
    referenceNotes: challenge.referenceNotes,
    submittedCode: sourceCode,
    testCases: testCases.map((tc) => ({
      testId: tc.id,
      label: tc.label,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
    })),
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'low' },
    system_instruction:
      'You are a strict, fair, deterministic compiler and algorithm verifier for SkillNova coding assessments. ' +
      'Carefully trace the submitted source code line by line for the target language without assuming missing code exists. ' +
      'If the code is still starter boilerplate, empty, has syntax errors, fails to print output, uses wrong formatting, or has a logic bug, mark syntaxValid/passed accordingly. ' +
      'Compare exact trimmed stdout output against expectedOutput for every single testId provided. ' +
      'Never include private test case inputs or exact expected hidden values inside explanations for hidden cases. ' +
      'Return one testResults entry per input testId in the exact same order.',
    input: `Evaluate this ${languageDisplayName(language)} submission against every listed test case:\n${JSON.stringify(promptPayload, null, 2)}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          syntaxValid: {
            type: 'boolean',
            description: 'True only if the code would compile/parse cleanly in the specified language.',
          },
          compileMessage: {
            type: 'string',
            description: 'Concise compiler/parser check result.',
          },
          timeComplexity: {
            type: 'string',
            description: 'Big-O time complexity (e.g., O(n), O(n^2), O(log n), or N/A).',
          },
          spaceComplexity: {
            type: 'string',
            description: 'Big-O auxiliary space complexity (e.g., O(1), O(n), or N/A).',
          },
          feedback: {
            type: 'string',
            description: '2-3 sentences of constructive code review feedback referencing the actual logic.',
          },
          testResults: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                testId: { type: 'string' },
                passed: { type: 'boolean' },
                predictedOutput: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['testId', 'passed', 'predictedOutput', 'explanation'],
            },
          },
        },
        required: [
          'syntaxValid',
          'compileMessage',
          'timeComplexity',
          'spaceComplexity',
          'feedback',
          'testResults',
        ],
      },
    },
  });

  const parsed = parseJsonObject<RawTraceResponse>(
    interaction.output_text,
    'coding solution evaluation'
  );

  const byId = new Map<string, RawTraceTest>();
  for (const item of parsed.testResults ?? []) {
    byId.set(item.testId, item);
  }

  const normalizedTests = testCases.map((tc) => {
    const res = byId.get(tc.id);
    const isHidden = tc.visibility === 'hidden';
    const passed = Boolean(parsed.syntaxValid && res?.passed);
    return {
      testId: tc.id,
      label: tc.label,
      visibility: tc.visibility,
      passed,
      ...(isHidden
        ? {}
        : {
            input: tc.input,
            expectedOutput: tc.expectedOutput,
          }),
      predictedOutput:
        isHidden && includeHiddenOutputsMasked
          ? passed
            ? 'Matched expected output'
            : 'Output did not match hidden test expectation'
          : String(res?.predictedOutput ?? '(no output)'),
      explanation: String(res?.explanation ?? (parsed.syntaxValid ? 'Traced on server.' : 'Code did not pass syntax check.')),
    };
  });

  const passedCount = normalizedTests.filter((t) => t.passed).length;
  const totalCount = normalizedTests.length;
  const percentage = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  return {
    syntaxValid: Boolean(parsed.syntaxValid),
    compileMessage: String(parsed.compileMessage ?? ''),
    passedCount,
    totalCount,
    percentage,
    timeComplexity: String(parsed.timeComplexity ?? 'N/A'),
    spaceComplexity: String(parsed.spaceComplexity ?? 'N/A'),
    feedback: String(parsed.feedback ?? ''),
    testResults: normalizedTests,
    evaluationMethod: 'server-static-trace',
  };
}

interface RawGeneratedMcq {
  subconcept: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export async function generateTopicMcqs(
  categoryId: CategoryId,
  categoryName: string,
  subtopicName: string,
  difficulty: Difficulty
): Promise<ServerMcqQuestion[]> {
  const ai = getGeminiClient();

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are a senior university examiner creating topic-specific skill assessments for SkillNova. ' +
      'Generate EXACTLY 10 distinct, rigorous, accurate multiple-choice questions strictly focused ONLY on the requested subtopic within the requested main subject. ' +
      'Do NOT include questions from unrelated subtopics. ' +
      'Every question must have exactly 4 plausible, distinct options, one unambiguous correct answer (correctIndex 0-3), a focused subconcept label (2-4 words describing which facet of the subtopic is tested), and a crisp 1-2 sentence explanation. ' +
      'Include short codeSnippet strings only when relevant (e.g., programming/SQL/output-tracing questions), otherwise omit codeSnippet or leave it empty.',
    input: JSON.stringify({
      mainSkill: categoryName,
      subtopic: subtopicName,
      difficulty,
      requiredQuestionCount: 10,
      rule: `All 10 questions MUST strictly test "${subtopicName}" inside ${categoryName} at ${difficulty} level.`,
    }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                subconcept: {
                  type: 'string',
                  description: 'Short 2-4 word subconcept within the selected subtopic.',
                },
                prompt: { type: 'string' },
                codeSnippet: {
                  type: 'string',
                  description: 'Optional short code snippet; empty string if not needed.',
                },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Exactly 4 distinct answer choices.',
                },
                correctIndex: {
                  type: 'integer',
                  description: 'Zero-based index (0, 1, 2, or 3) of the correct option.',
                },
                explanation: {
                  type: 'string',
                  description: 'Concise factual explanation of why the correct option is right.',
                },
              },
              required: ['subconcept', 'prompt', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['questions'],
      },
    },
  });

  const parsed = parseJsonObject<{ questions?: RawGeneratedMcq[] }>(
    interaction.output_text,
    'topic MCQ generation'
  );

  const rawList = Array.isArray(parsed.questions) ? parsed.questions : [];
  if (rawList.length < 10) {
    throw new Error('AI returned fewer than 10 questions for this subtopic. Please try again.');
  }

  const batchId = crypto.randomUUID().slice(0, 8);
  return rawList.slice(0, 10).map((item, idx) => {
    const opts = Array.isArray(item.options) ? item.options.slice(0, 4).map(String) : [];
    while (opts.length < 4) opts.push('None of the above');
    const correctIdx =
      typeof item.correctIndex === 'number' &&
      Number.isInteger(item.correctIndex) &&
      item.correctIndex >= 0 &&
      item.correctIndex <= 3
        ? (item.correctIndex as 0 | 1 | 2 | 3)
        : 0;
    const snippet = typeof item.codeSnippet === 'string' && item.codeSnippet.trim()
      ? item.codeSnippet.trim()
      : undefined;

    return {
      id: `gen_${batchId}_${idx + 1}`,
      categoryId,
      topic: String(item.subconcept || subtopicName).trim().slice(0, 48),
      difficulty,
      prompt: String(item.prompt || '').trim(),
      ...(snippet ? { codeSnippet: snippet } : {}),
      options: [opts[0], opts[1], opts[2], opts[3]],
      correctIndex: correctIdx,
      explanation: String(item.explanation || '').trim(),
    };
  });
}

interface RawGeneratedChallenge {
  title: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  sampleTestCases: { label: string; input: string; expectedOutput: string }[];
  hiddenTestCases: { label: string; input: string; expectedOutput: string }[];
  referenceNotes: string;
  starterCode: {
    c: string;
    cpp: string;
    java: string;
    python: string;
  };
}

export async function generateTopicCodingChallenge(
  categoryName: string,
  subtopicId: string,
  subtopicName: string,
  difficulty: Difficulty,
  preferredLanguage: CodingLanguage
): Promise<ServerCodingChallenge> {
  const ai = getGeminiClient();

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are a computer science coding problem author for SkillNova. ' +
      'Create ONE concise, crystal-clear, stdin/stdout programming challenge strictly testing the requested subtopic. ' +
      'Ensure sampleTestCases (2 items) and hiddenTestCases (3 items) are 100% mathematically verified, unambiguous, and cover edge cases. ' +
      'Provide clean compilable starterCode templates for C, C++, Java (public class Main), and Python with input parsing already wired and a clear placeholder comment for the student’s solution.',
    input: JSON.stringify({
      mainSkill: categoryName,
      subtopic: subtopicName,
      difficulty,
      preferredLanguage: languageDisplayName(preferredLanguage),
    }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          inputFormat: { type: 'string' },
          outputFormat: { type: 'string' },
          constraints: { type: 'array', items: { type: 'string' } },
          sampleTestCases: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                input: { type: 'string' },
                expectedOutput: { type: 'string' },
              },
              required: ['label', 'input', 'expectedOutput'],
            },
          },
          hiddenTestCases: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                input: { type: 'string' },
                expectedOutput: { type: 'string' },
              },
              required: ['label', 'input', 'expectedOutput'],
            },
          },
          referenceNotes: { type: 'string' },
          starterCode: {
            type: 'object',
            properties: {
              c: { type: 'string' },
              cpp: { type: 'string' },
              java: { type: 'string' },
              python: { type: 'string' },
            },
            required: ['c', 'cpp', 'java', 'python'],
          },
        },
        required: [
          'title',
          'description',
          'inputFormat',
          'outputFormat',
          'constraints',
          'sampleTestCases',
          'hiddenTestCases',
          'referenceNotes',
          'starterCode',
        ],
      },
    },
  });

  const parsed = parseJsonObject<RawGeneratedChallenge>(
    interaction.output_text,
    'topic coding challenge generation'
  );

  const id = `dyn_${crypto.randomUUID().slice(0, 10)}`;
  const pubCases = (parsed.sampleTestCases ?? []).slice(0, 2).map((tc, i) => ({
    id: `${id}_pub_${i + 1}`,
    label: tc.label || `Sample ${i + 1}`,
    input: String(tc.input ?? ''),
    expectedOutput: String(tc.expectedOutput ?? ''),
  }));
  const hidCases = (parsed.hiddenTestCases ?? []).slice(0, 3).map((tc, i) => ({
    id: `${id}_hid_${i + 1}`,
    label: tc.label || `Hidden Test ${i + 1}`,
    input: String(tc.input ?? ''),
    expectedOutput: String(tc.expectedOutput ?? ''),
  }));

  const serverTests: ServerTestCase[] = [
    ...pubCases.map((tc) => ({ ...tc, visibility: 'public' as const })),
    ...hidCases.map((tc) => ({ ...tc, visibility: 'hidden' as const })),
  ];

  return {
    id,
    title: String(parsed.title || `${subtopicName} Challenge`).trim(),
    difficulty,
    category: categoryName,
    subtopicId,
    subtopicName,
    description: String(parsed.description || '').trim(),
    inputFormat: String(parsed.inputFormat || '').trim(),
    outputFormat: String(parsed.outputFormat || '').trim(),
    constraints: Array.isArray(parsed.constraints) ? parsed.constraints.map(String) : [],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    starterCode: {
      c: String(parsed.starterCode?.c ?? ''),
      cpp: String(parsed.starterCode?.cpp ?? ''),
      java: String(parsed.starterCode?.java ?? ''),
      python: String(parsed.starterCode?.python ?? ''),
    },
    sampleTestCases: pubCases,
    hiddenTestCaseCount: hidCases.length,
    testCases: serverTests,
    referenceNotes: String(parsed.referenceNotes || '').trim(),
  };
}

// ============================================================
// Module 3: Automatic Short Revision Question Generation & Grading
// ============================================================

export interface RevisionTopicTarget {
  key: string;
  categoryId: CategoryId;
  categoryName: string;
  subtopicId?: string;
  subtopicName?: string;
  difficulty: Difficulty;
  previousScore: number;
}

export interface GeneratedRevisionItem {
  id: string;
  type: 'mcq' | 'conceptual';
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

export async function generateRevisionQuestions(
  targets: RevisionTopicTarget[],
  questionCount: number,
  avoidPrompts: string[]
): Promise<GeneratedRevisionItem[]> {
  const ai = getGeminiClient();
  const safeCount = Math.max(5, Math.min(10, Math.round(questionCount)));
  const conceptualCount = safeCount >= 8 ? 2 : 1;
  const mcqCount = safeCount - conceptualCount;

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are a university revision assessor for SkillNova SkillDecay Predictor. ' +
      `Generate EXACTLY ${safeCount} short revision questions (${mcqCount} MCQ and ${conceptualCount} conceptual short-answer) drawn strictly from the provided previously-completed topics. ` +
      'Set targetIndex to the 0-based index of the topic in targets[] that each question tests. ' +
      'Avoid duplicating or paraphrasing any question in avoidPrompts. ' +
      'For MCQ items: include 4 distinct options and correctIndex (0-3). ' +
      'For conceptual items: leave options empty, provide a concise hint, and provide a clear 2-sentence referenceAnswer.',
    input: JSON.stringify({
      targets: targets.map((t, index) => ({
        targetIndex: index,
        topic: t.subtopicName ? `${t.categoryName} · ${t.subtopicName}` : t.categoryName,
        difficulty: t.difficulty,
        previousScore: t.previousScore,
      })),
      requiredTotal: safeCount,
      mcqCount,
      conceptualCount,
      avoidPrompts: avoidPrompts.slice(-40),
    }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                targetIndex: { type: 'integer' },
                type: { type: 'string', description: 'Either "mcq" or "conceptual".' },
                topicLabel: { type: 'string' },
                prompt: { type: 'string' },
                codeSnippet: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                hint: { type: 'string' },
                referenceAnswer: { type: 'string' },
                explanation: { type: 'string' },
              },
              required: ['targetIndex', 'type', 'topicLabel', 'prompt', 'explanation'],
            },
          },
        },
        required: ['questions'],
      },
    },
  });

  const parsed = parseJsonObject<{
    questions?: {
      targetIndex: number;
      type: string;
      topicLabel: string;
      prompt: string;
      codeSnippet?: string;
      options?: string[];
      correctIndex?: number;
      hint?: string;
      referenceAnswer?: string;
      explanation: string;
    }[];
  }>(interaction.output_text, 'revision question generation');

  const rawList = Array.isArray(parsed.questions) ? parsed.questions : [];
  if (rawList.length < Math.min(5, safeCount)) {
    throw new Error('AI returned too few revision questions. Please try again.');
  }

  const batchId = crypto.randomUUID().slice(0, 8);
  return rawList.slice(0, safeCount).map((item, idx) => {
    const tIdx =
      typeof item.targetIndex === 'number' &&
      item.targetIndex >= 0 &&
      item.targetIndex < targets.length
        ? item.targetIndex
        : idx % targets.length;
    const target = targets[tIdx];
    const isConceptual =
      item.type === 'conceptual' || !Array.isArray(item.options) || item.options.length < 4;
    const snippet =
      typeof item.codeSnippet === 'string' && item.codeSnippet.trim()
        ? item.codeSnippet.trim()
        : undefined;

    if (isConceptual) {
      return {
        id: `rev_${batchId}_${idx + 1}`,
        type: 'conceptual',
        targetKey: target.key,
        categoryId: target.categoryId,
        categoryName: target.categoryName,
        subtopicId: target.subtopicId,
        subtopicName: target.subtopicName,
        topicLabel: String(item.topicLabel || target.subtopicName || target.categoryName).slice(0, 48),
        difficulty: target.difficulty,
        prompt: String(item.prompt || '').trim(),
        ...(snippet ? { codeSnippet: snippet } : {}),
        hint: item.hint ? String(item.hint).trim() : undefined,
        referenceAnswer: String(item.referenceAnswer || item.explanation || '').trim(),
        explanation: String(item.explanation || '').trim(),
      };
    }

    const opts = item.options!.slice(0, 4).map(String);
    while (opts.length < 4) opts.push('None of the above');
    const cIdx =
      typeof item.correctIndex === 'number' &&
      Number.isInteger(item.correctIndex) &&
      item.correctIndex >= 0 &&
      item.correctIndex <= 3
        ? item.correctIndex
        : 0;

    return {
      id: `rev_${batchId}_${idx + 1}`,
      type: 'mcq',
      targetKey: target.key,
      categoryId: target.categoryId,
      categoryName: target.categoryName,
      subtopicId: target.subtopicId,
      subtopicName: target.subtopicName,
      topicLabel: String(item.topicLabel || target.subtopicName || target.categoryName).slice(0, 48),
      difficulty: target.difficulty,
      prompt: String(item.prompt || '').trim(),
      ...(snippet ? { codeSnippet: snippet } : {}),
      options: [opts[0], opts[1], opts[2], opts[3]],
      correctIndex: cIdx,
      explanation: String(item.explanation || '').trim(),
    };
  });
}

export async function gradeConceptualRevisionAnswers(
  items: {
    questionId: string;
    prompt: string;
    referenceAnswer: string;
    studentAnswer: string;
  }[]
): Promise<Map<string, { scoreEarned: number; isCorrect: boolean; feedback: string }>> {
  const resultMap = new Map<string, { scoreEarned: number; isCorrect: boolean; feedback: string }>();
  if (items.length === 0) return resultMap;

  const nonEmpty = items.filter((i) => i.studentAnswer.trim().length > 0);
  for (const empty of items) {
    if (!empty.studentAnswer.trim()) {
      resultMap.set(empty.questionId, {
        scoreEarned: 0,
        isCorrect: false,
        feedback: 'No answer was submitted for this conceptual prompt.',
      });
    }
  }
  if (nonEmpty.length === 0) return resultMap;

  const ai = getGeminiClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are an objective academic grader for SkillNova. Grade each short conceptual answer against the reference answer fairly. ' +
      'Award scoreEarned as 0 (incorrect/irrelevant), 0.5 (partially correct), or 1 (accurate and clear). ' +
      'Set isCorrect true only when scoreEarned >= 0.7. Never inflate scores for vague or blank responses.',
    input: JSON.stringify({ answers: nonEmpty }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          grades: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                questionId: { type: 'string' },
                scoreEarned: { type: 'number' },
                isCorrect: { type: 'boolean' },
                feedback: { type: 'string' },
              },
              required: ['questionId', 'scoreEarned', 'isCorrect', 'feedback'],
            },
          },
        },
        required: ['grades'],
      },
    },
  });

  const parsed = parseJsonObject<{
    grades?: { questionId: string; scoreEarned: number; isCorrect: boolean; feedback: string }[];
  }>(interaction.output_text, 'conceptual revision grading');

  for (const g of parsed.grades ?? []) {
    const score = Math.max(0, Math.min(1, Number(g.scoreEarned) || 0));
    resultMap.set(g.questionId, {
      scoreEarned: score >= 0.75 ? 1 : score >= 0.35 ? 0.5 : 0,
      isCorrect: score >= 0.75,
      feedback: String(g.feedback || '').trim(),
    });
  }
  return resultMap;
}

// ============================================================
// Modules 5 & 6: AI Technical Interviewer & Readiness Report
// ============================================================

export interface GeneratedInterviewPrompt {
  question: string;
  questionType: 'conceptual' | 'coding' | 'scenario';
  difficulty: Difficulty;
  language?: CodingLanguage;
  starterCode?: string;
  expectedFocus: string;
}

export async function generateInterviewQuestion(
  topicName: string,
  difficulty: Difficulty,
  mode: 'mixed' | 'conceptual' | 'coding',
  supportsCoding: boolean,
  defaultLanguage: CodingLanguage | undefined,
  priorQuestions: string[]
): Promise<GeneratedInterviewPrompt> {
  const ai = getGeminiClient();
  const askCoding =
    supportsCoding && (mode === 'coding' || (mode === 'mixed' && priorQuestions.length % 2 === 1));

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are a sharp, supportive senior software engineer conducting a realistic campus placement technical interview on SkillNova. ' +
      'Ask EXACTLY ONE focused interview question tailored strictly to the topic and difficulty level. ' +
      'Beginner: definitions, fundamentals, simple concepts. Intermediate: application, output prediction, practical problem-solving. ' +
      'Advanced: real-world scenarios, debugging/optimization, or complex coding. ' +
      'Never repeat priorQuestions. Keep the question crisp and clear (2-4 sentences). ' +
      (askCoding
        ? `Include a concise coding problem prompt and clean starterCode in ${defaultLanguage ? languageDisplayName(defaultLanguage) : 'Python'}.`
        : 'Do NOT ask for a full boilerplate program; set starterCode to empty string.'),
    input: JSON.stringify({
      topic: topicName,
      difficulty,
      questionType: askCoding ? 'coding' : difficulty === 'Advanced' ? 'scenario' : 'conceptual',
      language: askCoding ? defaultLanguage ?? 'python' : undefined,
      priorQuestions,
    }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          questionType: { type: 'string' },
          starterCode: { type: 'string' },
          expectedFocus: { type: 'string', description: 'Short 1-sentence rubric focus (internal).' },
        },
        required: ['question', 'questionType', 'expectedFocus'],
      },
    },
  });

  const parsed = parseJsonObject<{
    question?: string;
    questionType?: string;
    starterCode?: string;
    expectedFocus?: string;
  }>(interaction.output_text, 'interview question generation');

  const qType: 'conceptual' | 'coding' | 'scenario' = askCoding
    ? 'coding'
    : parsed.questionType === 'scenario' || difficulty === 'Advanced'
      ? 'scenario'
      : 'conceptual';

  return {
    question: String(parsed.question || '').trim(),
    questionType: qType,
    difficulty,
    ...(qType === 'coding' ? { language: defaultLanguage ?? 'python' } : {}),
    ...(qType === 'coding' && parsed.starterCode?.trim()
      ? { starterCode: parsed.starterCode.trim() }
      : {}),
    expectedFocus: String(parsed.expectedFocus || '').trim(),
  };
}

export interface EvaluatedInterviewTurnOutput {
  correctnessScore: number;
  clarityScore: number;
  conceptualScore: number;
  codingAccuracyScore: number | null;
  feedback: string;
  strengths: string[];
  improvements: string[];
  nextRecommendedDifficulty: Difficulty;
  followUpQuestion?: GeneratedInterviewPrompt;
}

export async function evaluateInterviewTurnAndFollowUp(args: {
  topicName: string;
  currentDifficulty: Difficulty;
  question: string;
  questionType: 'conceptual' | 'coding' | 'scenario';
  expectedFocus?: string;
  language?: CodingLanguage;
  studentAnswer: string;
  studentCode?: string;
  mode: 'mixed' | 'conceptual' | 'coding';
  supportsCoding: boolean;
  defaultLanguage?: CodingLanguage;
  shouldGenerateFollowUp: boolean;
  priorQuestions: string[];
}): Promise<EvaluatedInterviewTurnOutput> {
  const ai = getGeminiClient();
  const isCodingTurn = args.questionType === 'coding';
  const nextShouldBeCoding =
    args.supportsCoding &&
    (args.mode === 'coding' || (args.mode === 'mixed' && !isCodingTurn));

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'low' },
    system_instruction:
      'You are an experienced, fair technical interviewer evaluating a student’s response on SkillNova. ' +
      'Score strictly from 0 to 100 based ONLY on what the student actually wrote (never inflate blank/weak answers). ' +
      'Evaluate correctnessScore, clarityScore, conceptualScore' +
      (isCodingTurn
        ? ', and codingAccuracyScore by carefully tracing submitted code syntax, edge cases, and logic.'
        : ' (set codingAccuracyScore to -1 when no code is required).') +
      ' Recommend nextRecommendedDifficulty: step UP if average >= 80, step DOWN if average < 50, else keep currentDifficulty. ' +
      (args.shouldGenerateFollowUp
        ? 'Also generate ONE natural follow-up question in followUpQuestion building on the student’s answer at nextRecommendedDifficulty (never repeating priorQuestions).'
        : 'Leave followUpQuestion as an empty string.'),
    input: JSON.stringify({
      topic: args.topicName,
      currentDifficulty: args.currentDifficulty,
      questionAsked: args.question,
      questionType: args.questionType,
      expectedFocus: args.expectedFocus,
      language: args.language ? languageDisplayName(args.language) : undefined,
      studentTypedAnswer: args.studentAnswer,
      studentSubmittedCode: args.studentCode || undefined,
      nextTurnType: nextShouldBeCoding ? 'coding' : 'conceptual/scenario',
      priorQuestions: args.priorQuestions,
    }),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          correctnessScore: { type: 'integer' },
          clarityScore: { type: 'integer' },
          conceptualScore: { type: 'integer' },
          codingAccuracyScore: { type: 'integer' },
          feedback: { type: 'string' },
          strengths: { type: 'array', items: { type: 'string' } },
          improvements: { type: 'array', items: { type: 'string' } },
          nextRecommendedDifficulty: { type: 'string' },
          followUpQuestion: { type: 'string' },
          followUpType: { type: 'string' },
          followUpStarterCode: { type: 'string' },
          followUpExpectedFocus: { type: 'string' },
        },
        required: [
          'correctnessScore',
          'clarityScore',
          'conceptualScore',
          'codingAccuracyScore',
          'feedback',
          'strengths',
          'improvements',
          'nextRecommendedDifficulty',
        ],
      },
    },
  });

  const parsed = parseJsonObject<{
    correctnessScore?: number;
    clarityScore?: number;
    conceptualScore?: number;
    codingAccuracyScore?: number;
    feedback?: string;
    strengths?: string[];
    improvements?: string[];
    nextRecommendedDifficulty?: string;
    followUpQuestion?: string;
    followUpType?: string;
    followUpStarterCode?: string;
    followUpExpectedFocus?: string;
  }>(interaction.output_text, 'interview answer evaluation');

  const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  const validDiff = (d: string | undefined): Difficulty =>
    d === 'Beginner' || d === 'Intermediate' || d === 'Advanced' ? d : args.currentDifficulty;

  const nextDiff = validDiff(parsed.nextRecommendedDifficulty);
  const codingScore =
    isCodingTurn && typeof parsed.codingAccuracyScore === 'number' && parsed.codingAccuracyScore >= 0
      ? clamp(parsed.codingAccuracyScore)
      : isCodingTurn
        ? 0
        : null;

  let followUpQuestion: GeneratedInterviewPrompt | undefined;
  if (args.shouldGenerateFollowUp && parsed.followUpQuestion?.trim()) {
    const fType: 'conceptual' | 'coding' | 'scenario' = nextShouldBeCoding
      ? 'coding'
      : parsed.followUpType === 'scenario' || nextDiff === 'Advanced'
        ? 'scenario'
        : 'conceptual';
    followUpQuestion = {
      question: parsed.followUpQuestion.trim(),
      questionType: fType,
      difficulty: nextDiff,
      ...(fType === 'coding' ? { language: args.defaultLanguage ?? 'python' } : {}),
      ...(fType === 'coding' && parsed.followUpStarterCode?.trim()
        ? { starterCode: parsed.followUpStarterCode.trim() }
        : {}),
      expectedFocus: String(parsed.followUpExpectedFocus || '').trim(),
    };
  }

  return {
    correctnessScore: clamp(parsed.correctnessScore),
    clarityScore: clamp(parsed.clarityScore),
    conceptualScore: clamp(parsed.conceptualScore),
    codingAccuracyScore: codingScore,
    feedback: String(parsed.feedback || '').trim(),
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String).slice(0, 4) : [],
    improvements: Array.isArray(parsed.improvements)
      ? parsed.improvements.map(String).slice(0, 4)
      : [],
    nextRecommendedDifficulty: nextDiff,
    followUpQuestion,
  };
}

export async function generateInterviewSummaryNarratives(args: {
  topicName: string;
  metrics: {
    technicalKnowledge: number;
    conceptualUnderstanding: number;
    problemSolvingAbility: number;
    answerClarity: number;
    codingAccuracy: number | null;
    overallReadiness: number;
  };
  improvementsSeen: string[];
  strengthsSeen: string[];
}): Promise<{ summary: string; recommendedTopics: string[]; strengths: string[] }> {
  const ai = getGeminiClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'Summarize a completed mock interview strictly from the verified numeric metrics and turn feedback provided. ' +
      'NEVER invent scores, badges, or claims absent from the input. Keep summary concise (2-3 sentences).',
    input: JSON.stringify(args),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          recommendedTopics: { type: 'array', items: { type: 'string' } },
          strengths: { type: 'array', items: { type: 'string' } },
        },
        required: ['summary', 'recommendedTopics', 'strengths'],
      },
    },
  });

  const parsed = parseJsonObject<{
    summary?: string;
    recommendedTopics?: string[];
    strengths?: string[];
  }>(interaction.output_text, 'interview readiness summary');

  return {
    summary: String(parsed.summary || '').trim(),
    recommendedTopics: Array.isArray(parsed.recommendedTopics)
      ? parsed.recommendedTopics.map(String).slice(0, 5)
      : [],
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String).slice(0, 5) : [],
  };
}

// ============================================================
// Module 7: Personalized Weekly Revision Roadmap
// ============================================================

export interface GeneratedRoadmapOutput {
  focusSummary: string;
  tasks: {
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
  }[];
}

export async function generatePersonalizedRoadmap(input: {
  studentName: string;
  retentionTopics: {
    categoryId: CategoryId;
    subtopicId?: string;
    topicName: string;
    latestScore: number;
    daysSinceLastPractice: number;
    status: string;
    supportsCoding: boolean;
  }[];
  interviewGaps: { topicName: string; overallReadiness: number | null; recommendedTopics: string[] }[];
}): Promise<GeneratedRoadmapOutput> {
  const ai = getGeminiClient();
  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    store: false,
    generation_config: { thinking_level: 'minimal' },
    system_instruction:
      'You are an academic mentor building a practical 7-day personalized revision roadmap for a college student on SkillNova. ' +
      'Prioritize topics marked Reassessment Needed or Revision Recommended and weak interview topics FIRST. ' +
      'If the student has very few completed topics, build a balanced starter week grounded in what they attempted plus core placement fundamentals. ' +
      'Create 5 to 7 concrete tasks labeled "Day 1" through "Day 7". ' +
      'For each task include crisp shortNotes (2-3 actionable bullet points in prose), 2 practiceQuestions, and a codingExerciseHint whenever relevant.',
    input: JSON.stringify(input),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          focusSummary: { type: 'string' },
          tasks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                dayLabel: { type: 'string' },
                priority: { type: 'string' },
                activityType: { type: 'string' },
                categoryId: { type: 'string' },
                subtopicId: { type: 'string' },
                topicName: { type: 'string' },
                title: { type: 'string' },
                shortNotes: { type: 'string' },
                practiceQuestions: { type: 'array', items: { type: 'string' } },
                codingExerciseHint: { type: 'string' },
                estimatedMinutes: { type: 'integer' },
              },
              required: [
                'dayLabel',
                'priority',
                'activityType',
                'topicName',
                'title',
                'shortNotes',
                'practiceQuestions',
                'estimatedMinutes',
              ],
            },
          },
        },
        required: ['focusSummary', 'tasks'],
      },
    },
  });

  const parsed = parseJsonObject<GeneratedRoadmapOutput>(
    interaction.output_text,
    'personalized revision roadmap generation'
  );

  const rawTasks = Array.isArray(parsed.tasks) ? parsed.tasks.slice(0, 7) : [];
  if (rawTasks.length === 0) {
    throw new Error('Unable to generate roadmap tasks right now. Please try again.');
  }

  return {
    focusSummary: String(parsed.focusSummary || '').trim(),
    tasks: rawTasks.map((t, i) => ({
      dayLabel: String(t.dayLabel || `Day ${i + 1}`).slice(0, 20),
      priority: t.priority === 'High' || t.priority === 'Low' ? t.priority : 'Medium',
      activityType:
        t.activityType === 'mcq-practice' ||
        t.activityType === 'coding-exercise' ||
        t.activityType === 'interview-prep'
          ? t.activityType
          : 'revise-notes',
      categoryId: t.categoryId,
      subtopicId: t.subtopicId,
      topicName: String(t.topicName || 'Core Review').trim(),
      title: String(t.title || 'Focused Review Session').trim(),
      shortNotes: String(t.shortNotes || '').trim(),
      practiceQuestions: Array.isArray(t.practiceQuestions)
        ? t.practiceQuestions.map(String).slice(0, 4)
        : [],
      ...(t.codingExerciseHint?.trim() ? { codingExerciseHint: t.codingExerciseHint.trim() } : {}),
      estimatedMinutes: Math.max(10, Math.min(120, Math.round(Number(t.estimatedMinutes) || 25))),
    })),
  };
}

