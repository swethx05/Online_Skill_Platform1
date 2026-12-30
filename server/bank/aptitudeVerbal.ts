import type { ServerMcqQuestion } from './programming.ts';

export const APTITUDE_VERBAL_QUESTIONS: ServerMcqQuestion[] = [
  // Aptitude (12 questions)
  {
    id: 'apt-1',
    categoryId: 'aptitude',
    topic: 'Percentages',
    difficulty: 'Beginner',
    prompt: 'A textbook priced at ₹800 is discounted by 15%. What is the final price?',
    options: ['₹640', '₹680', '₹700', '₹720'],
    correctIndex: 1,
    explanation: '15% of 800 is 120. 800 − 120 = ₹680.'
  },
  {
    id: 'apt-2',
    categoryId: 'aptitude',
    topic: 'Speed & Distance',
    difficulty: 'Beginner',
    prompt: 'A train travels 180 km in 3 hours. What is its average speed in m/s?',
    options: ['12.5 m/s', '15 m/s', '16.67 m/s', '20 m/s'],
    correctIndex: 2,
    explanation: 'Speed is 60 km/h. Multiply by 5/18: 60 × 5 / 18 = 16.67 m/s.'
  },
  {
    id: 'apt-3',
    categoryId: 'aptitude',
    topic: 'Averages',
    difficulty: 'Beginner',
    prompt: 'The average of five numbers is 24. If one number (32) is removed, what is the average of the remaining four?',
    options: ['20', '22', '23', '25'],
    correctIndex: 1,
    explanation: 'Total sum is 5 × 24 = 120. Subtract 32 → 88. 88 / 4 = 22.'
  },
  {
    id: 'apt-4',
    categoryId: 'aptitude',
    topic: 'Ratios',
    difficulty: 'Beginner',
    prompt: 'If ₹1,500 is divided between Asha and Ravi in the ratio 2:3, how much does Ravi receive?',
    options: ['₹600', '₹750', '₹900', '₹1,000'],
    correctIndex: 2,
    explanation: 'Total parts = 2 + 3 = 5. Ravi receives (3/5) × 1,500 = ₹900.'
  },
  {
    id: 'apt-5',
    categoryId: 'aptitude',
    topic: 'Time & Work',
    difficulty: 'Intermediate',
    prompt: 'A can finish a task in 12 days and B can finish it in 18 days. Working together, how many days will they take?',
    options: ['6.5 days', '7.2 days', '8 days', '15 days'],
    correctIndex: 1,
    explanation: 'Combined rate = 1/12 + 1/18 = 5/36 per day. Time = 36/5 = 7.2 days.'
  },
  {
    id: 'apt-6',
    categoryId: 'aptitude',
    topic: 'Compound Interest',
    difficulty: 'Intermediate',
    prompt: 'What is the compound interest on ₹10,000 at 10% per annum for 2 years, compounded annually?',
    options: ['₹2,000', '₹2,100', '₹2,200', '₹2,500'],
    correctIndex: 1,
    explanation: 'Amount = 10,000 × (1.1)² = 12,100. Interest = 12,100 − 10,000 = ₹2,100.'
  },
  {
    id: 'apt-7',
    categoryId: 'aptitude',
    topic: 'Profit & Loss',
    difficulty: 'Intermediate',
    prompt: 'A shopkeeper buys an item for ₹400 and wants a 25% profit after offering a 20% discount. What marked price should be set?',
    options: ['₹500', '₹580', '₹600', '₹625'],
    correctIndex: 3,
    explanation: 'Target selling price = 400 × 1.25 = 500. With 20% discount, 0.8 × MP = 500 → MP = ₹625.'
  },
  {
    id: 'apt-8',
    categoryId: 'aptitude',
    topic: 'Probability',
    difficulty: 'Intermediate',
    prompt: 'Two fair six-sided dice are rolled simultaneously. What is the probability that the sum is 7?',
    options: ['1/12', '1/6', '5/36', '7/36'],
    correctIndex: 1,
    explanation: 'There are 6 favorable outcomes: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) out of 36 total → 6/36 = 1/6.'
  },
  {
    id: 'apt-9',
    categoryId: 'aptitude',
    topic: 'Permutations',
    difficulty: 'Advanced',
    prompt: 'In how many distinct ways can the letters of the word "DATA" be arranged?',
    options: ['24', '12', '16', '8'],
    correctIndex: 1,
    explanation: '4 letters with "A" repeated twice gives 4! / 2! = 24 / 2 = 12 arrangements.'
  },
  {
    id: 'apt-10',
    categoryId: 'aptitude',
    topic: 'Mixtures & Alligation',
    difficulty: 'Advanced',
    prompt: 'A 40 L mixture contains milk and water in the ratio 3:1. How many liters of water must be added to make the ratio 2:1?',
    options: ['4 L', '5 L', '8 L', '10 L'],
    correctIndex: 1,
    explanation: 'Initial milk = 30 L, water = 10 L. For 2:1 ratio with 30 L milk, water must be 15 L → add 5 L.'
  },
  {
    id: 'apt-11',
    categoryId: 'aptitude',
    topic: 'Number Systems',
    difficulty: 'Advanced',
    prompt: 'What is the remainder when 3¹⁰⁰ is divided by 7?',
    options: ['1', '2', '4', '6'],
    correctIndex: 2,
    explanation: 'By Fermat’s Little Theorem, 3⁶ ≡ 1 (mod 7). Since 100 = 16×6 + 4, 3¹⁰⁰ ≡ 3⁴ = 81 ≡ 4 (mod 7).'
  },
  {
    id: 'apt-12',
    categoryId: 'aptitude',
    topic: 'Pipes & Cisterns',
    difficulty: 'Advanced',
    prompt: 'Pipe A fills a tank in 6 hours, Pipe B in 8 hours, and drain Pipe C empties it in 12 hours. If all three open together, how long does filling take?',
    options: ['4 hours', '4.8 hours', '5.2 hours', '6 hours'],
    correctIndex: 1,
    explanation: 'Net rate = 1/6 + 1/8 − 1/12 = (4 + 3 − 2)/24 = 5/24 per hour → 24/5 = 4.8 hours.'
  },

  // Logical Reasoning (12 questions)
  {
    id: 'lr-1',
    categoryId: 'logical-reasoning',
    topic: 'Number Series',
    difficulty: 'Beginner',
    prompt: 'Find the next number in the series: 3, 6, 12, 24, ?',
    options: ['36', '42', '48', '54'],
    correctIndex: 2,
    explanation: 'Each term doubles the previous term: 24 × 2 = 48.'
  },
  {
    id: 'lr-2',
    categoryId: 'logical-reasoning',
    topic: 'Coding & Decoding',
    difficulty: 'Beginner',
    prompt: 'If CODE is written as DPEF (each letter shifted +1), how is NOVA written?',
    options: ['OPWB', 'OPVB', 'MNVZ', 'NQXB'],
    correctIndex: 0,
    explanation: 'Shifting each letter forward by one gives N→O, O→P, V→W, A→B: OPWB.'
  },
  {
    id: 'lr-3',
    categoryId: 'logical-reasoning',
    topic: 'Blood Relations',
    difficulty: 'Beginner',
    prompt: 'Pointing to a photograph, Rohan says, "She is the daughter of my grandfather’s only son." Who is the girl to Rohan?',
    options: ['Mother', 'Sister', 'Aunt', 'Cousin'],
    correctIndex: 1,
    explanation: 'Rohan’s grandfather’s only son is Rohan’s father; his father’s daughter is Rohan’s sister.'
  },
  {
    id: 'lr-4',
    categoryId: 'logical-reasoning',
    topic: 'Directions',
    difficulty: 'Beginner',
    prompt: 'Meera walks 5 km North, turns right and walks 3 km, then turns right again and walks 5 km. How far is she from her starting point?',
    options: ['3 km East', '5 km North', '8 km East', '3 km West'],
    correctIndex: 0,
    explanation: 'North 5 km and South 5 km cancel out, leaving her 3 km East of the starting point.'
  },
  {
    id: 'lr-5',
    categoryId: 'logical-reasoning',
    topic: 'Syllogisms',
    difficulty: 'Intermediate',
    prompt: 'Statements: All engineers are problem-solvers. Some problem-solvers are designers. Which conclusion definitely follows?',
    options: ['All engineers are designers', 'Some designers are problem-solvers', 'No engineer is a designer', 'All designers are engineers'],
    correctIndex: 1,
    explanation: 'The converse of "Some problem-solvers are designers" is strictly valid: "Some designers are problem-solvers."'
  },
  {
    id: 'lr-6',
    categoryId: 'logical-reasoning',
    topic: 'Number Series',
    difficulty: 'Intermediate',
    prompt: 'Find the missing term: 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    explanation: 'The sequence follows n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42.'
  },
  {
    id: 'lr-7',
    categoryId: 'logical-reasoning',
    topic: 'Seating Arrangement',
    difficulty: 'Intermediate',
    prompt: 'Five friends A, B, C, D, E sit in a row facing North. C is immediately right of B. A is at the left end. E is between C and D. Who sits in the middle?',
    options: ['B', 'C', 'D', 'E'],
    correctIndex: 1,
    explanation: 'Order from left to right is A, B, C, E, D. The 3rd (middle) seat is occupied by C.'
  },
  {
    id: 'lr-8',
    categoryId: 'logical-reasoning',
    topic: 'Analogies',
    difficulty: 'Intermediate',
    prompt: 'Compiler : Source Code :: Translator : ?',
    options: ['Dictionary', 'Foreign Language Text', 'Keyboard', 'Printer'],
    correctIndex: 1,
    explanation: 'A compiler transforms source code into target code, just as a translator converts foreign language text.'
  },
  {
    id: 'lr-9',
    categoryId: 'logical-reasoning',
    topic: 'Clocks',
    difficulty: 'Advanced',
    prompt: 'What is the smaller angle between the hour and minute hands of a clock at 3:30?',
    options: ['60°', '75°', '80°', '90°'],
    correctIndex: 1,
    explanation: 'Minute hand at 180°. Hour hand at 3×30 + 30×0.5 = 105°. Angle = |180 − 105| = 75°.'
  },
  {
    id: 'lr-10',
    categoryId: 'logical-reasoning',
    topic: 'Critical Reasoning',
    difficulty: 'Advanced',
    prompt: 'Every time the lab updates its server software, helpdesk tickets drop by 40% the next week. Which assumption weakens a causal claim?',
    options: ['Students submit tickets online', 'Updates are always deployed at the start of semester breaks when campus traffic drops 60%', 'The helpdesk works Monday to Friday', 'Older software lacked dark mode'],
    correctIndex: 1,
    explanation: 'A confounding variable (semester break lowering traffic) provides an alternative explanation for the drop.'
  },
  {
    id: 'lr-11',
    categoryId: 'logical-reasoning',
    topic: 'Boolean Puzzles',
    difficulty: 'Advanced',
    prompt: 'If "P implies Q" is true and "Q is false", what can be logically concluded about P?',
    options: ['P is definitely true', 'P is definitely false', 'P could be either true or false', 'P equals Q'],
    correctIndex: 1,
    explanation: 'By modus tollens (contrapositive), (P → Q) ∧ ¬Q strictly implies ¬P.'
  },
  {
    id: 'lr-12',
    categoryId: 'logical-reasoning',
    topic: 'Data Sufficiency',
    difficulty: 'Advanced',
    prompt: 'Question: Is integer x positive? (1) x² > 4. (2) x³ > 8.',
    options: ['Statement (1) alone is sufficient', 'Statement (2) alone is sufficient', 'Both statements together are required', 'Neither statement is sufficient'],
    correctIndex: 1,
    explanation: 'From (1), x could be −3 or 3. From (2), x³ > 8 strictly forces x > 2, so x must be positive.'
  },

  // English Communication (12 questions)
  {
    id: 'eng-1',
    categoryId: 'english-communication',
    topic: 'Grammar',
    difficulty: 'Beginner',
    prompt: 'Choose the grammatically correct sentence.',
    options: [
      'Neither of the students have submitted their assignment.',
      'Neither of the students has submitted the assignment.',
      'Neither of the students are submitting their assignment.',
      'Neither of the students were submitting their assignment.'
    ],
    correctIndex: 1,
    explanation: '"Neither" is singular, so it takes the singular verb "has."'
  },
  {
    id: 'eng-2',
    categoryId: 'english-communication',
    topic: 'Vocabulary',
    difficulty: 'Beginner',
    prompt: 'Which word is closest in meaning to "CONCISE"?',
    options: ['Lengthy', 'Brief and clear', 'Confusing', 'Repetitive'],
    correctIndex: 1,
    explanation: '"Concise" means giving complete information clearly in few words.'
  },
  {
    id: 'eng-3',
    categoryId: 'english-communication',
    topic: 'Prepositions',
    difficulty: 'Beginner',
    prompt: 'Select the best preposition: "She is proficient ___ Python and SQL."',
    options: ['at', 'in', 'with', 'for'],
    correctIndex: 1,
    explanation: 'Standard formal usage pairs "proficient" with "in" when describing mastery of a skill or language.'
  },
  {
    id: 'eng-4',
    categoryId: 'english-communication',
    topic: 'Spelling & Usage',
    difficulty: 'Beginner',
    prompt: 'Identify the correctly spelled word.',
    options: ['Accomodation', 'Accommodation', 'Acommodation', 'Acomodation'],
    correctIndex: 1,
    explanation: '"Accommodation" contains double c and double m.'
  },
  {
    id: 'eng-5',
    categoryId: 'english-communication',
    topic: 'Sentence Clarity',
    difficulty: 'Intermediate',
    prompt: 'Which revision eliminates wordiness in: "Due to the fact that the server crashed, we rescheduled the demo."?',
    options: [
      'Because of the fact the server crashed, we rescheduled the demo.',
      'Because the server crashed, we rescheduled the demo.',
      'Owing to the server having crashed, we had to reschedule the demo.',
      'In view of the crash of the server, we rescheduled the demo.'
    ],
    correctIndex: 1,
    explanation: 'Replacing "Due to the fact that" with "Because" makes the sentence direct and professional.'
  },
  {
    id: 'eng-6',
    categoryId: 'english-communication',
    topic: 'Active vs Passive Voice',
    difficulty: 'Intermediate',
    prompt: 'Convert to active voice: "The final report was reviewed by the faculty committee."',
    options: [
      'The faculty committee reviewed the final report.',
      'The faculty committee has reviewing the final report.',
      'The final report reviewed the faculty committee.',
      'Reviewing the final report was done by the committee.'
    ],
    correctIndex: 0,
    explanation: 'Making the doer ("the faculty committee") the subject produces clear, active past-tense prose.'
  },
  {
    id: 'eng-7',
    categoryId: 'english-communication',
    topic: 'Professional Email Tone',
    difficulty: 'Intermediate',
    prompt: 'Which opening is most appropriate when emailing a professor about a deadline extension?',
    options: [
      'Hey, I need more time for the lab.',
      'Dear Professor Nair, I am writing to respectfully request a brief extension on Friday’s lab report.',
      'Yo Prof, can u extend the lab?',
      'To Whom It May Concern, extend my lab deadline ASAP.'
    ],
    correctIndex: 1,
    explanation: 'Formal academic emails use a respectful salutation, state the purpose clearly, and maintain courteous tone.'
  },
  {
    id: 'eng-8',
    categoryId: 'english-communication',
    topic: 'Modifiers',
    difficulty: 'Intermediate',
    prompt: 'Which sentence avoids a dangling modifier?',
    options: [
      'Running to catch the bus, the laptop fell out of her bag.',
      'While running to catch the bus, she dropped her laptop from her bag.',
      'After reviewing the slides, the projector failed to start.',
      'Walking into the auditorium, the lights suddenly dimmed.'
    ],
    correctIndex: 1,
    explanation: 'The subject immediately following the modifying phrase ("she") must be the person performing the action.'
  },
  {
    id: 'eng-9',
    categoryId: 'english-communication',
    topic: 'Vocabulary',
    difficulty: 'Advanced',
    prompt: 'What does "PRAGMATIC" mean in a workplace context?',
    options: ['Strictly theoretical', 'Guided by practical considerations and achievable outcomes', 'Resistant to change', 'Overly cautious'],
    correctIndex: 1,
    explanation: 'A pragmatic approach focuses on sensible, realistic results rather than idealized theory.'
  },
  {
    id: 'eng-10',
    categoryId: 'english-communication',
    topic: 'Parallel Structure',
    difficulty: 'Advanced',
    prompt: 'Choose the sentence with correct parallel structure.',
    options: [
      'The role requires analyzing data, to write reports, and presenting findings.',
      'The role requires analyzing data, writing reports, and presenting findings.',
      'The role requires data analysis, writing reports, and to present findings.',
      'The role requires to analyze data, writing reports, and presentation of findings.'
    ],
    correctIndex: 1,
    explanation: 'All three items in the list use matching gerund phrases (-ing forms) for balanced parallelism.'
  },
  {
    id: 'eng-11',
    categoryId: 'english-communication',
    topic: 'Reading Comprehension',
    difficulty: 'Advanced',
    prompt: 'Passage: "Although automated tests catch regressions rapidly, they cannot substitute for thoughtful architectural review." What is the author’s main point?',
    options: [
      'Automated tests are useless and should be removed.',
      'Automated tests are valuable but complement, rather than replace, human design review.',
      'Architectural review makes testing unnecessary.',
      'Manual testing is always faster than automation.'
    ],
    correctIndex: 1,
    explanation: 'The contrast clause acknowledges automated testing’s benefit while clarifying it needs human design oversight.'
  },
  {
    id: 'eng-12',
    categoryId: 'english-communication',
    topic: 'Idioms & Precision',
    difficulty: 'Advanced',
    prompt: 'Which word best completes: "Her concise summary brought ___ to a complex technical debate."',
    options: ['ambiguity', 'clarity', 'redundancy', 'hesitation'],
    correctIndex: 1,
    explanation: 'A concise summary resolves complexity by providing "clarity."'
  }
];
