export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTION_BANK: Record<string, AssessmentQuestion[]> = {
  'data-structures-algorithms': [
    {
      id: 'dsa-1',
      prompt: 'What is the worst-case time complexity of searching a balanced binary search tree (AVL/Red-Black)?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'Balanced BST height stays logarithmic in the number of nodes.'
    },
    {
      id: 'dsa-2',
      prompt: 'Which data structure is best suited for Breadth-First Search (BFS) on a graph?',
      options: ['Stack', 'Priority Queue', 'FIFO Queue', 'Disjoint Set'],
      correctIndex: 2,
      explanation: 'BFS visits nodes level by level using a FIFO queue.'
    },
    {
      id: 'dsa-3',
      prompt: 'Which technique converts overlapping subproblems into an O(n) or polynomial solution by storing intermediate results?',
      options: ['Greedy choice', 'Backtracking', 'Dynamic programming', 'Reservoir sampling'],
      correctIndex: 2,
      explanation: 'Dynamic programming memoizes or tabulates overlapping subproblems.'
    },
    {
      id: 'dsa-4',
      prompt: 'What is the average-case lookup complexity in a well-sized hash table?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      correctIndex: 0,
      explanation: 'Hash tables offer O(1) expected lookup time under uniform hashing.'
    }
  ],
  'typescript-javascript': [
    {
      id: 'ts-1',
      prompt: 'Which TypeScript utility type constructs a type with all properties of T set to optional?',
      options: ['Required<T>', 'Partial<T>', 'Pick<T, K>', 'Readonly<T>'],
      correctIndex: 1,
      explanation: 'Partial<T> marks every property on T as optional.'
    },
    {
      id: 'ts-2',
      prompt: 'Why is `unknown` safer than `any` in TypeScript?',
      options: [
        'It compiles to faster JavaScript',
        'It forces type narrowing before performing operations on the value',
        'It automatically strips null and undefined',
        'It disables strictNullChecks'
      ],
      correctIndex: 1,
      explanation: 'Values typed as unknown must be narrowed before property access or calls.'
    },
    {
      id: 'ts-3',
      prompt: 'In JavaScript, what does `Promise.all([p1, p2])` do when `p1` rejects?',
      options: [
        'Waits for p2 and returns both outcomes',
        'Immediately rejects with p1 rejection reason',
        'Retries p1 automatically',
        'Resolves with undefined'
      ],
      correctIndex: 1,
      explanation: 'Promise.all fails fast as soon as any input promise rejects.'
    },
    {
      id: 'ts-4',
      prompt: 'Which statement accurately describes discriminated unions in TypeScript?',
      options: [
        'Unions that share a common literal tag property enabling exhaustive switch checks',
        'Classes that inherit from multiple base classes',
        'Arrays restricted to primitive numbers',
        'Runtime decorators for Express routes'
      ],
      correctIndex: 0,
      explanation: 'A shared literal discriminant lets TypeScript narrow each branch safely.'
    }
  ],
  'react-component-architecture': [
    {
      id: 'react-1',
      prompt: 'Why should React list items have stable unique `key` props instead of array indices when items reorder?',
      options: [
        'To enable CSS Grid layout',
        'So React reconciliation accurately tracks component identity and local state across updates',
        'To prevent TypeScript compiler errors',
        'Because keys are sent in HTTP headers'
      ],
      correctIndex: 1,
      explanation: 'Stable keys allow React to match elements correctly during reconciliation.'
    },
    {
      id: 'react-2',
      prompt: 'When is `useEffect` cleanup executed?',
      options: [
        'Only when the browser tab closes',
        'Before re-running the effect for changed dependencies and on component unmount',
        'Immediately before the first render',
        'Only when setState throws an error'
      ],
      correctIndex: 1,
      explanation: 'React runs cleanup before the next effect run and on unmount.'
    },
    {
      id: 'react-3',
      prompt: 'What is the primary purpose of lifting state up in React?',
      options: [
        'Sharing synchronized state between sibling components via their closest common ancestor',
        'Persisting state in localStorage automatically',
        'Replacing the virtual DOM',
        'Avoiding TypeScript interfaces'
      ],
      correctIndex: 0,
      explanation: 'Lifting state keeps shared UI views consistent from a single source of truth.'
    },
    {
      id: 'react-4',
      prompt: 'Which hook returns a memoized callback reference across renders when dependencies do not change?',
      options: ['useRef', 'useCallback', 'useReducer', 'useId'],
      correctIndex: 1,
      explanation: 'useCallback preserves function identity across renders until dependencies change.'
    }
  ],
  'nodejs-express-apis': [
    {
      id: 'node-1',
      prompt: 'In Express, how do you pass an unexpected async error to the centralized error-handling middleware?',
      options: [
        'Return status 200 with null',
        'Pass the error to next(err)',
        'Call process.exit(1)',
        'Use res.redirect("/login")'
      ],
      correctIndex: 1,
      explanation: 'Calling next(err) forwards control to the 4-argument Express error handler.'
    },
    {
      id: 'node-2',
      prompt: 'Which HTTP status code is most appropriate when an authenticated user attempts to modify another user’s resource?',
      options: ['200 OK', '401 Unauthorized', '403 Forbidden', '404 Method Not Allowed'],
      correctIndex: 2,
      explanation: '403 Forbidden indicates the user is authenticated but lacks permission.'
    },
    {
      id: 'node-3',
      prompt: 'Why should request payloads be validated with a schema library like Zod before calling database mutations?',
      options: [
        'To prevent malformed inputs, enforce bounds, and reject unexpected types early',
        'To disable CORS headers',
        'To avoid using bcrypt',
        'To cache GET responses in DNS'
      ],
      correctIndex: 0,
      explanation: 'Schema validation guarantees typed, constrained inputs reach business logic.'
    },
    {
      id: 'node-4',
      prompt: 'Why is `bcryptjs` preferred over plain SHA-256 for storing user passwords?',
      options: [
        'bcrypt includes per-password salting and configurable adaptive work factor to slow brute-force attacks',
        'SHA-256 cannot hash strings longer than 8 characters',
        'bcrypt allows reversing passwords back to plaintext',
        'bcrypt encrypts SQL queries automatically'
      ],
      correctIndex: 0,
      explanation: 'Adaptive salted password hashing resists rainbow tables and GPU cracking.'
    }
  ],
  'sql-relational-databases': [
    {
      id: 'sql-1',
      prompt: 'What does a database index primarily improve?',
      options: [
        'Disk encryption speed',
        'Read/lookup query performance on indexed columns at the cost of extra write/storage overhead',
        'Automatic CSS responsiveness',
        'Password hashing'
      ],
      correctIndex: 1,
      explanation: 'B-tree indexes accelerate WHERE/JOIN lookups while adding write maintenance cost.'
    },
    {
      id: 'sql-2',
      prompt: 'Which SQL clause filters aggregated groups produced by GROUP BY?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
      correctIndex: 1,
      explanation: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.'
    },
    {
      id: 'sql-3',
      prompt: 'What does `ON DELETE CASCADE` on a foreign key constraint do?',
      options: [
        'Prevents deleting any parent row',
        'Automatically deletes dependent child rows when the referenced parent row is deleted',
        'Converts NULL values to zero',
        'Creates a duplicate backup table'
      ],
      correctIndex: 1,
      explanation: 'Cascading deletes preserve referential integrity automatically.'
    },
    {
      id: 'sql-4',
      prompt: 'Which ACID property ensures either all operations in a transaction succeed or none take effect?',
      options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
      correctIndex: 0,
      explanation: 'Atomicity guarantees all-or-nothing transaction execution.'
    }
  ]
};

