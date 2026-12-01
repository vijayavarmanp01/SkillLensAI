import type { DifficultyLevel, SkillPriority } from '@prisma/client';

export interface SeedRoleSkill {
  skillName: string;
  skillSlug: string;
  category: string;
  requiredProficiency: number; // 1..4
  weight: number; // 1..25
  priority: SkillPriority;
  rationale: string;
}

export interface SeedResource {
  topic: string;
  skillSlug: string;
  title: string;
  platform: string;
  difficulty: DifficultyLevel;
  url: string;
}

export interface SeedProject {
  title: string;
  description: string;
  skillsCovered: string[];
  difficulty: DifficultyLevel;
  estimatedDuration: string;
  mainFeatures: string[];
}

export interface SeedCareerRole {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  estimatedTimeline: string;
  skills: SeedRoleSkill[];
  resources: SeedResource[];
  projects: SeedProject[];
}

export const CAREER_ROLES_SEED: SeedCareerRole[] = [
  {
    slug: 'software-engineer',
    title: 'Software Engineer',
    subtitle: 'Algorithms, Core Systems & Scalable Backend Architecture',
    description:
      'Designs reliable, maintainable software systems with strong foundations in data structures, object-oriented design, relational databases, testing, and system architecture.',
    category: 'Core Engineering',
    estimatedTimeline: '8–12 Weeks',
    skills: [
      {
        skillName: 'Data Structures & Algorithms',
        skillSlug: 'data-structures-algorithms',
        category: 'CS Fundamentals',
        requiredProficiency: 4,
        weight: 25,
        priority: 'CRITICAL',
        rationale:
          'Essential for writing efficient algorithms, optimizing memory and runtime complexity, and clearing technical engineering interviews.'
      },
      {
        skillName: 'Object-Oriented Programming',
        skillSlug: 'object-oriented-programming',
        category: 'Programming',
        requiredProficiency: 3,
        weight: 18,
        priority: 'HIGH',
        rationale:
          'Enables clean modular abstractions, SOLID design principles, and maintainable enterprise codebases.'
      },
      {
        skillName: 'TypeScript / JavaScript',
        skillSlug: 'typescript-javascript',
        category: 'Programming',
        requiredProficiency: 3,
        weight: 15,
        priority: 'HIGH',
        rationale:
          'Widely used across modern backend services, tooling, and web platforms with static type safety.'
      },
      {
        skillName: 'SQL & Relational Databases',
        skillSlug: 'sql-relational-databases',
        category: 'Databases',
        requiredProficiency: 3,
        weight: 15,
        priority: 'HIGH',
        rationale:
          'Required for schema normalization, ACID transactions, indexing strategies, and high-throughput data persistence.'
      },
      {
        skillName: 'Git & Version Control',
        skillSlug: 'git-version-control',
        category: 'Developer Workflow',
        requiredProficiency: 3,
        weight: 10,
        priority: 'MEDIUM',
        rationale:
          'Supports collaborative branching, pull request reviews, conflict resolution, and CI/CD integration.'
      },
      {
        skillName: 'System Design & APIs',
        skillSlug: 'system-design-apis',
        category: 'Architecture',
        requiredProficiency: 3,
        weight: 10,
        priority: 'MEDIUM',
        rationale:
          'Guides caching, rate limiting, RESTful API design, and horizontally scalable service boundaries.'
      },
      {
        skillName: 'Automated Testing',
        skillSlug: 'automated-testing',
        category: 'Quality Engineering',
        requiredProficiency: 2,
        weight: 7,
        priority: 'LOW',
        rationale:
          'Ensures regression safety via unit, integration, and API contract tests before deployment.'
      }
    ],
    resources: [
      {
        topic: 'Algorithms & Coding Interview Prep',
        skillSlug: 'data-structures-algorithms',
        title: 'NeetCode Roadmap & Practice',
        platform: 'NeetCode',
        difficulty: 'INTERMEDIATE',
        url: 'https://neetcode.io/roadmap'
      },
      {
        topic: 'TypeScript Fundamentals & Type System',
        skillSlug: 'typescript-javascript',
        title: 'TypeScript Official Handbook',
        platform: 'TypeScript Docs',
        difficulty: 'BEGINNER',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html'
      },
      {
        topic: 'Interactive SQL Querying',
        skillSlug: 'sql-relational-databases',
        title: 'SQLBolt Interactive SQL Lessons',
        platform: 'SQLBolt',
        difficulty: 'BEGINNER',
        url: 'https://sqlbolt.com/'
      },
      {
        topic: 'Distributed Systems & Architecture',
        skillSlug: 'system-design-apis',
        title: 'The System Design Primer',
        platform: 'GitHub',
        difficulty: 'ADVANCED',
        url: 'https://github.com/donnemartin/system-design-primer'
      },
      {
        topic: 'Git Branching & Workflows',
        skillSlug: 'git-version-control',
        title: 'Pro Git Book',
        platform: 'Git SCM',
        difficulty: 'BEGINNER',
        url: 'https://git-scm.com/book/en/v2'
      }
    ],
    projects: [
      {
        title: 'Distributed URL Shortener & Analytics Service',
        description:
          'Build a high-throughput URL shortener with base62 key generation, MySQL persistence, rate limiting, and click analytics.',
        skillsCovered: [
          'System Design & APIs',
          'SQL & Relational Databases',
          'TypeScript / JavaScript',
          'Automated Testing'
        ],
        difficulty: 'INTERMEDIATE',
        estimatedDuration: '2 Weeks',
        mainFeatures: [
          'Deterministic short-code generation and collision handling',
          'Indexed MySQL tables for click events and TTL expiry',
          'REST API with automated Vitest integration suite'
        ]
      },
      {
        title: 'Task Scheduler & Priority Queue Engine',
        description:
          'Implement an OOP-based job execution engine supporting priority heaps, retry backoff, and execution logging.',
        skillsCovered: [
          'Data Structures & Algorithms',
          'Object-Oriented Programming',
          'Git & Version Control'
        ],
        difficulty: 'BEGINNER',
        estimatedDuration: '10 Days',
        mainFeatures: [
          'Custom binary min-heap scheduler with O(log n) dispatch',
          'Dependency DAG cycle detection',
          'Comprehensive unit test coverage'
        ]
      },
      {
        title: 'Multi-Tenant Rate-Limited API Gateway',
        description:
          'Design an Express + TypeScript API gateway enforcing sliding-window quotas, JWT auth, and structured audit logs.',
        skillsCovered: [
          'System Design & APIs',
          'Object-Oriented Programming',
          'Automated Testing',
          'SQL & Relational Databases'
        ],
        difficulty: 'ADVANCED',
        estimatedDuration: '3 Weeks',
        mainFeatures: [
          'Token-bucket and sliding-window rate limiter',
          'JWT signature verification and tenant isolation',
          'Benchmarking harness and health metrics endpoint'
        ]
      }
    ]
  },
  {
    slug: 'full-stack-developer',
    title: 'Full Stack Developer',
    subtitle: 'Modern TypeScript Frontends, REST APIs & Relational Persistence',
    description:
      'Builds end-to-end web products combining accessible React interfaces, secure Node.js/Express backends, ORM data modeling, authentication, and deployment workflows.',
    category: 'Web Engineering',
    estimatedTimeline: '8–10 Weeks',
    skills: [
      {
        skillName: 'React & Component Architecture',
        skillSlug: 'react-component-architecture',
        category: 'Frontend',
        requiredProficiency: 4,
        weight: 22,
        priority: 'CRITICAL',
        rationale:
          'Core library for stateful UI composition, hooks, routing, and responsive user journeys.'
      },
      {
        skillName: 'TypeScript / JavaScript',
        skillSlug: 'typescript-javascript',
        category: 'Programming',
        requiredProficiency: 3,
        weight: 18,
        priority: 'CRITICAL',
        rationale:
          'Shared type contracts across frontend and backend eliminate runtime schema mismatches.'
      },
      {
        skillName: 'Node.js & Express APIs',
        skillSlug: 'nodejs-express-apis',
        category: 'Backend',
        requiredProficiency: 3,
        weight: 18,
        priority: 'HIGH',
        rationale:
          'Powers REST endpoints, validation middleware, error handling, and business logic orchestration.'
      },
      {
        skillName: 'SQL & Prisma ORM',
        skillSlug: 'sql-prisma-orm',
        category: 'Databases',
        requiredProficiency: 3,
        weight: 15,
        priority: 'HIGH',
        rationale:
          'Handles relational schema migrations, foreign-key integrity, and type-safe database queries.'
      },
      {
        skillName: 'HTML, CSS & Tailwind UI',
        skillSlug: 'html-css-tailwind',
        category: 'Frontend',
        requiredProficiency: 3,
        weight: 12,
        priority: 'MEDIUM',
        rationale:
          'Delivers accessible, responsive layouts across desktop, tablet, and mobile viewports.'
      },
      {
        skillName: 'Authentication & Web Security',
        skillSlug: 'auth-web-security',
        category: 'Security',
        requiredProficiency: 3,
        weight: 10,
        priority: 'HIGH',
        rationale:
          'Protects user data with bcrypt hashing, JWT verification, CORS policies, and ownership checks.'
      },
      {
        skillName: 'Git & CI/CD Basics',
        skillSlug: 'git-version-control',
        category: 'Developer Workflow',
        requiredProficiency: 2,
        weight: 5,
        priority: 'LOW',
        rationale:
          'Enables clean feature branches, automated builds, and repeatable environment setup.'
      }
    ],
    resources: [
      {
        topic: 'Modern React Hooks & State',
        skillSlug: 'react-component-architecture',
        title: 'React Official Documentation (Learn React)',
        platform: 'React.dev',
        difficulty: 'BEGINNER',
        url: 'https://react.dev/learn'
      },
      {
        topic: 'Express Routing & Middleware',
        skillSlug: 'nodejs-express-apis',
        title: 'Express.js Guide & API Reference',
        platform: 'Expressjs.com',
        difficulty: 'BEGINNER',
        url: 'https://expressjs.com/en/guide/routing.html'
      },
      {
        topic: 'Prisma ORM & MySQL Modeling',
        skillSlug: 'sql-prisma-orm',
        title: 'Prisma ORM Documentation',
        platform: 'Prisma.io',
        difficulty: 'INTERMEDIATE',
        url: 'https://www.prisma.io/docs/orm'
      },
      {
        topic: 'Utility-First Responsive Design',
        skillSlug: 'html-css-tailwind',
        title: 'Tailwind CSS Documentation',
        platform: 'Tailwind CSS',
        difficulty: 'BEGINNER',
        url: 'https://tailwindcss.com/docs/installation'
      },
      {
        topic: 'Web Security & Auth Best Practices',
        skillSlug: 'auth-web-security',
        title: 'MDN Web Security Guide',
        platform: 'MDN Web Docs',
        difficulty: 'INTERMEDIATE',
        url: 'https://developer.mozilla.org/en-US/docs/Web/Security'
      }
    ],
    projects: [
      {
        title: 'SaaS Issue Tracker with Role-Based Access',
        description:
          'Full-stack Kanban & sprint workspace backed by Express, Prisma, MySQL, and React with JWT authentication.',
        skillsCovered: [
          'React & Component Architecture',
          'Node.js & Express APIs',
          'SQL & Prisma ORM',
          'Authentication & Web Security'
        ],
        difficulty: 'INTERMEDIATE',
        estimatedDuration: '2–3 Weeks',
        mainFeatures: [
          'Protected workspaces with ownership checks and JWT sessions',
          'Filterable issue boards, status transitions, and activity history',
          'Responsive Tailwind UI with form validation'
        ]
      },
      {
        title: 'Developer Portfolio & Markdown CMS',
        description:
          'Responsive personal showcase and blog platform with authenticated admin editor and relational tag filtering.',
        skillsCovered: [
          'HTML, CSS & Tailwind UI',
          'React & Component Architecture',
          'TypeScript / JavaScript'
        ],
        difficulty: 'BEGINNER',
        estimatedDuration: '10 Days',
        mainFeatures: [
          'Mobile-first editorial layout with clean typography',
          'CRUD post manager with slug routing',
          'Tag search and reading-time estimator'
        ]
      },
      {
        title: 'Real-Time Collaborative Learning Workspace',
        description:
          'Multi-user study planner featuring shared roadmaps, progress analytics charts, and AI-assisted study prompts.',
        skillsCovered: [
          'React & Component Architecture',
          'TypeScript / JavaScript',
          'Node.js & Express APIs',
          'SQL & Prisma ORM'
        ],
        difficulty: 'ADVANCED',
        estimatedDuration: '3 Weeks',
        mainFeatures: [
          'Normalized MySQL schema for cohorts, tasks, and milestones',
          'Interactive Recharts analytics dashboard',
          'Automated API & E2E verification suite'
        ]
      }
    ]
  },
  {
    slug: 'data-analyst',
    title: 'Data Analyst',
    subtitle: 'SQL Analytics, Python Data Wrangling, Statistics & BI Storytelling',
    description:
      'Transforms raw operational datasets into decision-ready insights through advanced SQL, Python/Pandas cleaning, exploratory statistics, and clear executive dashboards.',
    category: 'Data & Analytics',
    estimatedTimeline: '8–10 Weeks',
    skills: [
      {
        skillName: 'SQL & Analytical Querying',
        skillSlug: 'sql-analytical-querying',
        category: 'Databases',
        requiredProficiency: 4,
        weight: 25,
        priority: 'CRITICAL',
        rationale:
          'Core skill for joins, window functions, cohort retention queries, and KPI aggregation.'
      },
      {
        skillName: 'Python & Pandas',
        skillSlug: 'python-pandas',
        category: 'Programming',
        requiredProficiency: 3,
        weight: 20,
        priority: 'CRITICAL',
        rationale:
          'Standard toolkit for reproducible data cleaning, transformation, and exploratory analysis.'
      },
      {
        skillName: 'Statistics & Hypothesis Testing',
        skillSlug: 'statistics-hypothesis-testing',
        category: 'Mathematics',
        requiredProficiency: 3,
        weight: 18,
        priority: 'HIGH',
        rationale:
          'Prevents misleading conclusions through confidence intervals, A/B testing, and variance analysis.'
      },
      {
        skillName: 'Data Visualization & BI',
        skillSlug: 'data-visualization-bi',
        category: 'Analytics',
        requiredProficiency: 3,
        weight: 17,
        priority: 'HIGH',
        rationale:
          'Communicates trends, anomalies, and business drivers clearly to non-technical stakeholders.'
      },
      {
        skillName: 'Excel & Spreadsheets',
        skillSlug: 'excel-spreadsheets',
        category: 'Analytics',
        requiredProficiency: 3,
        weight: 10,
        priority: 'MEDIUM',
        rationale:
          'Ubiquitous for rapid pivot tables, financial modeling, and stakeholder handoffs.'
      },
      {
        skillName: 'Data Cleaning & ETL Basics',
        skillSlug: 'data-cleaning-etl',
        category: 'Data Engineering',
        requiredProficiency: 2,
        weight: 10,
        priority: 'MEDIUM',
        rationale:
          'Ensures downstream metrics handle missing values, duplicates, and inconsistent schemas safely.'
      }
    ],
    resources: [
      {
        topic: 'Pandas DataFrames & Aggregation',
        skillSlug: 'python-pandas',
        title: 'Pandas Official Getting Started Tutorials',
        platform: 'PyData',
        difficulty: 'BEGINNER',
        url: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html'
      },
      {
        topic: 'SQL Joins, Grouping & Window Functions',
        skillSlug: 'sql-analytical-querying',
        title: 'MySQL 8.0 Reference Manual — SELECT & Window Functions',
        platform: 'MySQL Docs',
        difficulty: 'INTERMEDIATE',
        url: 'https://dev.mysql.com/doc/refman/8.0/en/window-functions.html'
      },
      {
        topic: 'Applied Data Analysis & Notebooks',
        skillSlug: 'data-cleaning-etl',
        title: 'Kaggle Learn: Pandas & Data Cleaning',
        platform: 'Kaggle',
        difficulty: 'BEGINNER',
        url: 'https://www.kaggle.com/learn'
      },
      {
        topic: 'Probability & Statistical Inference',
        skillSlug: 'statistics-hypothesis-testing',
        title: 'Khan Academy Statistics and Probability',
        platform: 'Khan Academy',
        difficulty: 'BEGINNER',
        url: 'https://www.khanacademy.org/math/statistics-probability'
      },
      {
        topic: 'Interactive Web Charts',
        skillSlug: 'data-visualization-bi',
        title: 'Recharts Official Guide',
        platform: 'Recharts',
        difficulty: 'INTERMEDIATE',
        url: 'https://recharts.org/en-US/guide'
      }
    ],
    projects: [
      {
        title: 'E-Commerce Cohort Retention & Churn Dashboard',
        description:
          'Analyze multi-month order logs using SQL window functions and visualize repeat purchase cohorts and revenue leakage.',
        skillsCovered: [
          'SQL & Analytical Querying',
          'Data Visualization & BI',
          'Statistics & Hypothesis Testing'
        ],
        difficulty: 'INTERMEDIATE',
        estimatedDuration: '2 Weeks',
        mainFeatures: [
          'Monthly cohort matrix computed via SQL CTEs and window functions',
          'RFM customer segmentation scoring',
          'Executive KPI dashboard with trend breakdowns'
        ]
      },
      {
        title: 'Public Transit Delay EDA & Cleaning Pipeline',
        description:
          'Ingest messy CSV schedules in Python/Pandas, standardize timestamps, impute missing rows, and publish summary metrics.',
        skillsCovered: [
          'Python & Pandas',
          'Data Cleaning & ETL Basics',
          'Excel & Spreadsheets'
        ],
        difficulty: 'BEGINNER',
        estimatedDuration: '10 Days',
        mainFeatures: [
          'Reproducible Pandas cleaning notebook with data quality assertions',
          'Peak-hour bottleneck heatmaps and delay distributions',
          'Exportable stakeholder summary workbook'
        ]
      },
      {
        title: 'A/B Experimentation & Conversion Telemetry Suite',
        description:
          'Design a statistical evaluation toolkit calculating p-values, sample size power, and uplift intervals across funnel stages.',
        skillsCovered: [
          'Statistics & Hypothesis Testing',
          'Python & Pandas',
          'SQL & Analytical Querying',
          'Data Visualization & BI'
        ],
        difficulty: 'ADVANCED',
        estimatedDuration: '2–3 Weeks',
        mainFeatures: [
          'Two-proportion z-test and bootstrap confidence intervals',
          'Guardrail metric monitoring for latency and bounce rate',
          'Interactive experiment readout report'
        ]
      }
    ]
  },
  {
    slug: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    subtitle: 'Machine Learning Pipelines, Deep Learning, LLMs & Production Serving',
    description:
      'Builds, evaluates, and deploys machine learning and generative AI systems using Python, Scikit-learn, PyTorch, vector/LLM workflows, and rigorous evaluation.',
    category: 'Artificial Intelligence',
    estimatedTimeline: '10–14 Weeks',
    skills: [
      {
        skillName: 'Python Programming',
        skillSlug: 'python-programming',
        category: 'Programming',
        requiredProficiency: 4,
        weight: 20,
        priority: 'CRITICAL',
        rationale:
          'Primary language for model training, data pipelines, evaluation harnesses, and inference APIs.'
      },
      {
        skillName: 'Machine Learning Fundamentals',
        skillSlug: 'machine-learning-fundamentals',
        category: 'AI / ML',
        requiredProficiency: 4,
        weight: 22,
        priority: 'CRITICAL',
        rationale:
          'Covers supervised/unsupervised modeling, cross-validation, feature engineering, and bias-variance trade-offs.'
      },
      {
        skillName: 'Linear Algebra & Calculus',
        skillSlug: 'linear-algebra-calculus',
        category: 'Mathematics',
        requiredProficiency: 3,
        weight: 13,
        priority: 'HIGH',
        rationale:
          'Underpins embeddings, matrix transformations, gradient descent optimization, and loss functions.'
      },
      {
        skillName: 'Deep Learning & PyTorch',
        skillSlug: 'deep-learning-pytorch',
        category: 'AI / ML',
        requiredProficiency: 3,
        weight: 18,
        priority: 'HIGH',
        rationale:
          'Essential for neural architectures, fine-tuning transformers, and tensor computation.'
      },
      {
        skillName: 'LLM & Prompt Engineering',
        skillSlug: 'llm-prompt-engineering',
        category: 'Generative AI',
        requiredProficiency: 3,
        weight: 15,
        priority: 'HIGH',
        rationale:
          'Required for structured JSON generation, retrieval-augmented generation (RAG), and deterministic fallbacks.'
      },
      {
        skillName: 'Model Evaluation & MLOps',
        skillSlug: 'model-evaluation-mlops',
        category: 'Production AI',
        requiredProficiency: 2,
        weight: 12,
        priority: 'MEDIUM',
        rationale:
          'Tracks precision/recall, hallucination guardrails, latency, and reproducible model serving.'
      }
    ],
    resources: [
      {
        topic: 'Python Core Language & Standard Library',
        skillSlug: 'python-programming',
        title: 'Official Python 3 Tutorial',
        platform: 'Python.org',
        difficulty: 'BEGINNER',
        url: 'https://docs.python.org/3/tutorial/'
      },
      {
        topic: 'Classical ML Algorithms & Pipelines',
        skillSlug: 'machine-learning-fundamentals',
        title: 'Scikit-learn User Guide',
        platform: 'Scikit-learn',
        difficulty: 'INTERMEDIATE',
        url: 'https://scikit-learn.org/stable/user_guide.html'
      },
      {
        topic: 'Neural Networks & Tensors',
        skillSlug: 'deep-learning-pytorch',
        title: 'PyTorch Official Tutorials',
        platform: 'PyTorch.org',
        difficulty: 'INTERMEDIATE',
        url: 'https://pytorch.org/tutorials/'
      },
      {
        topic: 'Gemini Structured Output & APIs',
        skillSlug: 'llm-prompt-engineering',
        title: 'Google Gemini API Documentation',
        platform: 'Google AI for Developers',
        difficulty: 'INTERMEDIATE',
        url: 'https://ai.google.dev/gemini-api/docs'
      },
      {
        topic: 'Linear Algebra Intuition',
        skillSlug: 'linear-algebra-calculus',
        title: 'MIT OpenCourseWare Linear Algebra',
        platform: 'MIT OCW',
        difficulty: 'INTERMEDIATE',
        url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/'
      }
    ],
    projects: [
      {
        title: 'Customer Churn Classifier with Calibration & API',
        description:
          'Train an end-to-end Scikit-learn pipeline with feature encoding, cross-validated ROC-AUC tuning, and FastAPI/Node inference.',
        skillsCovered: [
          'Python Programming',
          'Machine Learning Fundamentals',
          'Model Evaluation & MLOps'
        ],
        difficulty: 'BEGINNER',
        estimatedDuration: '2 Weeks',
        mainFeatures: [
          'Stratified k-fold validation and confusion-matrix reporting',
          'SHAP feature importance explainability',
          'Containerized prediction endpoint with schema validation'
        ]
      },
      {
        title: 'Grounded Document Q&A Engine (RAG + Gemini)',
        description:
          'Build a retrieval-augmented assistant indexing engineering docs with chunked embeddings, citation checks, and structured JSON output.',
        skillsCovered: [
          'LLM & Prompt Engineering',
          'Python Programming',
          'Model Evaluation & MLOps'
        ],
        difficulty: 'INTERMEDIATE',
        estimatedDuration: '2–3 Weeks',
        mainFeatures: [
          'Strict JSON schema validation and citation grounding',
          'Automated hallucination & answer-relevance eval set',
          'Graceful rule-based fallback when API quota is unavailable'
        ]
      },
      {
        title: 'PyTorch Vision Defect Detector',
        description:
          'Fine-tune a transfer-learning CNN/ViT model to classify surface defects with mixed-precision training and latency benchmarks.',
        skillsCovered: [
          'Deep Learning & PyTorch',
          'Linear Algebra & Calculus',
          'Model Evaluation & MLOps'
        ],
        difficulty: 'ADVANCED',
        estimatedDuration: '3–4 Weeks',
        mainFeatures: [
          'Custom PyTorch Dataset and augmentation pipeline',
          'Precision-recall threshold tuning per defect class',
          'ONNX export and batch inference benchmark'
        ]
      }
    ]
  }
];
