import type { CategoryId, CodingLanguage, SubtopicInfo } from '../shared/types.ts';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/\+\+/g, 'pp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface RawSubtopicSeed {
  name: string;
  introduction: string;
  notes: string[];
  example?: string;
  coding?: boolean;
}

function makeSubtopics(
  categoryId: CategoryId,
  defaultLang: CodingLanguage | undefined,
  items: RawSubtopicSeed[]
): SubtopicInfo[] {
  return items.map((item) => ({
    id: `${categoryId}__${slugify(item.name)}`,
    categoryId,
    name: item.name,
    introduction: item.introduction,
    learningNotes: item.notes,
    ...(item.example ? { exampleSnippet: item.example } : {}),
    supportsCoding: Boolean(item.coding),
    ...(defaultLang ? { defaultCodingLanguage: defaultLang } : {}),
  }));
}

export const ALL_SUBTOPICS: SubtopicInfo[] = [
  // 1. JAVA (16 subtopics)
  ...makeSubtopics('java', 'java', [
    {
      name: 'Introduction to Java',
      introduction: 'Learn Java’s history, compilation pipeline, JDK/JRE/JVM architecture, and how a basic Java program runs.',
      notes: [
        'javac compiles .java source files into platform-independent .class bytecode.',
        'The JVM executes bytecode using an interpreter and Just-In-Time (JIT) compiler.',
        'Every runnable Java application starts at public static void main(String[] args).',
      ],
      example: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, SkillNova!");\n    }\n}',
      coding: true,
    },
    {
      name: 'Features of Java',
      introduction: 'Understand the core design pillars that make Java widely used for enterprise and Android systems.',
      notes: [
        'Platform independence ("Write Once, Run Anywhere") relies on JVM bytecode.',
        'Automatic garbage collection manages heap memory and reduces pointer bugs.',
        'Strong static typing, exception handling, and multithreading are built in.',
      ],
      coding: false,
    },
    {
      name: 'Data Types and Variables',
      introduction: 'Master primitive vs. reference types, variable scopes, casting, and default initialization rules.',
      notes: [
        'Java has 8 primitives: byte, short, int, long, float, double, char, boolean.',
        'Instance and static fields get default values; local variables must be initialized before use.',
        'Widening casts happen implicitly; narrowing casts require explicit type conversion.',
      ],
      example: 'int count = 10;\ndouble ratio = count / 3.0;\nString label = "Score";',
      coding: true,
    },
    {
      name: 'Operators',
      introduction: 'Practice arithmetic, relational, logical, bitwise, assignment, and ternary operators along with precedence.',
      notes: [
        'Logical && and || short-circuit; single & and | evaluate both operands.',
        'Use .equals() for String content comparison instead of == (reference comparison).',
        'Pre-increment (++x) updates before returning; post-increment (x++) returns first.',
      ],
      coding: true,
    },
    {
      name: 'Control Statements',
      introduction: 'Control execution flow with if-else, switch expressions, for, enhanced for-each, while, and do-while loops.',
      notes: [
        'Always include break inside traditional switch cases to avoid unintended fall-through.',
        'continue skips the current iteration; break exits the innermost loop.',
        'Enhanced for-each loops simplify array and Collection traversal without index variables.',
      ],
      coding: true,
    },
    {
      name: 'Classes and Objects',
      introduction: 'Model real-world entities using Java blueprints, instance fields, methods, and the this reference.',
      notes: [
        'Classes define structure and behavior; objects are heap-allocated instances created with new.',
        'The this keyword refers to the current object instance and disambiguates shadowed fields.',
        'static members belong to the class itself rather than individual objects.',
      ],
      example: 'class Student {\n    String name;\n    int marks;\n    Student(String name, int marks) { this.name = name; this.marks = marks; }\n}',
      coding: true,
    },
    {
      name: 'Constructors',
      introduction: 'Explore default, parameterized, and copy constructors plus constructor chaining via this() and super().',
      notes: [
        'Constructors share the exact class name and have no return type (not even void).',
        'Java supplies a no-arg default constructor only when no explicit constructor is declared.',
        'this() or super() must be the very first statement inside a constructor body.',
      ],
      coding: true,
    },
    {
      name: 'Inheritance',
      introduction: 'Reuse and extend behavior across class hierarchies using extends, super, and IS-A relationships.',
      notes: [
        'Java supports single, multilevel, and hierarchical class inheritance (not multiple class inheritance).',
        'Constructors are not inherited, but subclass constructors invoke superclass constructors via super().',
        'final classes cannot be extended and final methods cannot be overridden.',
      ],
      coding: true,
    },
    {
      name: 'Polymorphism',
      introduction: 'Compare compile-time polymorphism (overloading) with runtime polymorphism (dynamic method dispatch).',
      notes: [
        'Overloading varies parameter list within the same class; return type alone cannot overload.',
        'Overriding requires identical signature and compatible return type in a subclass.',
        'Runtime dispatch selects the overridden method based on the actual object type on the heap.',
      ],
      coding: true,
    },
    {
      name: 'Abstraction',
      introduction: 'Hide implementation details using abstract classes and abstract methods to define clean contracts.',
      notes: [
        'Abstract classes cannot be instantiated directly with new.',
        'They may contain both abstract methods (no body) and concrete helper methods or constructors.',
        'Concrete subclasses must implement every inherited abstract method.',
      ],
      coding: true,
    },
    {
      name: 'Encapsulation',
      introduction: 'Protect internal object state with private fields, validated getters/setters, and clear invariants.',
      notes: [
        'Mark data fields private so external callers cannot bypass validation logic.',
        'Expose controlled access through public getters and setters with boundary checks.',
        'Immutable classes use private final fields and omit setters entirely.',
      ],
      coding: true,
    },
    {
      name: 'Interfaces',
      introduction: 'Design loosely coupled APIs using multiple interface inheritance, default methods, and functional interfaces.',
      notes: [
        'A class can implement multiple interfaces separated by commas.',
        'Interface fields are implicitly public static final constants.',
        'Functional interfaces declare exactly one abstract method and enable lambda expressions.',
      ],
      coding: true,
    },
    {
      name: 'Exception Handling',
      introduction: 'Build resilient programs with try-catch-finally, throw, throws, custom exceptions, and try-with-resources.',
      notes: [
        'Checked exceptions must be caught or declared with throws; RuntimeExceptions are unchecked.',
        'Order catch blocks from most specific subclass to most general superclass.',
        'try-with-resources automatically closes AutoCloseable objects even when exceptions occur.',
      ],
      coding: true,
    },
    {
      name: 'Collections Framework',
      introduction: 'Choose the right List, Set, Queue, and Map implementations along with Comparable, Comparator, and Iterators.',
      notes: [
        'ArrayList gives O(1) indexed access; LinkedList offers O(1) end insertions.',
        'HashSet/HashMap require consistent equals() and hashCode() overrides.',
        'TreeSet/TreeMap keep elements sorted in O(log n) time using a Red-Black Tree.',
      ],
      coding: true,
    },
    {
      name: 'Multithreading',
      introduction: 'Understand Thread lifecycle, Runnable, synchronized blocks, volatile visibility, and ExecutorService.',
      notes: [
        'Call start() to launch a new OS thread; calling run() executes synchronously on the current thread.',
        'volatile guarantees cross-thread memory visibility but not atomicity for compound increments.',
        'Prevent deadlocks by acquiring multiple locks in a consistent global order.',
      ],
      coding: true,
    },
    {
      name: 'File Handling',
      introduction: 'Read and write text and binary data safely using java.io streams, BufferedReader, and java.nio.file.',
      notes: [
        'Wrap FileReader/FileWriter in BufferedReader/BufferedWriter for efficient line-buffered IO.',
        'Always close streams inside try-with-resources to avoid leaking OS file descriptors.',
        'Files.readString and Files.writeString simplify small UTF-8 file operations in modern Java.',
      ],
      coding: true,
    },
  ]),

  // 2. PYTHON (17 subtopics)
  ...makeSubtopics('python', 'python', [
    {
      name: 'Introduction to Python',
      introduction: 'Explore Python’s interpreter model, indentation-based syntax, dynamic typing, and standard interactive workflow.',
      notes: [
        'Python uses indentation (typically 4 spaces) rather than braces to delimit code blocks.',
        'Source code compiles internally to bytecode (.pyc) run by the Python Virtual Machine.',
        'print() outputs values separated by sep=" " and terminated by end="\\n" by default.',
      ],
      example: 'name = "SkillNova"\nprint(f"Welcome to {name}!")',
      coding: true,
    },
    {
      name: 'Python Features',
      introduction: 'Identify Python’s strengths including readability, dynamic typing, batteries-included stdlib, and portability.',
      notes: [
        'High-level abstractions and automatic reference counting + cyclic GC simplify development.',
        'Supports procedural, object-oriented, and functional programming paradigms.',
        'Rich ecosystem covers data science, web APIs, automation, and machine learning.',
      ],
      coding: false,
    },
    {
      name: 'Variables and Data Types',
      introduction: 'Work with int, float, str, bool, None, type conversion, and dynamic object binding.',
      notes: [
        'Variables are references bound to typed objects; types belong to values, not names.',
        'bool is a subclass of int (True == 1, False == 0).',
        'Use type(x) or isinstance(x, int) to inspect runtime types safely.',
      ],
      coding: true,
    },
    {
      name: 'Operators',
      introduction: 'Compare arithmetic (/, //, %, **), logical (and/or/not), membership (in), and identity (is) operators.',
      notes: [
        '/ always produces a float; // performs floor division toward negative infinity.',
        '== checks value equality; is checks whether two references point to the same object.',
        'Logical and/or return one of their actual operands using short-circuit evaluation.',
      ],
      coding: true,
    },
    {
      name: 'Conditional Statements',
      introduction: 'Write clear branching logic using if, elif, else, truthiness rules, and inline conditional expressions.',
      notes: [
        'Empty containers ([], "", {}, set()), 0, and None evaluate to False in boolean context.',
        'Python evaluates elif chains top-to-bottom and runs only the first matching branch.',
        'Conditional expression syntax: value_if_true if cond else value_if_false.',
      ],
      coding: true,
    },
    {
      name: 'Loops',
      introduction: 'Iterate efficiently with for, range(), enumerate(), zip(), while, break, continue, and loop-else clauses.',
      notes: [
        'range(start, stop, step) excludes stop and generates integers lazily.',
        'enumerate(seq) yields (index, value) pairs cleanly without manual counters.',
        'A loop’s else block runs only if the loop finishes without hitting break.',
      ],
      coding: true,
    },
    {
      name: 'Strings',
      introduction: 'Slice, format, search, and transform immutable Unicode strings with built-in string methods.',
      notes: [
        'Strings are immutable; methods like .strip(), .lower(), and .replace() return new strings.',
        's[::-1] reverses a string using negative slicing step.',
        'f-strings (f"{val:.2f}") are readable and fast for formatted interpolation.',
      ],
      coding: true,
    },
    {
      name: 'Lists',
      introduction: 'Manipulate ordered, mutable sequences using indexing, slicing, methods, sorting, and list comprehensions.',
      notes: [
        'append(x) adds one element; extend(iter) appends every item from an iterable.',
        'sort() mutates the list in place and returns None; sorted() returns a new list.',
        'Use .copy() or list[:] to avoid accidental aliasing between two variables.',
      ],
      coding: true,
    },
    {
      name: 'Tuples',
      introduction: 'Use immutable ordered collections for fixed records, multiple return values, and unpacking.',
      notes: [
        'Single-element tuples require a trailing comma: (42,).',
        'Tuples containing only hashable elements can serve as dictionary keys.',
        'Star unpacking (a, *mid, b = seq) cleanly splits sequences of arbitrary length.',
      ],
      coding: true,
    },
    {
      name: 'Sets',
      introduction: 'Deduplicate collections and perform fast O(1) average-case membership tests and mathematical set operations.',
      notes: [
        'Create an empty set with set(); {} creates an empty dictionary.',
        'Supports union (|), intersection (&), difference (-), and symmetric difference (^).',
        'Set elements must be hashable (immutable types like int, str, tuple).',
      ],
      coding: true,
    },
    {
      name: 'Dictionaries',
      introduction: 'Store and retrieve key-value mappings with O(1) average lookup, safe accessors, and comprehensions.',
      notes: [
        'Python 3.7+ guarantees dictionaries preserve insertion order.',
        'd.get(key, default) prevents KeyError when looking up optional keys.',
        'Iterate pairs cleanly using for key, value in d.items():.',
      ],
      coding: true,
    },
    {
      name: 'Functions',
      introduction: 'Design reusable functions with default arguments, *args/**kwargs, lambda expressions, and LEGB scoping.',
      notes: [
        'Avoid mutable default arguments like def f(items=[]):; use None and initialize inside.',
        '*args collects extra positional args into a tuple; **kwargs collects keyword args into a dict.',
        'Variable lookup follows LEGB: Local, Enclosing, Global, Built-in.',
      ],
      coding: true,
    },
    {
      name: 'Object-Oriented Programming',
      introduction: 'Apply encapsulation, inheritance, polymorphism, and dunder protocols idiomatically in Python.',
      notes: [
        'Single leading underscore (_) signals internal use; double underscore (__) triggers name mangling.',
        'super() invokes parent methods cleanly under cooperative multiple inheritance (MRO).',
        'Duck typing focuses on supported behavior rather than strict class lineage.',
      ],
      coding: true,
    },
    {
      name: 'Classes and Objects',
      introduction: 'Build custom Python classes with __init__, instance vs. class attributes, @property, and @classmethod.',
      notes: [
        '__init__ initializes newly allocated instances; self refers to the current object.',
        'Class attributes are shared across all instances unless shadowed on an instance.',
        'Define __repr__ and __str__ for clear debugging and display formatting.',
      ],
      coding: true,
    },
    {
      name: 'Exception Handling',
      introduction: 'Handle runtime errors cleanly with try, except, else, finally, raise, and custom Exception subclasses.',
      notes: [
        'Catch specific exception classes (e.g., ValueError) instead of bare except:.',
        'The else block runs only when try completes without raising an exception.',
        'finally executes unconditionally for cleanup even if an exception propagates.',
      ],
      coding: true,
    },
    {
      name: 'File Handling',
      introduction: 'Open, read, append, and serialize text/JSON files reliably using context managers (with open).',
      notes: [
        'Always use with open(path, mode, encoding="utf-8") as f: so files close automatically.',
        'Modes: "r" read, "w" overwrite, "a" append, "b" binary.',
        'Iterating line-by-line (for line in f:) avoids loading huge files into RAM.',
      ],
      coding: true,
    },
    {
      name: 'Modules and Packages',
      introduction: 'Organize multi-file Python projects using import mechanics, __init__.py, __name__, and standard libraries.',
      notes: [
        'if __name__ == "__main__": runs code only when executed as the primary script.',
        'Avoid wildcard imports (from mod import *) to prevent namespace collisions.',
        'sys.path lists the directories Python searches when resolving module imports.',
      ],
      coding: false,
    },
  ]),

  // 3. C PROGRAMMING (12 subtopics)
  ...makeSubtopics('c-programming', 'c', [
    {
      name: 'Introduction to C',
      introduction: 'Learn C’s compilation stages (preprocessing, compiling, assembling, linking) and program structure.',
      notes: [
        'Every C program starts execution inside int main(void) and returns 0 on success.',
        '#include directives paste header declarations during preprocessing.',
        'C offers direct memory control and minimal runtime overhead.',
      ],
      example: '#include <stdio.h>\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}',
      coding: true,
    },
    {
      name: 'Data Types',
      introduction: 'Understand integer, floating-point, char, void, signed/unsigned qualifiers, and sizeof guarantees.',
      notes: [
        'sizeof(char) is always exactly 1 byte by the C standard.',
        'Exact sizes of int and long vary across platforms; use <stdint.h> for fixed widths.',
        'Integer division truncates fractional parts toward zero.',
      ],
      coding: true,
    },
    {
      name: 'Variables and Constants',
      introduction: 'Distinguish declaration vs. definition, const, #define macros, scope, and storage classes (auto, static, extern).',
      notes: [
        'A static local variable preserves its value across repeated function calls.',
        'const enforces type-checked read-only access, unlike untyped #define substitutions.',
        'Uninitialized local automatic variables contain indeterminate garbage values.',
      ],
      coding: true,
    },
    {
      name: 'Operators',
      introduction: 'Master arithmetic, relational, logical, bitwise (&, |, ^, ~, <<, >>), pointer, and ternary operators.',
      notes: [
        'Wrap macro expressions like #define SQ(x) ((x) * (x)) to prevent precedence bugs.',
        '(n & (n - 1)) == 0 checks whether positive integer n is a power of two.',
        'Watch operator precedence: == binds tighter than bitwise & and |.',
      ],
      coding: true,
    },
    {
      name: 'Conditional Statements',
      introduction: 'Write structured decision logic with if, else if, else, nested branches, and switch-case statements.',
      notes: [
        'Any non-zero value is treated as true in C conditional expressions.',
        'Omit break in switch only when intentional fall-through is desired.',
        'Always verify assignment (=) vs. equality (==) inside conditions.',
      ],
      coding: true,
    },
    {
      name: 'Loops',
      introduction: 'Iterate deterministically using for, while, do-while, break, continue, and nested loops.',
      notes: [
        'do-while guarantees the loop body executes at least once before testing the condition.',
        'Avoid modifying loop bounds carelessly inside for headers to prevent off-by-one errors.',
        'Nested loops scale multiplicatively—watch for O(n²) performance on large inputs.',
      ],
      coding: true,
    },
    {
      name: 'Arrays',
      introduction: 'Store contiguous fixed-size collections in 1D and 2D arrays and understand array-to-pointer decay.',
      notes: [
        'C performs no automatic bounds checking; out-of-range access is undefined behavior.',
        'When passed to a function, an array decays to a pointer to its first element.',
        '2D arrays are stored contiguously in row-major order in memory.',
      ],
      coding: true,
    },
    {
      name: 'Strings',
      introduction: 'Handle null-terminated character arrays safely with strlen, strcpy/strncpy, strcmp, and fgets.',
      notes: [
        'Always reserve one extra byte for the terminating null character \\0.',
        'Compare strings with strcmp(a, b) == 0 rather than a == b.',
        'Prefer fgets() over gets() to prevent buffer overflow vulnerabilities.',
      ],
      coding: true,
    },
    {
      name: 'Functions',
      introduction: 'Modularize C programs with prototypes, pass-by-value semantics, recursion, and stack frames.',
      notes: [
        'C passes all arguments by value; pass pointers to mutate caller variables.',
        'Every recursive function requires a clear base case to prevent stack overflow.',
        'Declare function prototypes before calling them to enable compiler type checks.',
      ],
      coding: true,
    },
    {
      name: 'Pointers',
      introduction: 'Demystify memory addresses, dereferencing, pointer arithmetic, void pointers, and function pointers.',
      notes: [
        'Adding 1 to a typed pointer advances it by sizeof(*ptr) bytes.',
        'Always initialize pointers to NULL and check before dereferencing.',
        'Never return the address of a local stack variable (creates a dangling pointer).',
      ],
      coding: true,
    },
    {
      name: 'Structures and Unions',
      introduction: 'Group heterogeneous fields using struct and union, padding alignment, typedef, and arrow (->) syntax.',
      notes: [
        'Members of a struct have separate addresses; union members share the same starting address.',
        'Compilers may insert padding bytes inside structs for CPU alignment.',
        'Use p->field as shorthand for (*p).field when accessing via struct pointer.',
      ],
      coding: true,
    },
    {
      name: 'File Handling',
      introduction: 'Read and write text and binary files using FILE*, fopen, fscanf, fprintf, fread, fwrite, and fclose.',
      notes: [
        'Always check if fopen() returns NULL before reading or writing.',
        'Call fclose() on every opened stream to flush buffers and release OS handles.',
        'Use feof() only after a read attempt returns EOF rather than as the sole loop guard.',
      ],
      coding: true,
    },
  ]),

  // 4. C++ (13 subtopics)
  ...makeSubtopics('cpp', 'cpp', [
    {
      name: 'Introduction to C++',
      introduction: 'Understand C++’s compilation model, namespaces, iostream IO, and extensions beyond standard C.',
      notes: [
        'std::cin and std::cout provide type-safe buffered stream input and output.',
        'Namespaces prevent symbol collisions across large libraries and headers.',
        'C++ combines zero-cost abstractions with direct low-level memory access.',
      ],
      example: '#include <iostream>\nint main() {\n    std::cout << "Hello, C++!" << "\\n";\n    return 0;\n}',
      coding: true,
    },
    {
      name: 'Data Types',
      introduction: 'Review primitives, auto type deduction, references (&), const correctness, and enum class.',
      notes: [
        'References must be bound at initialization and cannot be null or reseated.',
        'Scoped enum class avoids polluting the surrounding namespace with enumerator names.',
        'auto deduces variable types cleanly at compile time without runtime cost.',
      ],
      coding: true,
    },
    {
      name: 'Operators',
      introduction: 'Use arithmetic, logical, bitwise, scope resolution (::), stream (<<, >>), and overloaded operators.',
      notes: [
        'std::cout << "\n" avoids unnecessary buffer flushes compared to std::endl in tight loops.',
        'Operator overloading lets user types behave naturally while preserving precedence rules.',
        'Avoid ambiguous overloaded calls with implicit conversions.',
      ],
      coding: true,
    },
    {
      name: 'Conditional Statements',
      introduction: 'Apply if-else, switch, ternary expressions, and C++17 if-with-initializer statements.',
      notes: [
        'Keep switch statements exhaustive with break or explicit [[fallthrough]].',
        'C++17 allows declaring scoped variables inside if headers: if (auto it = m.find(k); it != m.end()).',
        'Short-circuit logical evaluation prevents null dereferences like if (p && p->ok).',
      ],
      coding: true,
    },
    {
      name: 'Loops',
      introduction: 'Write fast, expressive iteration with for, while, do-while, and range-based for loops.',
      notes: [
        'Use for (const auto& x : vec) to iterate containers without copying heavy objects.',
        'Reserve vector capacity when pushing a known count to minimize reallocations.',
        'Modifying a container structurally during iteration can invalidate iterators.',
      ],
      coding: true,
    },
    {
      name: 'Functions',
      introduction: 'Leverage overloading, default parameters, inline functions, pass-by-const-reference, and lambdas.',
      notes: [
        'Pass large read-only objects by const T& to avoid unnecessary deep copies.',
        'Default arguments must be specified from right to left in parameter lists.',
        'Lambdas capture surrounding state by value ([=]) or reference ([&]).',
      ],
      coding: true,
    },
    {
      name: 'Classes and Objects',
      introduction: 'Design C++ classes with access specifiers, member initializer lists, static members, and const methods.',
      notes: [
        'Class members default to private; struct members default to public.',
        'Mark getters const so they can be called on const object references.',
        'Member initializer lists construct fields directly instead of default-constructing then assigning.',
      ],
      coding: true,
    },
    {
      name: 'Constructors and Destructors',
      introduction: 'Master RAII, copy/move constructors, Rule of Three/Five, and deterministic destructor execution.',
      notes: [
        'Destructors run automatically in reverse order when stack objects leave scope.',
        'Base class destructors must be virtual whenever deleting derived objects via base pointers.',
        'std::unique_ptr and std::shared_ptr automate safe heap cleanup via RAII.',
      ],
      coding: true,
    },
    {
      name: 'Inheritance',
      introduction: 'Control base-to-derived visibility with public/protected/private inheritance and virtual base classes.',
      notes: [
        'Public inheritance models an IS-A relationship and preserves public interface visibility.',
        'Virtual inheritance resolves the diamond problem by sharing a single base subobject.',
        'Base classes can be marked final to prohibit further derivation.',
      ],
      coding: true,
    },
    {
      name: 'Polymorphism',
      introduction: 'Implement dynamic dispatch using virtual functions, pure virtual (= 0) interfaces, and override.',
      notes: [
        'Always write override on derived virtual methods so the compiler verifies signatures.',
        'A class with at least one pure virtual function is abstract and cannot be instantiated.',
        'Object slicing occurs when a derived object is copied by value into a base variable.',
      ],
      coding: true,
    },
    {
      name: 'Encapsulation',
      introduction: 'Enforce class invariants with private data, controlled friend access, and clean public APIs.',
      notes: [
        'Restrict direct writes to member fields to prevent invalid intermediate states.',
        'friend grants explicit selective access without exposing fields globally.',
        'Prefer composition over inheritance when reusing implementation details.',
      ],
      coding: true,
    },
    {
      name: 'Templates',
      introduction: 'Write type-safe generic functions and classes with compile-time instantiation and specialization.',
      notes: [
        'Templates are instantiated at compile time for each distinct type argument.',
        'Generic code typically lives in header files so the compiler sees full definitions.',
        'std::vector<T> and std::map<K, V> are classic STL class templates.',
      ],
      coding: true,
    },
    {
      name: 'Exception Handling',
      introduction: 'Propagate and catch runtime failures safely with try, catch-by-const-ref, throw, and noexcept.',
      notes: [
        'Always catch exceptions by const reference (const std::exception& e) to avoid slicing.',
        'Destructors should not allow exceptions to escape during stack unwinding.',
        'RAII ensures locked mutexes and opened files release cleanly when exceptions unwind.',
      ],
      coding: true,
    },
  ]),

  // 5. DATA STRUCTURES (11 subtopics)
  ...makeSubtopics('data-structures', 'python', [
    {
      name: 'Introduction to Data Structures',
      introduction: 'Classify linear vs. non-linear structures and master Big-O time and auxiliary space complexity analysis.',
      notes: [
        'Big-O measures asymptotic worst-case growth rate as input size n grows.',
        'Linear structures: arrays, linked lists, stacks, queues; non-linear: trees, graphs.',
        'Always trade space and time deliberately based on read/write workload.',
      ],
      coding: false,
    },
    {
      name: 'Arrays',
      introduction: 'Solve problems efficiently using contiguous indexing, prefix sums, sliding windows, and two pointers.',
      notes: [
        'Random access is O(1); inserting or deleting in the middle costs O(n) shifts.',
        'Prefix sums answer static range-sum queries in O(1) after O(n) preprocessing.',
        'Two-pointer patterns reduce many O(n²) scans on sorted arrays to O(n).',
      ],
      coding: true,
    },
    {
      name: 'Linked Lists',
      introduction: 'Work with singly, doubly, and circular linked lists, reversals, merges, and Floyd’s cycle detection.',
      notes: [
        'Head insertion/deletion is O(1); random index lookup requires O(n) traversal.',
        'Slow and fast pointers detect cycles and locate the midpoint in O(1) space.',
        'A dummy head node eliminates special cases when modifying the list start.',
      ],
      coding: true,
    },
    {
      name: 'Stacks',
      introduction: 'Apply LIFO semantics to balanced brackets, expression evaluation, monotonic stacks, and DFS.',
      notes: [
        'push, pop, and peek all execute in O(1) time.',
        'Monotonic stacks solve Next Greater Element and Largest Rectangle problems in O(n).',
        'Function call recursion implicitly uses the runtime call stack.',
      ],
      coding: true,
    },
    {
      name: 'Queues',
      introduction: 'Master FIFO queues, circular buffers, double-ended queues (deques), and priority queues.',
      notes: [
        'Queues power Breadth-First Search (BFS) level-order exploration.',
        'Circular arrays prevent wasted front space during repeated enqueue/dequeue calls.',
        'Monotonic deques compute sliding-window maximums in O(n) total time.',
      ],
      coding: true,
    },
    {
      name: 'Trees',
      introduction: 'Traverse hierarchical binary trees using DFS (pre/in/post-order) and BFS (level-order), heights, and diameters.',
      notes: [
        'A tree with N nodes always has exactly N − 1 edges and zero cycles.',
        'DFS uses recursion/stack; level-order BFS uses a queue.',
        'Height of an empty tree is commonly -1 (or 0 counting nodes); verify convention carefully.',
      ],
      coding: true,
    },
    {
      name: 'Binary Search Trees',
      introduction: 'Leverage BST ordering invariants for O(h) search, insertion, deletion, LCA, and validation.',
      notes: [
        'In-order traversal visits BST keys in strictly sorted ascending order.',
        'Unbalanced BSTs degrade to O(n) height; AVL and Red-Black trees enforce O(log n).',
        'Deleting a node with two children replaces it with its in-order successor or predecessor.',
      ],
      coding: true,
    },
    {
      name: 'Graphs',
      introduction: 'Model networks with adjacency lists/matrices and traverse using BFS, DFS, topological sort, and shortest paths.',
      notes: [
        'Adjacency lists use O(V + E) memory and suit sparse real-world graphs.',
        'BFS guarantees shortest path in unweighted graphs; Dijkstra handles non-negative weights.',
        'Topological ordering exists strictly for Directed Acyclic Graphs (DAGs).',
      ],
      coding: true,
    },
    {
      name: 'Searching',
      introduction: 'Compare linear search with binary search (including lower/upper bounds and search on answer space).',
      notes: [
        'Binary search requires monotonic order and runs in O(log n) time.',
        'Compute mid = left + (right - left) // 2 to avoid integer overflow.',
        'Search-on-answer applies binary search whenever feasibility is monotonic.',
      ],
      coding: true,
    },
    {
      name: 'Sorting',
      introduction: 'Analyze stability, in-place behavior, and time bounds across Merge, Quick, Heap, Insertion, and Counting sort.',
      notes: [
        'Merge Sort guarantees O(n log n) worst-case time and is stable.',
        'Quick Sort is O(n log n) average in-place but O(n²) worst-case with poor pivots.',
        'Comparison-based sorting has an Ω(n log n) lower bound.',
      ],
      coding: true,
    },
    {
      name: 'Hashing',
      introduction: 'Understand hash functions, collision resolution (chaining vs. open addressing), and load factor resizing.',
      notes: [
        'Well-distributed hash tables achieve O(1) average lookup, insert, and delete.',
        'High load factor increases collisions and triggers dynamic table rehashing.',
        'Frequency maps and prefix-hash patterns solve many subarray problems in linear time.',
      ],
      coding: true,
    },
  ]),

  // 6. DBMS AND SQL (12 subtopics)
  ...makeSubtopics('dbms-sql', undefined, [
    {
      name: 'Introduction to DBMS',
      introduction: 'Compare file systems vs. DBMS, data abstraction levels, schema vs. instance, and core advantages.',
      notes: [
        'Three-schema architecture separates external (views), conceptual, and internal storage levels.',
        'DBMS reduces redundancy, enforces integrity constraints, and manages concurrent access.',
        'Data independence lets storage change without rewriting application queries.',
      ],
    },
    {
      name: 'Database Models',
      introduction: 'Compare hierarchical, network, relational, object-oriented, and document NoSQL data models.',
      notes: [
        'The relational model organizes data into normalized tables (relations) with rows and columns.',
        'Hierarchical models form trees; network models allow many-to-many graph links.',
        'Choose relational SQL for strong consistency and complex joins; NoSQL for flexible scale-out schemas.',
      ],
    },
    {
      name: 'ER Diagrams',
      introduction: 'Design conceptual database schemas using entities, attributes, relationships, cardinality, and participation.',
      notes: [
        'Strong entities have their own primary key; weak entities depend on an owner entity and partial key.',
        'Cardinality ratios describe 1:1, 1:N, and M:N mappings across relationships.',
        'M:N relationships map to an associative junction table during relational conversion.',
      ],
    },
    {
      name: 'Keys',
      introduction: 'Distinguish superkey, candidate key, primary key, alternate key, foreign key, and composite key.',
      notes: [
        'A Primary Key uniquely identifies every row and forbids NULL values.',
        'A Foreign Key enforces referential integrity by referencing a parent table key.',
        'Every candidate key is a minimal superkey containing no redundant attributes.',
      ],
    },
    {
      name: 'Normalization',
      introduction: 'Eliminate update, insertion, and deletion anomalies through 1NF, 2NF, 3NF, and BCNF decomposition.',
      notes: [
        '1NF requires atomic column values with no repeating groups.',
        '2NF removes partial dependencies on part of a composite primary key.',
        '3NF removes transitive dependencies; BCNF requires every determinant to be a superkey.',
      ],
    },
    {
      name: 'SQL Basics',
      introduction: 'Write core SELECT queries using WHERE, DISTINCT, ORDER BY, LIMIT, aggregates, GROUP BY, and HAVING.',
      notes: [
        'Logical order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
        'WHERE filters rows before grouping; HAVING filters grouped summaries.',
        'Use IS NULL / IS NOT NULL instead of = NULL when checking missing values.',
      ],
    },
    {
      name: 'DDL Commands',
      introduction: 'Define and evolve schemas using CREATE, ALTER, DROP, TRUNCATE, and RENAME statements.',
      notes: [
        'DDL modifies database structure and typically triggers implicit commits in many DBMS engines.',
        'TRUNCATE removes all rows while preserving the table schema; DROP removes the entire table.',
        'Constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY) enforce data quality at write time.',
      ],
    },
    {
      name: 'DML Commands',
      introduction: 'Insert, update, and delete relational records safely while respecting constraints and WHERE predicates.',
      notes: [
        'INSERT INTO, UPDATE, and DELETE manipulate row data inside existing tables.',
        'Always verify your WHERE clause before executing UPDATE or DELETE statements.',
        'Parameterized queries prevent SQL injection when accepting user input.',
      ],
    },
    {
      name: 'DCL and TCL',
      introduction: 'Manage privileges and transactional safety using GRANT, REVOKE, COMMIT, ROLLBACK, and SAVEPOINT.',
      notes: [
        'DCL (GRANT/REVOKE) enforces least-privilege access control across database users.',
        'COMMIT persists changes permanently; ROLLBACK undoes uncommitted operations.',
        'SAVEPOINT allows partial rollback to an intermediate marker within a transaction.',
      ],
    },
    {
      name: 'Joins',
      introduction: 'Combine data across multiple tables with INNER, LEFT, RIGHT, FULL OUTER, CROSS, and SELF joins.',
      notes: [
        'INNER JOIN returns only rows matching the join predicate in both tables.',
        'LEFT JOIN preserves all left-table rows and fills unmatched right columns with NULL.',
        'A SELF JOIN pairs a table with itself to traverse hierarchies like employee → manager.',
      ],
    },
    {
      name: 'Subqueries',
      introduction: 'Write nested, correlated, EXISTS/IN, and scalar subqueries cleanly inside SELECT, FROM, and WHERE.',
      notes: [
        'Correlated subqueries reference outer-query columns and re-evaluate per outer row.',
        'Prefer EXISTS over IN when checking existence against large or nullable sets.',
        'CTEs (WITH clauses) often make multi-step nested queries easier to read and debug.',
      ],
    },
    {
      name: 'Transactions',
      introduction: 'Ensure reliable concurrency with ACID properties, isolation levels, locks, and read anomalies.',
      notes: [
        'ACID stands for Atomicity, Consistency, Isolation, and Durability.',
        'Anomalies: dirty read, non-repeatable read, and phantom read.',
        'Write-Ahead Logging (WAL) guarantees recovery of committed data after crashes.',
      ],
    },
  ]),

  // 7. APTITUDE (10 subtopics)
  ...makeSubtopics('aptitude', undefined, [
    {
      name: 'Number System',
      introduction: 'Master divisibility rules, HCF/LCM, prime factorization, remainders, unit digits, and modular arithmetic.',
      notes: [
        'HCF(a, b) × LCM(a, b) = a × b for any two positive integers.',
        'Unit digits of powers repeat in cycles of at most length 4.',
        'A number is divisible by 9 iff the sum of its digits is divisible by 9.',
      ],
    },
    {
      name: 'Percentages',
      introduction: 'Convert fractions to percentages rapidly and solve successive increase/decrease and base-change problems.',
      notes: [
        'Remember quick equivalents: 1/8 = 12.5%, 1/6 = 16.67%, 1/3 = 33.33%.',
        'Net change after +a% then +b% is a + b + (ab / 100)%.',
        'Always verify which value acts as the denominator ("of X").',
      ],
    },
    {
      name: 'Profit and Loss',
      introduction: 'Relate cost price (CP), selling price (SP), marked price (MP), markup, discount, and margin accurately.',
      notes: [
        'Profit% = ((SP − CP) / CP) × 100; discount% is always computed on Marked Price.',
        'SP = CP × (1 + P/100) = MP × (1 − D/100).',
        'Two successive discounts of x% and y% equal a single discount of x + y − (xy/100)%.',
      ],
    },
    {
      name: 'Simple and Compound Interest',
      introduction: 'Calculate simple interest, annually/semi-annually compounded growth, and CI − SI differences.',
      notes: [
        'SI = (P × R × T) / 100; CI = P(1 + R/100)^T − P.',
        'For 2 years at rate R%: CI − SI = P × (R/100)².',
        'For half-yearly compounding, halve the rate and double the number of periods.',
      ],
    },
    {
      name: 'Time and Work',
      introduction: 'Solve combined-rate, efficiency ratio, alternate-day, and pipes-and-cisterns word problems.',
      notes: [
        'If A finishes in d days, A’s 1-day work rate is 1/d.',
        'Use LCM of individual days as "total work units" to avoid fractions.',
        'Outlet/drain pipes contribute negative work rates.',
      ],
    },
    {
      name: 'Time and Distance',
      introduction: 'Apply relative speed, average speed, train crossing, and boats-and-streams equations confidently.',
      notes: [
        'Convert km/h to m/s by multiplying by 5/18 (and m/s to km/h by 18/5).',
        'Average speed for equal distances at u and v is 2uv / (u + v), not (u + v)/2.',
        'Opposite directions add relative speeds; same direction subtracts them.',
      ],
    },
    {
      name: 'Ratios and Proportions',
      introduction: 'Combine multi-variable ratios, solve direct/inverse proportions, and split quantities cleanly.',
      notes: [
        'To merge a:b and b:c, scale both ratios so the common term b matches.',
        'Fourth proportional x to a, b, c satisfies a/b = c/x.',
        'Inverse proportion means x × y remains constant.',
      ],
    },
    {
      name: 'Averages',
      introduction: 'Compute weighted means, replacement shifts, age problems, and deviation-based mental shortcuts.',
      notes: [
        'Total Sum = Average × Count; track sum changes when items join or leave.',
        'If every value increases by k, the average also increases by k.',
        'For arithmetic progressions, Average = (first term + last term) / 2.',
      ],
    },
    {
      name: 'Probability',
      introduction: 'Evaluate sample spaces, independent vs. dependent events, conditional probability, and complements.',
      notes: [
        'P(A) = Favorable Outcomes / Total Equally Likely Outcomes, bounded in [0, 1].',
        'Complement rule: P(at least one) = 1 − P(none).',
        'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
      ],
    },
    {
      name: 'Permutations and Combinations',
      introduction: 'Distinguish ordered arrangements (nPr) from unordered selections (nCr), repetitions, and circular layouts.',
      notes: [
        'nPr = n! / (n − r)! counts ordered arrangements; nCr = n! / (r!(n − r)!) counts selections.',
        'For repeated letters, divide n! by the factorials of each duplicate count.',
        'Circular arrangements of n distinct objects equal (n − 1)!. ',
      ],
    },
  ]),

  // 8. LOGICAL REASONING (9 subtopics)
  ...makeSubtopics('logical-reasoning', undefined, [
    {
      name: 'Number Series',
      introduction: 'Recognize arithmetic, geometric, square/cube, difference-of-differences, and alternating series patterns.',
      notes: [
        'Compute first- and second-order differences immediately when patterns aren’t obvious.',
        'Test prime numbers, n² ± 1, n(n+1), and alternating sub-sequences.',
        'Look for multiplicative rules when terms jump sharply.',
      ],
    },
    {
      name: 'Letter Series',
      introduction: 'Decode alphabetical position shifts, alternating jumps, skipped letters, and repeating pattern blocks.',
      notes: [
        'Memorize EJOTY anchor positions: E=5, J=10, O=15, T=20, Y=25.',
        'Wrap Z back to A using modulo-26 arithmetic.',
        'Count total length of repeating string blanks to test equal-size chunks.',
      ],
    },
    {
      name: 'Coding and Decoding',
      introduction: 'Solve substitution ciphers, position shifts, reverse alphabets, and common-word code mappings.',
      notes: [
        'Check opposite alphabet pairs whose indices sum to 27 (A↔Z, B↔Y, C↔X).',
        'Compare word pairs sharing common words to isolate exact symbol mappings.',
        'Verify your rule against every letter of the given example before answering.',
      ],
    },
    {
      name: 'Blood Relations',
      introduction: 'Trace family trees systematically across generations, indirect statements, and coded relation operators.',
      notes: [
        'Sketch a quick generation diagram: parents above, siblings beside, children below.',
        'Break "my grandfather’s only son" from the end inward to identify the anchor person.',
        'Never assume gender from a name unless explicitly stated in the clue.',
      ],
    },
    {
      name: 'Direction Sense',
      introduction: 'Track cardinal bearings, left/right 90° turns, shadows, and shortest displacement using Pythagoras.',
      notes: [
        'Facing North: right is East, left is West; facing South reverses left and right.',
        'Net North-South and East-West displacements form perpendicular legs of a right triangle.',
        'Morning sun is in the East (shadows fall West); evening sun reverses shadows to East.',
      ],
    },
    {
      name: 'Analogies',
      introduction: 'Identify exact functional, part-whole, cause-effect, synonym/antonym, and degree relationships.',
      notes: [
        'Form a precise bridging sentence connecting the first pair before reading options.',
        'Check directionality: Worker : Tool differs from Tool : Worker.',
        'Eliminate choices that merely share a broad topic rather than the same relation.',
      ],
    },
    {
      name: 'Syllogisms',
      introduction: 'Validate categorical conclusions (All, Some, No, Some Not) accurately using Venn diagrams.',
      notes: [
        'Never treat "Some A are B" as implying "Some A are not B."',
        'A conclusion is definite only if it holds in every valid Venn diagram configuration.',
        'Watch for valid converse pairs: "No A is B" implies "No B is A."',
      ],
    },
    {
      name: 'Seating Arrangements',
      introduction: 'Solve linear, circular (facing inward/outward), and parallel-row constraint puzzles efficiently.',
      notes: [
        'Anchor the most definite positional clue first before placing relative clues.',
        'In a circle facing inward, "immediate right" moves counter-clockwise.',
        'Track negative constraints ("does not sit beside") to prune impossible seats quickly.',
      ],
    },
    {
      name: 'Puzzles',
      introduction: 'Organize multi-attribute logic grids covering schedules, rankings, floors, and deductive elimination.',
      notes: [
        'Use a structured table mapping entities against attributes and mark ✓ / ✗.',
        'Start from fixed slots (e.g., Floor 1, Monday, Top rank) to reduce branching.',
        'Re-read every constraint once solved to confirm zero contradictions.',
      ],
    },
  ]),

  // 9. ENGLISH COMMUNICATION (9 subtopics)
  ...makeSubtopics('english-communication', undefined, [
    {
      name: 'Grammar',
      introduction: 'Strengthen subject-verb agreement, pronoun-antecedent match, modifiers, and parallel construction.',
      notes: [
        '"Neither", "Each", and "Everyone" take singular verbs in standard formal English.',
        'Keep verbs and phrases aligned in parallel lists (analyzing, writing, and presenting).',
        'Place modifying phrases directly next to the noun performing the action.',
      ],
    },
    {
      name: 'Tenses',
      introduction: 'Use simple, continuous, perfect, and perfect continuous tenses accurately across timelines.',
      notes: [
        'Present perfect links past action to present relevance; simple past marks a finished time.',
        'Use past perfect ("had finished") for the earlier of two completed past events.',
        'Keep tense consistent within a clause unless signaling a clear time shift.',
      ],
    },
    {
      name: 'Articles',
      introduction: 'Select a, an, the, or zero article based on vowel sounds, specificity, and countability.',
      notes: [
        'Choose "a" vs. "an" by pronunciation sound ("an honest engineer", "a university").',
        'Use "the" for unique nouns, superlatives, and items already introduced.',
        'Omit articles before uncountable or plural nouns when speaking generally.',
      ],
    },
    {
      name: 'Prepositions',
      introduction: 'Master prepositions of time, place, movement, and common formal collocations.',
      notes: [
        'Time: at (clock times), on (days/dates), in (months/years).',
        'Memorize paired forms: proficient in, responsible for, comply with, rely on.',
        'Avoid redundant prepositions ("discuss about" → "discuss").',
      ],
    },
    {
      name: 'Vocabulary',
      introduction: 'Build precise academic and workplace diction covering synonyms, antonyms, idioms, and context clues.',
      notes: [
        'Use contrast words (although, however) and definition clues to infer unfamiliar terms.',
        'Differentiate commonly confused pairs: affect/effect, ensure/insure, fewer/less.',
        'Favor concrete, concise verbs over vague filler phrases.',
      ],
    },
    {
      name: 'Sentence Formation',
      introduction: 'Construct clear, varied, concise sentences while avoiding run-ons, comma splices, and fragments.',
      notes: [
        'Every independent clause needs a subject, finite verb, and complete thought.',
        'Fix comma splices with a period, semicolon, or coordinating conjunction (FANBOYS).',
        'Prefer active voice when clarity and accountability matter.',
      ],
    },
    {
      name: 'Reading Comprehension',
      introduction: 'Identify main ideas, author tone, logical inferences, and supporting evidence across passages.',
      notes: [
        'Locate topic sentences and transition words to map argument structure quickly.',
        'Avoid extreme choices ("always", "never") unless explicitly stated in the passage.',
        'Base inferences strictly on text evidence rather than outside assumptions.',
      ],
    },
    {
      name: 'Error Detection',
      introduction: 'Spot subtle agreement, tense, article, preposition, redundancy, and parallelism errors inside sentences.',
      notes: [
        'Read each segment carefully while stripping prepositional phrases between subject and verb.',
        'Check idioms, comparative pairs (more…than, not only…but also), and pronoun case.',
        'Verify whether the sentence requires "no error" instead of forcing an edit.',
      ],
    },
    {
      name: 'Communication Skills',
      introduction: 'Practice professional email etiquette, active listening, structured presentations, and concise teamwork messaging.',
      notes: [
        'Lead professional emails with a clear subject line, respectful salutation, and explicit ask.',
        'Structure technical updates concisely: context, key finding, and next step.',
        'Active listening confirms understanding via paraphrasing before responding.',
      ],
    },
  ]),
];

export function getSubtopicsByCategory(categoryId: CategoryId): SubtopicInfo[] {
  return ALL_SUBTOPICS.filter((s) => s.categoryId === categoryId);
}

export function getSubtopicById(subtopicId: string): SubtopicInfo | undefined {
  return ALL_SUBTOPICS.find((s) => s.id === subtopicId);
}

export function countSubtopicsForCategory(categoryId: CategoryId): number {
  return ALL_SUBTOPICS.filter((s) => s.categoryId === categoryId).length;
}