// Reuse SQL questions for SQL variants so every core skill has strong tailored questions
QUESTION_BANK['sql-prisma-orm'] = QUESTION_BANK['sql-relational-databases'];
QUESTION_BANK['sql-analytical-querying'] = QUESTION_BANK['sql-relational-databases'];

function buildGenericQuestions(skillName: string): AssessmentQuestion[] {
  return [
    {
      id: 'gen-1',
      prompt: `When applying ${skillName} in a production project, what is the strongest indicator of Level 3+ proficiency?`,
      options: [
        'Memorizing syntax without testing',
        'Building end-to-end features, handling edge cases, and writing verifiable tests',
        'Copying snippets without understanding trade-offs',
        'Avoiding documentation'
      ],
      correctIndex: 1,
      explanation: 'Advanced proficiency combines practical implementation, edge-case handling, and verification.'
    },
    {
      id: 'gen-2',
      prompt: `What is the most reliable way to diagnose a subtle bug while working with ${skillName}?`,
      options: [
        'Reproduce deterministically with a minimal test case and inspect inputs/outputs',
        'Delete random files until it compiles',
        'Disable all error logging',
        'Ignore failing assertions'
      ],
      correctIndex: 0,
      explanation: 'Deterministic reproduction isolates root causes systematically.'
    },
    {
      id: 'gen-3',
      prompt: `Why is structured documentation and version control paired with ${skillName} work?`,
      options: [
        'It slows down deployments intentionally',
        'It makes design decisions reproducible, reviewable, and safe to iterate on',
        'It replaces runtime validation',
        'It removes the need for architecture'
      ],
      correctIndex: 1,
      explanation: 'Reproducibility and code review prevent regressions across team workflows.'
    },
    {
      id: 'gen-4',
      prompt: `How should you prioritize learning subtopics within ${skillName}?`,
      options: [
        'Focus on core mental models and high-impact project application before niche optimizations',
        'Start only with obscure edge flags',
        'Skip fundamentals entirely',
        'Never build practical exercises'
      ],
      correctIndex: 0,
      explanation: 'Mastering fundamentals and applying them in projects accelerates durable retention.'
    }
  ];
}

export function getAssessmentQuestions(skillSlug: string, skillName: string): AssessmentQuestion[] {
  return QUESTION_BANK[skillSlug] ?? buildGenericQuestions(skillName);
}

export function gradeAssessment(
  questions: AssessmentQuestion[],
  selectedIndices: number[]
): {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  awardedProficiency: number;
  passed: boolean;
  review: Array<{
    questionId: string;
    isCorrect: boolean;
    correctIndex: number;
    explanation: string;
  }>;
} {
  const totalQuestions = questions.length;
  let correctCount = 0;

  const review = questions.map((q, idx) => {
    const chosen = selectedIndices[idx];
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      isCorrect,
      correctIndex: q.correctIndex,
      explanation: q.explanation
    };
  });

  const scorePercent =
    totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

  let awardedProficiency = 1;
  if (scorePercent === 100) awardedProficiency = 4;
  else if (scorePercent >= 75) awardedProficiency = 3;
  else if (scorePercent >= 50) awardedProficiency = 2;

  const passed = scorePercent >= 50;

  return {
    correctCount,
    totalQuestions,
    scorePercent,
    awardedProficiency,
    passed,
    review
  };
}
