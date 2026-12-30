import type { CategoryId, CodingChallengePublic, CodingLanguage, Difficulty, SkillCategory } from '../shared/types.ts';
import { PROGRAMMING_QUESTIONS, type ServerMcqQuestion } from './bank/programming.ts';
import { CS_FUNDAMENTALS_QUESTIONS } from './bank/csFundamentals.ts';
import { APTITUDE_VERBAL_QUESTIONS } from './bank/aptitudeVerbal.ts';
import { countSubtopicsForCategory } from './subtopics.ts';

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'java',
    name: 'Java',
    shortName: 'Java',
    description: 'OOP, JVM internals, interfaces, collections, multithreading, and file handling.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: true,
    totalSubtopics: countSubtopicsForCategory('java'),
    group: 'Programming',
  },
  {
    id: 'python',
    name: 'Python',
    shortName: 'Python',
    description: 'Core types, collections, functions, OOP, exception handling, and modules.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: true,
    totalSubtopics: countSubtopicsForCategory('python'),
    group: 'Programming',
  },
  {
    id: 'c-programming',
    name: 'C Programming',
    shortName: 'C',
    description: 'Data types, control flow, arrays, strings, pointers, structs, and files.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: true,
    totalSubtopics: countSubtopicsForCategory('c-programming'),
    group: 'Programming',
  },
  {
    id: 'cpp',
    name: 'C++',
    shortName: 'C++',
    description: 'Functions, OOP, constructors, polymorphism, templates, and exceptions.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: true,
    totalSubtopics: countSubtopicsForCategory('cpp'),
    group: 'Programming',
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    shortName: 'DSA',
    description: 'Arrays, linked lists, stacks, queues, trees, BSTs, graphs, sorting, and hashing.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: true,
    totalSubtopics: countSubtopicsForCategory('data-structures'),
    group: 'Computer Science',
  },
  {
    id: 'dbms-sql',
    name: 'DBMS and SQL',
    shortName: 'DBMS',
    description: 'Models, ER diagrams, keys, normalization, SQL commands, joins, and transactions.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: false,
    totalSubtopics: countSubtopicsForCategory('dbms-sql'),
    group: 'Computer Science',
  },
  {
    id: 'aptitude',
    name: 'Aptitude',
    shortName: 'Aptitude',
    description: 'Number systems, percentages, profit/loss, interest, work, speed, and probability.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: false,
    totalSubtopics: countSubtopicsForCategory('aptitude'),
    group: 'Career Skills',
  },
  {
    id: 'logical-reasoning',
    name: 'Logical Reasoning',
    shortName: 'Logic',
    description: 'Series, coding/decoding, blood relations, directions, syllogisms, and puzzles.',
    questionCount: 10,
    defaultDurationMinutes: 15,
    supportsCoding: false,
    totalSubtopics: countSubtopicsForCategory('logical-reasoning'),
    group: 'Career Skills',
  },
  {
    id: 'english-communication',
    name: 'English Communication',
    shortName: 'English',
    description: 'Grammar, tenses, articles, vocabulary, comprehension, and error detection.',
    questionCount: 10,
    defaultDurationMinutes: 12,
    supportsCoding: false,
    totalSubtopics: countSubtopicsForCategory('english-communication'),
    group: 'Career Skills',
  },
];

export const ALL_QUESTIONS: ServerMcqQuestion[] = [
  ...PROGRAMMING_QUESTIONS,
  ...CS_FUNDAMENTALS_QUESTIONS,
  ...APTITUDE_VERBAL_QUESTIONS,
];

