import type { InterviewTopicMeta } from '../shared/types.ts';

export const INTERVIEW_TOPICS: InterviewTopicMeta[] = [
  {
    id: 'java',
    name: 'Java',
    group: 'Programming',
    description: 'JVM internals, OOP pillars, collections, exceptions, multithreading, and Java 8+ streams.',
    supportsCoding: true,
    defaultLanguage: 'java',
    sampleFocus: {
      Beginner: 'Basic definitions, JDK/JRE/JVM, data types, and OOP fundamentals.',
      Intermediate: 'HashMap internals, output prediction, exception handling, and interfaces.',
      Advanced: 'Concurrency locks, memory model, GC tuning, and coding optimization.',
    },
  },
  {
    id: 'python',
    name: 'Python',
    group: 'Programming',
    description: 'Core data structures, mutability, comprehensions, decorators, OOP, and runtime behavior.',
    supportsCoding: true,
    defaultLanguage: 'python',
    sampleFocus: {
      Beginner: 'Lists vs tuples, dictionaries, indentation, and basic functions.',
      Intermediate: 'Generators, shallow vs deep copy, output tracing, and lambda functions.',
      Advanced: 'GIL, async/await, memory management, and algorithmic problem solving.',
    },
  },
  {
    id: 'c',
    name: 'C',
    group: 'Programming',
    description: 'Pointers, memory allocation, structs, bitwise ops, preprocessor directives, and undefined behavior.',
    supportsCoding: true,
    defaultLanguage: 'c',
    sampleFocus: {
      Beginner: 'Data types, loops, arrays, functions, and basic pointer syntax.',
      Intermediate: 'Pointer arithmetic, dynamic memory (malloc/free), and output tracing.',
      Advanced: 'Function pointers, memory leaks, debugging UB, and low-level optimization.',
    },
  },
  {
    id: 'cpp',
    name: 'C++',
    group: 'Programming',
    description: 'STL containers, OOP, virtual functions, RAII, smart pointers, templates, and move semantics.',
    supportsCoding: true,
    defaultLanguage: 'cpp',
    sampleFocus: {
      Beginner: 'References vs pointers, classes, constructors, and basic STL vectors.',
      Intermediate: 'Virtual dispatch, polymorphism, operator overloading, and output prediction.',
      Advanced: 'Move semantics, smart pointers, template programming, and optimization.',
    },
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    group: 'Core CS',
    description: 'Arrays, linked lists, stacks, queues, trees, BSTs, heaps, graphs, hashing, and Big-O.',
    supportsCoding: true,
    defaultLanguage: 'python',
    sampleFocus: {
      Beginner: 'Array vs linked list trade-offs, stack/queue operations, and basic Big-O.',
      Intermediate: 'Tree traversals, hash collisions, BFS/DFS, and applied problem solving.',
      Advanced: 'Graph shortest paths, balancing trees, LRU design, and optimization.',
    },
  },
  {
    id: 'dbms',
    name: 'DBMS',
    group: 'Core CS',
    description: 'Relational models, ER diagrams, normalization, ACID transactions, indexing, and locking.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'Keys, ER entities, schemas, and basic ACID properties.',
      Intermediate: 'Normalization (1NF–BCNF), isolation levels, and indexing trade-offs.',
      Advanced: 'Deadlock recovery, MVCC, query planner design, and sharding scenarios.',
    },
  },
  {
    id: 'sql',
    name: 'SQL',
    group: 'Core CS',
    description: 'Joins, aggregations, subqueries, CTEs, window functions, constraints, and query optimization.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'SELECT, WHERE, GROUP BY, basic DDL/DML commands, and PRIMARY KEY.',
      Intermediate: 'INNER/LEFT joins, subqueries, HAVING vs WHERE, and query output prediction.',
      Advanced: 'Window functions, query execution plans, composite indexes, and tuning.',
    },
  },
  {
    id: 'operating-systems',
    name: 'Operating Systems',
    group: 'Core CS',
    description: 'Processes, threads, CPU scheduling, synchronization, deadlocks, paging, and virtual memory.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'Process vs thread, kernel vs user mode, and basic scheduling algorithms.',
      Intermediate: 'Semaphores, mutexes, page replacement, and Banker’s algorithm.',
      Advanced: 'Thrashing mitigation, TLB shootdowns, copy-on-write, and real-world debugging.',
    },
  },
  {
    id: 'computer-networks',
    name: 'Computer Networks',
    group: 'Core CS',
    description: 'OSI/TCP-IP layers, HTTP/HTTPS, DNS, TLS, routing protocols, TCP congestion, and sockets.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'OSI layers, IP vs MAC, DNS purpose, and HTTP methods.',
      Intermediate: 'TCP 3-way handshake, UDP vs TCP, subnetting, and status codes.',
      Advanced: 'Congestion control, HTTP/2 vs HTTP/3, TLS handshake, and latency debugging.',
    },
  },
  {
    id: 'aptitude',
    name: 'Aptitude',
    group: 'Placement Skills',
    description: 'Quantitative reasoning, probability, combinatorics, percentages, time-work, and ratios.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'Percentages, ratios, averages, and simple interest word problems.',
      Intermediate: 'Time-speed-distance, mixtures, profit/loss, and probability setups.',
      Advanced: 'Multi-step permutations, conditional probability, and timed reasoning.',
    },
  },
  {
    id: 'communication-skills',
    name: 'Communication Skills',
    group: 'Placement Skills',
    description: 'Structured explanations, STAR behavioral answers, active listening, and workplace clarity.',
    supportsCoding: false,
    sampleFocus: {
      Beginner: 'Self-introduction structure, email clarity, and concise explanations.',
      Intermediate: 'Explaining technical projects clearly, handling feedback, and teamwork.',
      Advanced: 'Stakeholder trade-off communication, conflict resolution, and leadership.',
    },
  },
];

export function getInterviewTopicById(id: string): InterviewTopicMeta | undefined {
  return INTERVIEW_TOPICS.find((t) => t.id === id);
}
