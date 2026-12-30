import type { CategoryId, Difficulty } from '../../shared/types.ts';

export interface ServerMcqQuestion {
  id: string;
  categoryId: CategoryId;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const PROGRAMMING_QUESTIONS: ServerMcqQuestion[] = [
  // C Programming (12 questions)
  {
    id: 'c-1',
    categoryId: 'c-programming',
    topic: 'Pointers & Memory',
    difficulty: 'Beginner',
    prompt: 'What is the output of sizeof(char) in standard C?',
    options: ['1 byte', '2 bytes', '4 bytes', 'Depends on CPU architecture'],
    correctIndex: 0,
    explanation: 'The C standard guarantees that sizeof(char) is always exactly 1 byte.'
  },
  {
    id: 'c-2',
    categoryId: 'c-programming',
    topic: 'Syntax & Operators',
    difficulty: 'Beginner',
    prompt: 'Which operator is used to access the memory address of a variable in C?',
    options: ['*', '&', '->', '%'],
    correctIndex: 1,
    explanation: 'The address-of operator (&) returns the memory address of its operand.'
  },
  {
    id: 'c-3',
    categoryId: 'c-programming',
    topic: 'Control Flow',
    difficulty: 'Beginner',
    prompt: 'What happens if a break statement is omitted inside a switch case in C?',
    options: ['Compilation error', 'Program terminates immediately', 'Execution falls through to the next case', 'The default case always runs'],
    correctIndex: 2,
    explanation: 'Without break, C executes subsequent case blocks sequentially (fall-through).'
  },
  {
    id: 'c-4',
    categoryId: 'c-programming',
    topic: 'Arrays & Strings',
    difficulty: 'Beginner',
    prompt: 'Which character terminates every valid C-style string in memory?',
    options: ['\\n', '\\0', 'EOF', '\\t'],
    correctIndex: 1,
    explanation: 'C strings are null-terminated arrays of char ending with the null character \\0.'
  },
  {
    id: 'c-5',
    categoryId: 'c-programming',
    topic: 'Pointers & Memory',
    difficulty: 'Intermediate',
    prompt: 'What does this code print?',
    codeSnippet: 'int arr[] = {10, 20, 30, 40};\nint *p = arr + 1;\nprintf("%d", *(p + 2));',
    options: ['20', '30', '40', 'Undefined behavior'],
    correctIndex: 2,
    explanation: 'p points to arr[1] (20). p + 2 points to arr[3], whose value is 40.'
  },
  {
    id: 'c-6',
    categoryId: 'c-programming',
    topic: 'Storage Classes',
    difficulty: 'Intermediate',
    prompt: 'What is the lifetime of a static local variable declared inside a function in C?',
    options: ['Until the function returns', 'For the entire duration of the program', 'Until the enclosing block ends', 'Until free() is called'],
    correctIndex: 1,
    explanation: 'A static local variable retains its value between calls and lives for the entire program execution.'
  },
  {
    id: 'c-7',
    categoryId: 'c-programming',
    topic: 'Dynamic Memory',
    difficulty: 'Intermediate',
    prompt: 'How does calloc(n, size) differ from malloc(n * size)?',
    options: ['calloc allocates on the stack', 'calloc initializes all allocated bytes to zero', 'calloc cannot be freed with free()', 'calloc only works for integer arrays'],
    correctIndex: 1,
    explanation: 'calloc zero-initializes the allocated memory block, whereas malloc leaves contents indeterminate.'
  },
  {
    id: 'c-8',
    categoryId: 'c-programming',
    topic: 'Preprocessor',
    difficulty: 'Intermediate',
    prompt: 'What is the safest way to write a squaring macro in C?',
    options: ['#define SQ(x) x*x', '#define SQ(x) (x*x)', '#define SQ(x) ((x)*(x))', '#define SQ(x) x^2'],
    correctIndex: 2,
    explanation: 'Wrapping both each parameter occurrence and the full expression in parentheses prevents operator precedence bugs.'
  },
  {
    id: 'c-9',
    categoryId: 'c-programming',
    topic: 'Structures & Unions',
    difficulty: 'Advanced',
    prompt: 'How is memory allocated for members of a union in C?',
    options: ['Each member gets its own contiguous block', 'All members share the same memory location sized to the largest member', 'Members are stored on the heap automatically', 'Only the first member is allocated'],
    correctIndex: 1,
    explanation: 'A union overlays all members at the same starting address; its size is at least that of its largest member (with alignment).'
  },
  {
    id: 'c-10',
    categoryId: 'c-programming',
    topic: 'Pointers & Memory',
    difficulty: 'Advanced',
    prompt: 'What does the declaration int (*fp)(int, int); represent?',
    options: ['A function returning a pointer to int', 'An array of two int pointers', 'A pointer to a function taking two ints and returning int', 'A pointer to an int pointer'],
    correctIndex: 2,
    explanation: 'Parentheses bind *fp first, making fp a pointer to a function with signature int(int, int).'
  },
  {
    id: 'c-11',
    categoryId: 'c-programming',
    topic: 'Bitwise Operations',
    difficulty: 'Advanced',
    prompt: 'Which expression checks whether a positive integer n is a power of two?',
    options: ['(n & 1) == 0', '(n & (n - 1)) == 0', '(n | (n - 1)) == n', '(n ^ (n - 1)) == 0'],
    correctIndex: 1,
    explanation: 'A power of two has exactly one set bit, so n & (n - 1) clears that bit and yields 0.'
  },
  {
    id: 'c-12',
    categoryId: 'c-programming',
    topic: 'Memory Safety',
    difficulty: 'Advanced',
    prompt: 'What is a dangling pointer in C?',
    options: ['A pointer initialized to NULL', 'A pointer that points to memory that has already been freed or gone out of scope', 'A void pointer cast to int*', 'A pointer referencing a constant literal'],
    correctIndex: 1,
    explanation: 'Accessing a pointer after its target memory is released or leaves scope results in undefined behavior.'
  },

  // C++ (12 questions)
  {
    id: 'cpp-1',
    categoryId: 'cpp',
    topic: 'OOP Basics',
    difficulty: 'Beginner',
    prompt: 'What is the default access specifier for members of a class in C++?',
    options: ['public', 'private', 'protected', 'internal'],
    correctIndex: 1,
    explanation: 'Members of a C++ class are private by default, whereas struct members are public by default.'
  },
  {
    id: 'cpp-2',
    categoryId: 'cpp',
    topic: 'References',
    difficulty: 'Beginner',
    prompt: 'Which statement about references in C++ is true?',
    options: ['A reference can be null', 'A reference must be initialized when declared and cannot be reseated', 'A reference occupies a new heap address', 'References replace all uses of std::vector'],
    correctIndex: 1,
    explanation: 'C++ references are aliases bound to an existing object at initialization and cannot be rebound.'
  },
  {
    id: 'cpp-3',
    categoryId: 'cpp',
    topic: 'STL Containers',
    difficulty: 'Beginner',
    prompt: 'Which STL container stores unique keys in sorted order by default?',
    options: ['std::vector', 'std::set', 'std::unordered_map', 'std::queue'],
    correctIndex: 1,
    explanation: 'std::set stores unique elements sorted using a balanced binary search tree (typically red-black tree).'
  },
  {
    id: 'cpp-4',
    categoryId: 'cpp',
    topic: 'Functions',
    difficulty: 'Beginner',
    prompt: 'Which feature allows multiple functions with the same name but different parameter lists?',
    options: ['Function overriding', 'Function overloading', 'Virtual dispatch', 'Namespace aliasing'],
    correctIndex: 1,
    explanation: 'Function overloading resolves calls at compile time based on parameter count and types.'
  },
  {
    id: 'cpp-5',
    categoryId: 'cpp',
    topic: 'Polymorphism',
    difficulty: 'Intermediate',
    prompt: 'Why should a polymorphic base class declare its destructor as virtual?',
    options: ['To prevent inheritance', 'To ensure the derived destructor executes when deleting via a base pointer', 'To allocate objects on the stack faster', 'To enable template specialization'],
    correctIndex: 1,
    explanation: 'Deleting a derived object through a base pointer without a virtual destructor causes undefined behavior and resource leaks.'
  },
  {
    id: 'cpp-6',
    categoryId: 'cpp',
    topic: 'STL Containers',
    difficulty: 'Intermediate',
    prompt: 'What is the average time complexity of lookup by key in std::unordered_map?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    explanation: 'std::unordered_map is backed by a hash table, giving O(1) average-case lookup and O(n) worst-case.'
  },
  {
    id: 'cpp-7',
    categoryId: 'cpp',
    topic: 'Smart Pointers',
    difficulty: 'Intermediate',
    prompt: 'Which smart pointer enforces exclusive ownership of a dynamically allocated object?',
    options: ['std::shared_ptr', 'std::weak_ptr', 'std::unique_ptr', 'std::auto_ref'],
    correctIndex: 2,
    explanation: 'std::unique_ptr cannot be copied, only moved, guaranteeing a single owning pointer.'
  },
  {
    id: 'cpp-8',
    categoryId: 'cpp',
    topic: 'RAII & Exceptions',
    difficulty: 'Intermediate',
    prompt: 'What principle ties resource acquisition to object construction and release to destruction?',
    options: ['DRY', 'RAII', 'SFINAE', 'CRTP'],
    correctIndex: 1,
    explanation: 'Resource Acquisition Is Initialization (RAII) guarantees deterministic cleanup even when exceptions occur.'
  },
  {
    id: 'cpp-9',
    categoryId: 'cpp',
    topic: 'Move Semantics',
    difficulty: 'Advanced',
    prompt: 'What does std::move(obj) actually do at runtime?',
    options: ['Copies obj to a temporary buffer', 'Casts obj to an rvalue reference without moving bytes itself', 'Deletes obj from the heap immediately', 'Swaps obj with nullptr'],
    correctIndex: 1,
    explanation: 'std::move is purely a static_cast to an rvalue reference, enabling move constructors/assignments to steal resources.'
  },
  {
    id: 'cpp-10',
    categoryId: 'cpp',
    topic: 'Smart Pointers',
    difficulty: 'Advanced',
    prompt: 'Why is std::weak_ptr used alongside std::shared_ptr?',
    options: ['To speed up mutex locking', 'To break cyclic reference counts that prevent deallocation', 'To store polymorphic raw arrays', 'To enforce compile-time immutability'],
    correctIndex: 1,
    explanation: 'std::weak_ptr observes an object managed by std::shared_ptr without incrementing the strong reference count.'
  },
  {
    id: 'cpp-11',
    categoryId: 'cpp',
    topic: 'Templates',
    difficulty: 'Advanced',
    prompt: 'What does the keyword consteval guarantee in C++20?',
    options: ['The function is thread-safe', 'Every call must produce a compile-time constant expression', 'The variable cannot be moved', 'The template only accepts pointers'],
    correctIndex: 1,
    explanation: 'consteval declares an immediate function whose calls must be evaluated at compile time.'
  },
  {
    id: 'cpp-12',
    categoryId: 'cpp',
    topic: 'STL Internals',
    difficulty: 'Advanced',
    prompt: 'When pushing elements past std::vector capacity, what happens to existing iterators?',
    options: ['They remain valid forever', 'Only end() is invalidated', 'All iterators, pointers, and references are invalidated due to reallocation', 'They automatically shift to the new buffer'],
    correctIndex: 2,
    explanation: 'Reallocation moves elements to a new contiguous memory block, invalidating all prior iterators and references.'
  },

  // Java (12 questions)
  {
    id: 'java-1',
    categoryId: 'java',
    topic: 'JVM & Platform',
    difficulty: 'Beginner',
    prompt: 'What makes Java bytecode platform-independent?',
    options: ['Direct compilation to x86 machine code', 'Execution by the Java Virtual Machine (JVM) on each target platform', 'Interpretation only inside web browsers', 'Static linking with the OS kernel'],
    correctIndex: 1,
    explanation: 'javac compiles source code to bytecode (.class), which platform-specific JVMs execute.'
  },
  {
    id: 'java-2',
    categoryId: 'java',
    topic: 'Strings & Equality',
    difficulty: 'Beginner',
    prompt: 'Which method compares the textual content of two String objects in Java?',
    options: ['==', '.equals()', '.compare()', '.match()'],
    correctIndex: 1,
    explanation: '== compares object references, while .equals() compares character sequence equality.'
  },
  {
    id: 'java-3',
    categoryId: 'java',
    topic: 'OOP Basics',
    difficulty: 'Beginner',
    prompt: 'Which keyword prevents a class from being subclassed in Java?',
    options: ['static', 'final', 'abstract', 'private'],
    correctIndex: 1,
    explanation: 'Marking a class final prevents any other class from extending it.'
  },
  {
    id: 'java-4',
    categoryId: 'java',
    topic: 'Collections',
    difficulty: 'Beginner',
    prompt: 'Which Java collection guarantees no duplicate elements?',
    options: ['ArrayList', 'LinkedList', 'HashSet', 'PriorityQueue'],
    correctIndex: 2,
    explanation: 'Implementations of Set such as HashSet disallow duplicate elements based on equals() and hashCode().'
  },
  {
    id: 'java-5',
    categoryId: 'java',
    topic: 'Exception Handling',
    difficulty: 'Intermediate',
    prompt: 'What distinguishes a checked exception from an unchecked exception in Java?',
    options: ['Checked exceptions extend RuntimeException', 'Checked exceptions must be handled or declared in throws at compile time', 'Unchecked exceptions cannot be caught', 'Checked exceptions terminate the JVM immediately'],
    correctIndex: 1,
    explanation: 'Checked exceptions (direct subclasses of Exception excluding RuntimeException) are enforced by the compiler.'
  },
  {
    id: 'java-6',
    categoryId: 'java',
    topic: 'HashMap Contract',
    difficulty: 'Intermediate',
    prompt: 'If two Java objects are equal according to equals(), what must be true about hashCode()?',
    options: ['They must return different values', 'They must return the same integer value', 'hashCode() must always return 0', 'They must be prime numbers'],
    correctIndex: 1,
    explanation: 'The Object contract requires equal objects to share identical hash codes so hash-based collections locate them correctly.'
  },
  {
    id: 'java-7',
    categoryId: 'java',
    topic: 'Interfaces & Abstract Classes',
    difficulty: 'Intermediate',
    prompt: 'Since Java 8, can an interface contain concrete method implementations?',
    options: ['No, interfaces only have constants', 'Yes, using default and static methods', 'Only when extended by an abstract class', 'Only for private constructors'],
    correctIndex: 1,
    explanation: 'Java 8 introduced default and static methods in interfaces (and Java 9 added private helper methods).'
  },
  {
    id: 'java-8',
    categoryId: 'java',
    topic: 'Memory & GC',
    difficulty: 'Intermediate',
    prompt: 'Where are Java object instances allocated at runtime?',
    options: ['The JVM call stack', 'The heap memory managed by garbage collection', 'The CPU register file', 'The method constant pool only'],
    correctIndex: 1,
    explanation: 'Objects created with new live on the heap, while local references and primitives sit on thread stacks.'
  },
  {
    id: 'java-9',
    categoryId: 'java',
    topic: 'Concurrency',
    difficulty: 'Advanced',
    prompt: 'What visibility guarantee does the volatile keyword provide in Java?',
    options: ['Full atomicity for compound operations like count++', 'Reads and writes go directly to main memory, ensuring visibility across threads', 'Automatic deadlock prevention', 'Exclusive locking like synchronized'],
    correctIndex: 1,
    explanation: 'volatile establishes happens-before visibility across threads, though compound read-modify-write operations still need locks or atomics.'
  },
  {
    id: 'java-10',
    categoryId: 'java',
    topic: 'Streams API',
    difficulty: 'Advanced',
    prompt: 'What happens to a Java Stream after a terminal operation like collect() executes?',
    options: ['It resets to the start automatically', 'It is consumed and throws IllegalStateException if reused', 'It converts to an immutable List permanently', 'It runs in parallel by default'],
    correctIndex: 1,
    explanation: 'Java Streams are single-use pipelines; calling another operation after a terminal op throws IllegalStateException.'
  },
  {
    id: 'java-11',
    categoryId: 'java',
    topic: 'Generics',
    difficulty: 'Advanced',
    prompt: 'How are Java generics implemented during compilation?',
    options: ['Template monomorphization like C++', 'Type erasure, replacing type parameters with bounds or Object', 'Runtime bytecode generation per type', 'Hardware virtualization'],
    correctIndex: 1,
    explanation: 'Java erases generic type arguments at compile time and inserts necessary casts for backwards compatibility.'
  },
  {
    id: 'java-12',
    categoryId: 'java',
    topic: 'Concurrency',
    difficulty: 'Advanced',
    prompt: 'Which class provides lock-free atomic updates to an integer counter across threads?',
    options: ['Integer', 'AtomicInteger', 'ThreadLocal', 'StringBuilder'],
    correctIndex: 1,
    explanation: 'AtomicInteger uses hardware compare-and-swap (CAS) instructions for thread-safe atomic operations.'
  },

  // Python (12 questions)
  {
    id: 'py-1',
    categoryId: 'python',
    topic: 'Core Types',
    difficulty: 'Beginner',
    prompt: 'Which built-in Python data structure is immutable?',
    options: ['list', 'dict', 'tuple', 'set'],
    correctIndex: 2,
    explanation: 'Tuples cannot be modified after creation, unlike lists, dictionaries, and sets.'
  },
  {
    id: 'py-2',
    categoryId: 'python',
    topic: 'Operators',
    difficulty: 'Beginner',
    prompt: 'What is the result of 7 // 2 in Python 3?',
    options: ['3.5', '3', '4', '1'],
    correctIndex: 1,
    explanation: '// performs floor division, returning 3 for 7 // 2.'
  },
  {
    id: 'py-3',
    categoryId: 'python',
    topic: 'Slicing',
    difficulty: 'Beginner',
    prompt: 'What does "SkillNova"[::-1] evaluate to?',
    options: ['SkillNov', 'avoNllikS', 'Error', 'SkillNova'],
    correctIndex: 1,
    explanation: 'A slice step of -1 reverses the string from end to beginning.'
  },
  {
    id: 'py-4',
    categoryId: 'python',
    topic: 'Dictionaries',
    difficulty: 'Beginner',
    prompt: 'Which dictionary method returns a default value instead of raising KeyError when a key is missing?',
    options: ['.pop()', '.find()', '.get()', '.fetch()'],
    correctIndex: 2,
    explanation: 'dict.get(key, default) safely returns the default value (or None) if the key is absent.'
  },
  {
    id: 'py-5',
    categoryId: 'python',
    topic: 'Functions & Scopes',
    difficulty: 'Intermediate',
    prompt: 'Why is def append_item(x, items=[]): considered a classic Python pitfall?',
    options: ['SyntaxError in Python 3', 'The default list is created once and shared across calls', 'Lists cannot be passed to functions', 'It forces recursion'],
    correctIndex: 1,
    explanation: 'Mutable default arguments persist across invocations; use items=None and initialize inside the function.'
  },
  {
    id: 'py-6',
    categoryId: 'python',
    topic: 'Comprehensions & Generators',
    difficulty: 'Intermediate',
    prompt: 'How does a generator expression (x*x for x in range(10**6)) differ from a list comprehension?',
    options: ['Generators produce values lazily on demand using minimal memory', 'Generators are always slower to iterate once', 'Generators only work with integers', 'List comprehensions cannot use if filters'],
    correctIndex: 0,
    explanation: 'Generators yield one item at a time instead of materializing the entire sequence in memory.'
  },
  {
    id: 'py-7',
    categoryId: 'python',
    topic: 'Equality vs Identity',
    difficulty: 'Intermediate',
    prompt: 'What is the difference between == and is in Python?',
    options: ['They are identical', '== compares values; is checks whether two references point to the exact same object', 'is compares string length', '== only works for numbers'],
    correctIndex: 1,
    explanation: 'Use == for value equality and is for identity checks (most commonly is None).'
  },
  {
    id: 'py-8',
    categoryId: 'python',
    topic: 'Context Managers',
    difficulty: 'Intermediate',
    prompt: 'Which dunder methods must a class define to work with the with statement?',
    options: ['__init__ and __del__', '__enter__ and __exit__', '__open__ and __close__', '__start__ and __stop__'],
    correctIndex: 1,
    explanation: 'The context manager protocol requires __enter__ and __exit__ for setup and guaranteed teardown.'
  },
  {
    id: 'py-9',
    categoryId: 'python',
    topic: 'Concurrency',
    difficulty: 'Advanced',
    prompt: 'In standard CPython, what does the Global Interpreter Lock (GIL) limit?',
    options: ['Network socket throughput only', 'Multiple threads executing Python bytecode simultaneously on multiple CPU cores', 'Multiprocessing worker creation', 'Memory allocation above 2GB'],
    correctIndex: 1,
    explanation: 'The GIL allows only one native thread to execute Python bytecode at a time per process; use multiprocessing for CPU-bound parallelism.'
  },
  {
    id: 'py-10',
    categoryId: 'python',
    topic: 'Closures & Decorators',
    difficulty: 'Advanced',
    prompt: 'What does @functools.wraps(func) preserve when writing a Python decorator?',
    options: ['Global variables inside func', 'The wrapped function’s metadata such as __name__ and __doc__', 'Return value caching', 'Thread safety locks'],
    correctIndex: 1,
    explanation: 'functools.wraps copies __name__, __doc__, and annotations from the original function to the wrapper.'
  },
  {
    id: 'py-11',
    categoryId: 'python',
    topic: 'Memory & Data Model',
    difficulty: 'Advanced',
    prompt: 'What is the main benefit of defining __slots__ on a Python class with millions of instances?',
    options: ['Enables multiple inheritance', 'Reduces per-instance memory by omitting the dynamic __dict__', 'Converts all attributes to read-only constants', 'Compiles the class to C automatically'],
    correctIndex: 1,
    explanation: '__slots__ replaces each instance’s attribute dictionary with fixed descriptor slots, cutting memory footprint.'
  },
  {
    id: 'py-12',
    categoryId: 'python',
    topic: 'Async IO',
    difficulty: 'Advanced',
    prompt: 'What happens if you call a blocking time.sleep(5) inside an async def coroutine?',
    options: ['It yields control cleanly to other coroutines', 'It freezes the entire event loop thread for 5 seconds', 'Python auto-converts it to asyncio.sleep(5)', 'It raises RuntimeError immediately'],
    correctIndex: 1,
    explanation: 'Blocking synchronous calls halt the single-threaded event loop; use await asyncio.sleep(5) instead.'
  }
];
