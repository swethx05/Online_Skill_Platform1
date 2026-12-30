import type { ServerMcqQuestion } from './programming.ts';

export const CS_FUNDAMENTALS_QUESTIONS: ServerMcqQuestion[] = [
  // Data Structures (12 questions)
  {
    id: 'ds-1',
    categoryId: 'data-structures',
    topic: 'Stacks & Queues',
    difficulty: 'Beginner',
    prompt: 'Which principle governs operations on a Stack data structure?',
    options: ['FIFO (First In, First Out)', 'LIFO (Last In, First Out)', 'Priority Order', 'Random Access'],
    correctIndex: 1,
    explanation: 'Stacks insert and remove elements from the same end (the top), following Last In, First Out.'
  },
  {
    id: 'ds-2',
    categoryId: 'data-structures',
    topic: 'Arrays',
    difficulty: 'Beginner',
    prompt: 'What is the time complexity of accessing an element by index in an array?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    explanation: 'Arrays store elements contiguously, allowing direct address arithmetic in constant O(1) time.'
  },
  {
    id: 'ds-3',
    categoryId: 'data-structures',
    topic: 'Trees',
    difficulty: 'Beginner',
    prompt: 'Which traversal of a Binary Search Tree (BST) visits nodes in sorted ascending order?',
    options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
    correctIndex: 1,
    explanation: 'In-order traversal (left, root, right) visits BST keys from smallest to largest.'
  },
  {
    id: 'ds-4',
    categoryId: 'data-structures',
    topic: 'Linked Lists',
    difficulty: 'Beginner',
    prompt: 'What is the time complexity to insert a new node at the head of a singly linked list?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 0,
    explanation: 'Updating the new node’s next pointer to the current head and reassigning head takes O(1) time.'
  },
  {
    id: 'ds-5',
    categoryId: 'data-structures',
    topic: 'Sorting & Searching',
    difficulty: 'Intermediate',
    prompt: 'Which sorting algorithm guarantees O(n log n) worst-case time complexity?',
    options: ['Quick Sort (first-element pivot)', 'Merge Sort', 'Insertion Sort', 'Bubble Sort'],
    correctIndex: 1,
    explanation: 'Merge Sort always splits the array in half and merges linearly, guaranteeing O(n log n) worst-case.'
  },
  {
    id: 'ds-6',
    categoryId: 'data-structures',
    topic: 'Heaps',
    difficulty: 'Intermediate',
    prompt: 'In a binary min-heap with n elements, what is the time complexity of extracting the minimum?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'Removing the root requires swapping the last element to root and sifting down height O(log n).'
  },
  {
    id: 'ds-7',
    categoryId: 'data-structures',
    topic: 'Graphs',
    difficulty: 'Intermediate',
    prompt: 'Which traversal algorithm finds the shortest path in an unweighted graph?',
    options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Kruskal’s Algorithm', 'Topological Sort'],
    correctIndex: 1,
    explanation: 'BFS explores vertices level by level in distance order from the source.'
  },
  {
    id: 'ds-8',
    categoryId: 'data-structures',
    topic: 'Linked Lists',
    difficulty: 'Intermediate',
    prompt: 'Which technique detects a cycle in a linked list using O(1) extra space?',
    options: ['Hash set of visited nodes', 'Floyd’s slow and fast pointer algorithm', 'Recursive DFS', 'Sorting node pointers'],
    correctIndex: 1,
    explanation: 'Moving a slow pointer by 1 step and a fast pointer by 2 steps guarantees they meet if a cycle exists.'
  },
  {
    id: 'ds-9',
    categoryId: 'data-structures',
    topic: 'Graphs',
    difficulty: 'Advanced',
    prompt: 'When does Dijkstra’s algorithm fail to guarantee shortest paths?',
    options: ['When the graph is disconnected', 'When the graph contains negative edge weights', 'When the graph has cycles of positive edges', 'When using an adjacency list'],
    correctIndex: 1,
    explanation: 'Dijkstra assumes path lengths never decrease when adding edges; negative weights violate this greedy invariant.'
  },
  {
    id: 'ds-10',
    categoryId: 'data-structures',
    topic: 'Disjoint Sets',
    difficulty: 'Advanced',
    prompt: 'What is the amortized per-operation complexity of Union-Find with path compression and union by rank?',
    options: ['O(log n)', 'O(α(n)) (inverse Ackermann, effectively constant)', 'O(√n)', 'O(n)'],
    correctIndex: 1,
    explanation: 'Path compression combined with union by rank yields near-constant amortized O(α(n)) time.'
  },
  {
    id: 'ds-11',
    categoryId: 'data-structures',
    topic: 'Balanced Trees',
    difficulty: 'Advanced',
    prompt: 'What is the maximum allowed balance factor |height(left) - height(right)| for any node in an AVL tree?',
    options: ['0', '1', '2', 'log₂(n)'],
    correctIndex: 1,
    explanation: 'AVL trees maintain strict height balance where every node’s left and right subtree heights differ by at most 1.'
  },
  {
    id: 'ds-12',
    categoryId: 'data-structures',
    topic: 'Tries & Strings',
    difficulty: 'Advanced',
    prompt: 'What is the lookup time complexity for a word of length L in a Trie containing N words?',
    options: ['O(L)', 'O(log N)', 'O(N)', 'O(L × N)'],
    correctIndex: 0,
    explanation: 'Traversing a Trie follows one character edge per step, taking time proportional only to word length L.'
  },

  // DBMS and SQL (12 questions)
  {
    id: 'dbms-1',
    categoryId: 'dbms-sql',
    topic: 'Relational Keys',
    difficulty: 'Beginner',
    prompt: 'Which constraint uniquely identifies each row in a relational table and disallows NULL values?',
    options: ['Foreign Key', 'Primary Key', 'Check Constraint', 'Default Constraint'],
    correctIndex: 1,
    explanation: 'A Primary Key enforces both uniqueness and NOT NULL for every row.'
  },
  {
    id: 'dbms-2',
    categoryId: 'dbms-sql',
    topic: 'SQL Queries',
    difficulty: 'Beginner',
    prompt: 'Which SQL clause filters aggregated groups produced by GROUP BY?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: 'WHERE filters rows before aggregation; HAVING filters grouped rows after GROUP BY.'
  },
  {
    id: 'dbms-3',
    categoryId: 'dbms-sql',
    topic: 'SQL Joins',
    difficulty: 'Beginner',
    prompt: 'Which JOIN returns all rows from the left table and matched rows from the right table (or NULL if unmatched)?',
    options: ['INNER JOIN', 'LEFT OUTER JOIN', 'CROSS JOIN', 'SELF JOIN'],
    correctIndex: 1,
    explanation: 'LEFT OUTER JOIN preserves all rows from the left table and fills unmatched right columns with NULL.'
  },
  {
    id: 'dbms-4',
    categoryId: 'dbms-sql',
    topic: 'SQL Commands',
    difficulty: 'Beginner',
    prompt: 'Which SQL command removes all rows from a table quickly without logging individual row deletions in most DBMS engines?',
    options: ['DELETE', 'TRUNCATE', 'DROP', 'ALTER'],
    correctIndex: 1,
    explanation: 'TRUNCATE empties the table while keeping its schema intact; DROP removes the table definition entirely.'
  },
  {
    id: 'dbms-5',
    categoryId: 'dbms-sql',
    topic: 'Normalization',
    difficulty: 'Intermediate',
    prompt: 'Second Normal Form (2NF) removes which type of functional dependency?',
    options: ['Transitive dependency', 'Partial dependency on part of a composite primary key', 'Multi-valued dependency', 'Cyclic foreign key dependency'],
    correctIndex: 1,
    explanation: '2NF requires 1NF and ensures every non-key attribute depends on the entire composite primary key.'
  },
  {
    id: 'dbms-6',
    categoryId: 'dbms-sql',
    topic: 'Transactions & ACID',
    difficulty: 'Intermediate',
    prompt: 'Which ACID property guarantees that a transaction executes completely or leaves no partial changes?',
    options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
    correctIndex: 0,
    explanation: 'Atomicity enforces all-or-nothing execution for every database transaction.'
  },
  {
    id: 'dbms-7',
    categoryId: 'dbms-sql',
    topic: 'SQL Execution Order',
    difficulty: 'Intermediate',
    prompt: 'Which SQL clause is evaluated first logically inside a SELECT query?',
    options: ['SELECT', 'FROM', 'ORDER BY', 'LIMIT'],
    correctIndex: 1,
    explanation: 'Logical evaluation starts with FROM/JOIN, followed by WHERE, GROUP BY, HAVING, SELECT, ORDER BY, and LIMIT.'
  },
  {
    id: 'dbms-8',
    categoryId: 'dbms-sql',
    topic: 'Indexing',
    difficulty: 'Intermediate',
    prompt: 'Which data structure is most commonly used for general-purpose relational database range indexes?',
    options: ['Hash Table', 'B+ Tree', 'Circular Queue', 'Adjacency Matrix'],
    correctIndex: 1,
    explanation: 'B+ Trees keep keys sorted in balanced leaf pages linked sequentially, making both equality and range scans efficient.'
  },
  {
    id: 'dbms-9',
    categoryId: 'dbms-sql',
    topic: 'Isolation Levels',
    difficulty: 'Advanced',
    prompt: 'What is a "dirty read" anomaly in concurrent database transactions?',
    options: ['Reading a row deleted 24 hours ago', 'Reading uncommitted changes made by another active transaction that may roll back', 'Reading the same row twice and seeing different committed values', 'Experiencing a deadlock timeout'],
    correctIndex: 1,
    explanation: 'A dirty read occurs under READ UNCOMMITTED when one transaction observes another’s uncommitted writes.'
  },
  {
    id: 'dbms-10',
    categoryId: 'dbms-sql',
    topic: 'Normalization',
    difficulty: 'Advanced',
    prompt: 'When is a relation in Boyce-Codd Normal Form (BCNF)?',
    options: ['It has no foreign keys', 'For every non-trivial functional dependency X → Y, X is a superkey', 'Every attribute is numeric', 'It contains at least two candidate keys'],
    correctIndex: 1,
    explanation: 'BCNF strengthens 3NF by requiring every determinant of a non-trivial functional dependency to be a superkey.'
  },
  {
    id: 'dbms-11',
    categoryId: 'dbms-sql',
    topic: 'SQL Window Functions',
    difficulty: 'Advanced',
    prompt: 'How does DENSE_RANK() differ from RANK() when two rows tie for 1st place?',
    options: ['DENSE_RANK assigns 1, 1, 2 whereas RANK assigns 1, 1, 3', 'DENSE_RANK skips ties completely', 'RANK only works with GROUP BY', 'They produce identical results'],
    correctIndex: 0,
    explanation: 'DENSE_RANK never leaves gaps in ranking numbers after ties, unlike RANK.'
  },
  {
    id: 'dbms-12',
    categoryId: 'dbms-sql',
    topic: 'Recovery & Logging',
    difficulty: 'Advanced',
    prompt: 'What is the purpose of Write-Ahead Logging (WAL) in a relational DBMS?',
    options: ['Compressing SELECT responses for clients', 'Writing transaction log records to durable storage before modified data pages are flushed', 'Encrypting user passwords in memory', 'Skipping foreign key checks during bulk load'],
    correctIndex: 1,
    explanation: 'WAL guarantees atomicity and durability after crashes by ensuring redo/undo logs reach disk before dirty pages.'
  }
];