const QUESTION_BY_ID = new Map<string, ServerMcqQuestion>(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getCategoryById(id: string): SkillCategory | undefined {
  return SKILL_CATEGORIES.find((c) => c.id === id);
}

export function getQuestionById(id: string): ServerMcqQuestion | undefined {
  return QUESTION_BY_ID.get(id);
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickQuestionsForAssessment(
  categoryId: CategoryId,
  difficulty: Difficulty,
  count = 10
): ServerMcqQuestion[] {
  const pool = ALL_QUESTIONS.filter((q) => q.categoryId === categoryId);
  const exact = shuffle(pool.filter((q) => q.difficulty === difficulty));
  const adjacentOrder: Difficulty[] =
    difficulty === 'Beginner'
      ? ['Intermediate', 'Advanced']
      : difficulty === 'Intermediate'
        ? ['Beginner', 'Advanced']
        : ['Intermediate', 'Beginner'];

  const picked: ServerMcqQuestion[] = [...exact];
  for (const d of adjacentOrder) {
    if (picked.length >= count) break;
    picked.push(...shuffle(pool.filter((q) => q.difficulty === d)));
  }

  return shuffle(picked.slice(0, count));
}

export interface ServerTestCase {
  id: string;
  label: string;
  visibility: 'public' | 'hidden';
  input: string;
  expectedOutput: string;
}

export interface ServerCodingChallenge extends CodingChallengePublic {
  testCases: ServerTestCase[];
  referenceNotes: string;
}

const CODING_CHALLENGES: ServerCodingChallenge[] = [
  {
    id: 'two-sum-indices',
    title: 'Two Sum Pair Indices',
    difficulty: 'Beginner',
    category: 'Arrays & Hashing',
    description:
      'Given an integer n, an array of n integers, and a target integer, print the zero-based indices of the two distinct elements whose sum equals target (space-separated, smaller index first). Assume exactly one valid pair exists.',
    inputFormat: 'Line 1: integer n\nLine 2: n space-separated integers\nLine 3: integer target',
    outputFormat: 'Two space-separated indices i j (i < j)',
    constraints: ['2 <= n <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'Exactly one valid pair exists'],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    sampleTestCases: [
      { id: 'ts-pub-1', label: 'Sample 1', input: '4\n2 7 11 15\n9', expectedOutput: '0 1' },
      { id: 'ts-pub-2', label: 'Sample 2', input: '3\n3 2 4\n6', expectedOutput: '1 2' },
    ],
    hiddenTestCaseCount: 3,
    testCases: [
      { id: 'ts-pub-1', label: 'Sample 1', visibility: 'public', input: '4\n2 7 11 15\n9', expectedOutput: '0 1' },
      { id: 'ts-pub-2', label: 'Sample 2', visibility: 'public', input: '3\n3 2 4\n6', expectedOutput: '1 2' },
      { id: 'ts-hid-1', label: 'Duplicate Values', visibility: 'hidden', input: '2\n3 3\n6', expectedOutput: '0 1' },
      { id: 'ts-hid-2', label: 'Negative Numbers', visibility: 'hidden', input: '5\n-4 1 7 -2 9\n5', expectedOutput: '0 4' },
      { id: 'ts-hid-3', label: 'Zero Target', visibility: 'hidden', input: '4\n8 -3 5 3\n0', expectedOutput: '1 3' },
    ],
    referenceNotes: 'Must find two distinct indices i < j such that nums[i] + nums[j] == target and print "i j". Hash map gives O(n) time; nested loop gives O(n^2) which is also functionally correct for small inputs.',
    starterCode: {
      c: `#include <stdio.h>\n\nint main() {\n    int n, target;\n    if (scanf("%d", &n) != 1) return 0;\n    int nums[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);\n    scanf("%d", &target);\n\n    // Write your solution here\n\n    return 0;\n}`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n;\n    vector<int> nums(n);\n    for (int i = 0; i < n; i++) cin >> nums[i];\n    cin >> target;\n\n    // Write your solution here\n\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] nums = new int[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();\n        int target = sc.nextInt();\n\n        // Write your solution here\n    }\n}`,
      python: `import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    nums = data[1:n+1]\n    target = data[n+1]\n\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()`,
    },
  },
  {
    id: 'balanced-parentheses',
    title: 'Balanced Brackets Validator',
    difficulty: 'Intermediate',
    category: 'Stacks',
    description:
      'Given a string consisting solely of bracket characters (, ), {, }, [, and ], determine whether the string is properly balanced and nested. Print YES if balanced, otherwise NO.',
    inputFormat: 'Single line containing bracket string s',
    outputFormat: 'YES or NO',
    constraints: ['1 <= |s| <= 10^5', 'Characters are strictly from ()[]{}'],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    sampleTestCases: [
      { id: 'bp-pub-1', label: 'Sample 1', input: '{[()]}', expectedOutput: 'YES' },
      { id: 'bp-pub-2', label: 'Sample 2', input: '([)]', expectedOutput: 'NO' },
    ],
    hiddenTestCaseCount: 3,
    testCases: [
      { id: 'bp-pub-1', label: 'Sample 1', visibility: 'public', input: '{[()]}', expectedOutput: 'YES' },
      { id: 'bp-pub-2', label: 'Sample 2', visibility: 'public', input: '([)]', expectedOutput: 'NO' },
      { id: 'bp-hid-1', label: 'Unclosed Opener', visibility: 'hidden', input: '((({}[]', expectedOutput: 'NO' },
      { id: 'bp-hid-2', label: 'Sequential Valid Groups', visibility: 'hidden', input: '()[]{}', expectedOutput: 'YES' },
      { id: 'bp-hid-3', label: 'Leading Closer', visibility: 'hidden', input: ']{}[]', expectedOutput: 'NO' },
    ],
    referenceNotes: 'Use a stack to push openers and match closers in LIFO order. Ensure stack is empty at end and never pop from an empty stack.',
    starterCode: {
      c: `#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char s[100005];\n    if (scanf("%s", s) != 1) return 0;\n\n    // Check balanced brackets and print YES or NO\n\n    return 0;\n}`,
      cpp: `#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    cin >> s;\n\n    // Check balanced brackets and print YES or NO\n\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n\n        // Check balanced brackets and print YES or NO\n    }\n}`,
      python: `def solve():\n    s = input().strip()\n    # Check balanced brackets and print YES or NO\n\nif __name__ == "__main__":\n    solve()`,
    },
  },
  {
    id: 'max-subarray-sum',
    title: 'Maximum Subarray Sum',
    difficulty: 'Intermediate',
    category: 'Dynamic Programming',
    description:
      'Given an integer array of length n, find the contiguous non-empty subarray with the largest possible sum and print that sum.',
    inputFormat: 'Line 1: integer n\nLine 2: n space-separated integers',
    outputFormat: 'Single integer representing maximum subarray sum',
    constraints: ['1 <= n <= 10^5', '-10^4 <= arr[i] <= 10^4'],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    sampleTestCases: [
      { id: 'ms-pub-1', label: 'Sample 1', input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6' },
      { id: 'ms-pub-2', label: 'Sample 2', input: '1\n5', expectedOutput: '5' },
    ],
    hiddenTestCaseCount: 3,
    testCases: [
      { id: 'ms-pub-1', label: 'Sample 1', visibility: 'public', input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6' },
      { id: 'ms-pub-2', label: 'Sample 2', visibility: 'public', input: '1\n5', expectedOutput: '5' },
      { id: 'ms-hid-1', label: 'All Negative Values', visibility: 'hidden', input: '4\n-8 -3 -6 -2', expectedOutput: '-2' },
      { id: 'ms-hid-2', label: 'All Positive Values', visibility: 'hidden', input: '4\n2 4 1 3', expectedOutput: '10' },
      { id: 'ms-hid-3', label: 'Mixed Peak at End', visibility: 'hidden', input: '5\n-1 -2 5 -1 6', expectedOutput: '10' },
    ],
    referenceNotes: 'Kadane’s algorithm initializes current and best to arr[0] (NOT 0!) so all-negative arrays return the largest single element.',
    starterCode: {
      c: `#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    long long arr[100005];\n    for (int i = 0; i < n; i++) scanf("%lld", &arr[i]);\n\n    // Implement Kadane's algorithm\n\n    return 0;\n}`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<long long> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n\n    // Implement Kadane's algorithm\n\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[] arr = new long[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextLong();\n\n        // Implement Kadane's algorithm\n    }\n}`,
      python: `import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    arr = data[1:n+1]\n\n    # Implement Kadane's algorithm\n\nif __name__ == "__main__":\n    solve()`,
    },
  },
  {
    id: 'palindrome-clean',
    title: 'Alphanumeric Palindrome Check',
    difficulty: 'Beginner',
    category: 'Strings',
    description:
      'Given a line of text, ignore all non-alphanumeric characters and letter casing. Print TRUE if the cleaned string reads the same forward and backward, otherwise print FALSE.',
    inputFormat: 'Single line of text s',
    outputFormat: 'TRUE or FALSE',
    constraints: ['1 <= |s| <= 10^4'],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    sampleTestCases: [
      { id: 'pl-pub-1', label: 'Sample 1', input: 'A man, a plan, a canal: Panama', expectedOutput: 'TRUE' },
      { id: 'pl-pub-2', label: 'Sample 2', input: 'race a car', expectedOutput: 'FALSE' },
    ],
    hiddenTestCaseCount: 3,
    testCases: [
      { id: 'pl-pub-1', label: 'Sample 1', visibility: 'public', input: 'A man, a plan, a canal: Panama', expectedOutput: 'TRUE' },
      { id: 'pl-pub-2', label: 'Sample 2', visibility: 'public', input: 'race a car', expectedOutput: 'FALSE' },
      { id: 'pl-hid-1', label: 'Digits Included', visibility: 'hidden', input: '12321!', expectedOutput: 'TRUE' },
      { id: 'pl-hid-2', label: 'Punctuation Only', visibility: 'hidden', input: '.,;: ', expectedOutput: 'TRUE' },
      { id: 'pl-hid-3', label: 'Mixed Case Non-Palindrome', visibility: 'hidden', input: '0P', expectedOutput: 'FALSE' },
    ],
    referenceNotes: 'Filter only letters and digits, lowercase them, and verify left/right symmetry using two pointers or reverse comparison. Empty cleaned string is TRUE.',
    starterCode: {
      c: `#include <stdio.h>\n#include <ctype.h>\n#include <string.h>\n\nint main() {\n    char s[10005];\n    if (!fgets(s, sizeof(s), stdin)) return 0;\n\n    // Check alphanumeric palindrome and print TRUE or FALSE\n\n    return 0;\n}`,
      cpp: `#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string s;\n    getline(cin, s);\n\n    // Check alphanumeric palindrome and print TRUE or FALSE\n\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine();\n\n        // Check alphanumeric palindrome and print TRUE or FALSE\n    }\n}`,
      python: `import sys\n\ndef solve():\n    s = sys.stdin.readline()\n    # Check alphanumeric palindrome and print TRUE or FALSE\n\nif __name__ == "__main__":\n    solve()`,
    },
  },
  {
    id: 'binary-search-target',
    title: 'Binary Search Target Index',
    difficulty: 'Advanced',
    category: 'Searching',
    description:
      'Given a sorted array of n distinct ascending integers and a target value, find the zero-based index of target in O(log n) time. If target is not present, print -1.',
    inputFormat: 'Line 1: integer n\nLine 2: n sorted ascending integers\nLine 3: integer target',
    outputFormat: 'Zero-based index of target, or -1 if absent',
    constraints: ['1 <= n <= 10^5', 'Elements are strictly ascending', 'Required complexity: O(log n)'],
    supportedLanguages: ['c', 'cpp', 'java', 'python'],
    sampleTestCases: [
      { id: 'bs-pub-1', label: 'Sample 1', input: '6\n-1 0 3 5 9 12\n9', expectedOutput: '4' },
      { id: 'bs-pub-2', label: 'Sample 2', input: '6\n-1 0 3 5 9 12\n2', expectedOutput: '-1' },
    ],
    hiddenTestCaseCount: 3,
    testCases: [
      { id: 'bs-pub-1', label: 'Sample 1', visibility: 'public', input: '6\n-1 0 3 5 9 12\n9', expectedOutput: '4' },
      { id: 'bs-pub-2', label: 'Sample 2', visibility: 'public', input: '6\n-1 0 3 5 9 12\n2', expectedOutput: '-1' },
      { id: 'bs-hid-1', label: 'First Element', visibility: 'hidden', input: '5\n10 20 30 40 50\n10', expectedOutput: '0' },
      { id: 'bs-hid-2', label: 'Last Element', visibility: 'hidden', input: '5\n10 20 30 40 50\n50', expectedOutput: '4' },
      { id: 'bs-hid-3', label: 'Single Element Miss', visibility: 'hidden', input: '1\n7\n3', expectedOutput: '-1' },
    ],
    referenceNotes: 'Standard binary search using left <= right and mid = left + (right - left) / 2 to avoid integer overflow.',
    starterCode: {
      c: `#include <stdio.h>\n\nint main() {\n    int n, target;\n    if (scanf("%d", &n) != 1) return 0;\n    int arr[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    scanf("%d", &target);\n\n    // Write O(log n) binary search\n\n    return 0;\n}`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    cin >> target;\n\n    // Write O(log n) binary search\n\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int target = sc.nextInt();\n\n        // Write O(log n) binary search\n    }\n}`,
      python: `import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    arr = data[1:n+1]\n    target = data[n+1]\n\n    # Write O(log n) binary search\n\nif __name__ == "__main__":\n    solve()`,
    },
  },
];

export function getPublicCodingChallenges(): CodingChallengePublic[] {
  return CODING_CHALLENGES.map(({ testCases: _tc, referenceNotes: _rn, ...pub }) => pub);
}

export function getServerCodingChallengeById(id: string): ServerCodingChallenge | undefined {
  return CODING_CHALLENGES.find((c) => c.id === id);
}

export function languageDisplayName(lang: CodingLanguage): string {
  switch (lang) {
    case 'c':
      return 'C';
    case 'cpp':
      return 'C++';
    case 'java':
      return 'Java';
    case 'python':
      return 'Python';
  }
}
