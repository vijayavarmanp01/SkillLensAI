# SkillLensAI — Intelligent Career Guidance and Skill Gap Analysis Platform

**Final-Year Engineering Project Report**  
**Tagline:** *See your skill gaps. Build your career.*

---

## 1. Abstract

Graduating computer science and engineering students frequently struggle to translate academic coursework into industry role readiness because existing career portals provide generic checklists rather than quantitative, skill-weighted feedback. **SkillLensAI** is a full-stack Intelligent Career Guidance and Skill Gap Analysis Platform built with **React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui, Node.js, Express.js, Prisma ORM, and MySQL 8.0**, integrating **Google Gemini AI** with a deterministic rule-based fallback. Users register and authenticate securely with JWT and `bcryptjs`, complete structured onboarding, select a target career role (*Software Engineer*, *Full Stack Developer*, *Data Analyst*, or *AI/ML Engineer*), rate technical skills on a standardized 0–4 proficiency scale, and optionally verify competencies through assessment quizzes (`SELF_REPORTED` vs. `VERIFIED`). A deterministic backend matching engine computes a transparent weighted **Career Readiness Score** and ranks skill gaps by severity and readiness impact. Based on validated gap data, SkillLensAI generates phased learning roadmaps and gap-targeted project recommendations, pairs them with verified learning resources, and records chronological `ProgressHistory` snapshots in MySQL.

---

## 2. Introduction

Engineering undergraduates often prepare for technical placements without knowing which competencies carry the highest weight for their target role or how far their current proficiency lags behind industry expectations. While learners may complete isolated tutorials or courses, they lack a unified workspace that maps self-reported and verified skills against concrete role benchmarks, quantifies readiness transparently, and updates learning recommendations dynamically as skills improve.

SkillLensAI addresses this gap by combining deterministic competency scoring with AI-assisted planning inside a persistent relational database architecture. Rather than delegating core evaluation to opaque black-box prompts, SkillLensAI keeps all readiness calculations, gap classifications, and progress tracking strictly deterministic on the backend while using Gemini AI (with an automatic rule-based fallback) solely for structured roadmap and project personalization.

---

## 3. Problem Statement

Students preparing for software, full-stack, data analytics, and AI/ML engineering roles face four core challenges:
1. **Lack of Role-Specific Benchmarks**: Generic study roadmaps treat all topics equally without reflecting skill weights or target proficiency levels per career track.
2. **Unverified Self-Ratings**: Portfolios and resumes rarely distinguish between unverified self-assessments and skills validated through testing.
3. **Opaque Career Advice**: Purely AI-generated recommendations can hallucinate priorities, invent broken resource links, or fail completely when API keys or quotas are unavailable.
4. **Disconnected Progress Tracking**: Learners lack a single system where completing a learning activity or raising skill proficiency immediately updates readiness metrics and historical progress charts.

---

## 4. Existing System

Conventional career preparation tools typically fall into three categories, each with notable limitations:
- **Static Roadmap Websites**: Provide fixed tree diagrams or static blog checklists that do not adapt to a student's existing proficiency or target role weights.
- **Standalone Coding Platforms**: Focus narrowly on algorithmic practice without tracking full-stack, database, security, or analytics competencies across a complete role profile.
- **Generic LLM Chat Interfaces**: Produce conversational study advice that lacks persistent state, standardized 0–4 proficiency tracking, relational storage, or deterministic readiness scoring, and often produces unverified URLs.

---

## 5. Proposed System

SkillLensAI introduces an integrated, database-backed career readiness workspace with the following core capabilities:
1. **Secure Multi-User Workspace**: Email/password registration and login backed by `bcryptjs` hashing, stateless JWT Bearer tokens, and per-user ownership validation across all mutable resources.
2. **Structured Onboarding & Profile Management**: Captures academic degree, graduation year, certifications, past projects, career interests, initial skills, and target career role.
3. **Curated Role Benchmarks**: Pre-seeded benchmarks in MySQL for four engineering roles (*Software Engineer*, *Full Stack Developer*, *Data Analyst*, *AI/ML Engineer*), each defining weighted skill requirements (`requiredProficiency` 1–4, `weight`, `priority`, `rationale`).
4. **0–4 Skill Assessment & Quiz Verification**: Allows users to manage skill ratings (`0 = Not started` to `4 = Proficient`) and earn `VERIFIED` badges via interactive quizzes stored in `assessments`.
5. **Deterministic Skill Gap & Readiness Engine**: Computes skill completion percentages, weighted readiness scores, gap severity (`NONE`, `LOW`, `MODERATE`, `HIGH`, `CRITICAL`), strengths, missing skills, and potential readiness gain per skill.
6. **AI Learning Roadmap & Rule-Based Fallback**: Generates phased learning plans via Gemini structured JSON output validated by Zod, automatically falling back to a deterministic rule-based generator when `GEMINI_API_KEY` is empty or fails, and caching matching `gapSnapshot` roadmaps to avoid redundant API calls.
7. **Gap-Targeted Projects, Verified Resources & Progress History**: Ranks curated and generated projects by missing skills covered, links exclusively to verified official documentation URLs, and logs `ProgressHistory` snapshots over time.

---

## 6. Objectives

1. Design and implement a full-stack TypeScript SaaS platform backed by MySQL and Prisma ORM.
2. Separate deterministic skill-matching mathematics (`skillGapEngine.ts`) from generative AI services (`aiRoadmapService.ts`).
3. Distinguish `SELF_REPORTED` skills from assessment-`VERIFIED` skills in both the MySQL schema and UI.
4. Implement an explainable, weighted Career Readiness Score formula that explicitly avoids misrepresenting alignment as a hiring probability.
5. Ensure continuous system usability without an external AI key via a deterministic rule-based roadmap and project generator.
6. Verify complete end-to-end functionality using automated unit/integration tests and live browser E2E testing against MySQL.

---

## 7. System Requirements

### Hardware Requirements (Development & Demonstration)
- **Processor**: Dual-core 64-bit x86_64 processor (Intel Core i3 / AMD Ryzen 3 or higher)
- **Memory**: Minimum 4 GB RAM (8 GB recommended for running IDE, MySQL, Vite, and browser concurrently)
- **Storage**: At least 2 GB free disk space for Node.js dependencies, MySQL data directory, and build artifacts
- **Display**: 1280×720 or higher resolution (responsive UI also verified across mobile/tablet breakpoints)

### Software Requirements
- **Operating System**: Windows 10/11, macOS, or Linux
- **Runtime**: Node.js v20+ (verified on Node.js v24.13.0 and npm 11.6.2)
- **Database**: MySQL Community Server 8.0+ (verified on MySQL 8.0.46)
- **Browser**: Modern Chromium, Chrome, Edge, or Firefox browser

---

## 8. Technology Stack

| Layer | Technologies & Exact Packages Used | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React `^19.0.0`, Vite, TypeScript `^5.7.3`, React Router DOM `^7.2.0` | Typed SPA routing, state management, and fast HMR bundling |
| **UI & Styling** | Tailwind CSS `^3.4.17`, shadcn/ui (`@radix-ui/react-dialog`, `@radix-ui/react-progress`, `@radix-ui/react-slot`, `class-variance-authority`, `tailwind-merge`), Lucide React `^0.475.0` | Clean light-theme SaaS interface with accessible dialogs, badges, and responsive sidebar |
| **Visualization** | Recharts `^2.15.1` | Bar charts, competency radar charts, and progress area charts |
| **Backend** | Node.js, Express.js `^4.21.2`, TypeScript `^5.8.2`, Zod `^3.24.2`, CORS `^2.8.5` | Modular REST API with strict runtime payload validation |
| **Authentication** | `jsonwebtoken` `^9.0.2`, `bcryptjs` `^3.0.2`, Node `crypto` | Salted password hashing and JWT Bearer session verification |
| **Database & ORM** | MySQL 8.0, Prisma ORM (`prisma` & `@prisma/client` `^6.6.0`) | Schema modeling, SQL migrations, relational integrity, and seeding |
| **AI Integration** | Google Gemini API (`generateContent` REST endpoint) + rule-based engine | Structured JSON roadmap and project generation with automatic fallback |
| **Testing** | Vitest `^3.0.8`, Supertest `^7.0.0`, Playwright | Unit tests, API route tests, and live browser E2E verification |

---

## 9. System Architecture

SkillLensAI uses a three-tier client–server architecture. The React SPA communicates exclusively with the Node.js/Express REST API (`/api/*`) over HTTP using Bearer JWT headers (proxied in development via `client/vite.config.ts` to `http://localhost:5000`). Express routes validate payloads with Zod schemas, enforce JWT authentication and ownership checks, and delegate domain work to isolated backend services (`skillGapEngine.ts`, `assessmentBank.ts`, `progressService.ts`, `aiRoadmapService.ts`), which persist state to MySQL via Prisma ORM.

Full architecture diagrams are provided in [01_System_Architecture.md](../diagrams/01_System_Architecture.md) and [03_DFD_Level_0_and_1.md](../diagrams/03_DFD_Level_0_and_1.md).

---

## 10. Database Design

The MySQL database `skilllens_ai` is defined in [schema.prisma](file:///c:/Users/VIJAYAVARMAN%20P/OneDrive/Documents/Final_Year_Project/server/prisma/schema.prisma) and initialized by [migration.sql](file:///c:/Users/VIJAYAVARMAN%20P/OneDrive/Documents/Final_Year_Project/server/prisma/migrations/20261201000000_init/migration.sql) across **11 domain tables** (`users`, `profiles`, `career_roles`, `role_skills`, `user_skills`, `assessments`, `learning_roadmaps`, `roadmap_items`, `project_recommendations`, `learning_resources`, `progress_history`) plus `_prisma_migrations`.

Key relational design choices:
- **1:1 User–Profile**: `profiles.userId` has a unique constraint and foreign key referencing `users.id` (`ON DELETE CASCADE`).
- **Role Skill Matrix**: `role_skills` enforces `UNIQUE(roleId, skillSlug)` so each role defines unambiguous skill benchmarks and weights.
- **User Skill Uniqueness**: `user_skills` enforces `UNIQUE(userId, skillSlug)` and tracks `source` (`SELF_REPORTED` or `VERIFIED`) alongside `verifiedAt`.
- **Roadmap Hierarchy & Caching**: `learning_roadmaps` stores `generationMode`, `readinessAtGeneration`, and `gapSnapshot` JSON, owning ordered `roadmap_items` (`ON DELETE CASCADE`).

See [02_Database_Design_and_ER.md](../diagrams/02_Database_Design_and_ER.md) for the complete ER diagram and column specifications.

---

## 11. Module Description

1. **Authentication & Security Module** (`authRoutes.ts`, `middleware/auth.ts`): Handles registration, login, logout, session lookup (`/api/auth/me`), `bcryptjs` hashing (10 salt rounds), and JWT verification.
2. **Onboarding & Profile Module** (`profileRoutes.ts`, `OnboardingPage.tsx`, `ProfilePage.tsx`): Atomically saves academic background, certifications, projects, career interests, initial skills, and `onboardingCompleted` status.
3. **Career Role Benchmark Module** (`roleRoutes.ts`, `CareerRolesPage.tsx`, `seedData.ts`): Serves the 4 seeded career roles with required skill matrices and updates `selectedRoleId` while recording progress snapshots.
4. **Skill Assessment & Quiz Verification Module** (`skillRoutes.ts`, `assessmentBank.ts`, `SkillAssessmentPage.tsx`): Supports CRUD on user skills (0–4 scale) and interactive 4-question verification quizzes that award proficiency 1–4 and `VERIFIED` status.
5. **Skill Gap & Readiness Engine** (`skillGapEngine.ts`, `analysisRoutes.ts`, `DashboardPage.tsx`, `SkillGapAnalysisPage.tsx`): Computes readiness, coverage, strengths, missing skills, severity, potential score gain, and recommended next actions.
6. **AI Learning Roadmap Module** (`aiRoadmapService.ts`, `roadmapRoutes.ts`, `RoadmapPage.tsx`): Generates phased roadmaps (Gemini AI or rule-based fallback), caches by gap signature, and persists item completion toggles.
7. **Project & Resource Recommendation Module** (`recommendationRoutes.ts`, `ProjectsPage.tsx`, `ResourcesPage.tsx`): Ranks seeded and custom-generated projects by missing skills covered and surfaces verified official documentation links.
8. **Progress Tracking Module** (`progressService.ts`, `progressRoutes.ts`, `ProgressPage.tsx`): Automatically records readiness and coverage snapshots on profile, role, skill, assessment, and roadmap updates.

---

## 12. Implementation

- **Backend Entry & Routing**: `server/src/app.ts` mounts `/api/health`, `/api/auth`, `/api/profile`, `/api/roles`, `/api/skills`, `/api/analysis`, `/api/roadmaps`, `/api/recommendations`, and `/api/progress` behind centralized Zod/AppError handling (`errorHandler.ts`).
- **Ownership Enforcement**: Modifying or deleting a `UserSkill` (`PATCH/DELETE /api/skills/:id`) or toggling a `RoadmapItem` (`PATCH /api/roadmaps/items/:itemId/toggle`) checks `record.userId === req.user.userId` (or `item.roadmap.userId === req.user.userId`) and returns `403 Forbidden` on mismatch.
- **Frontend Routing & Guards**: `client/src/App.tsx` wraps workspace routes (`/app/*`) and `/onboarding` inside `ProtectedRoute`, redirecting unauthenticated visitors to `/login`.

---

## 13. Skill Gap Analysis Algorithm

Implemented deterministically in `server/src/services/skillGapEngine.ts` (`analyzeSkillGaps`):

1. **Skill Matching**: For each `RoleSkill` required by the user's selected role, locate the corresponding `UserSkill` by exact `skillSlug` match, falling back deterministically to meaningful token overlap (`length >= 3`) if the user added an unslugged variant. Unrecorded skills receive `currentProficiency = 0` and `source = 'NONE'`.
2. **Deficit & Status Classification**:
   - $\text{gapPoints} = \max(0, \text{requiredProficiency} - \text{currentProficiency})$
   - Status is `MET` if $\text{gapPoints} = 0$, `MISSING` if $\text{currentProficiency} = 0$, otherwise `PARTIAL`.
3. **Gap Severity Classification (`classifyGapSeverity`)**:
   - `NONE`: $\text{deficit} = 0$
   - `CRITICAL`: $(\text{current} = 0 \text{ and priority } \in \{\text{CRITICAL}, \text{HIGH}\})$ or $\text{deficit} \ge 3$
   - `HIGH`: $(\text{deficit} = 2 \text{ and priority } \in \{\text{CRITICAL}, \text{HIGH}\})$ or $(\text{deficit} = 1 \text{ and priority } \in \{\text{CRITICAL}, \text{HIGH}\})$
   - `MODERATE`: $\text{deficit} = 2$ (lower priorities)
   - `LOW`: $\text{deficit} = 1$ (medium/low priorities)
4. **Potential Score Gain**: For each skill $i$,
   $$\text{Potential Gain}_i = \max\left(0, \frac{100 \times w_i}{\sum w} - \frac{\text{Completion}_i \times w_i}{\sum w}\right)$$
5. **Prioritized Outputs**: Returns `strengths` (met skills sorted by weight), `missingSkills` (sorted by potential readiness gain), `criticalGaps` (sorted by severity then potential gain), and top 4 `recommendedNextActions`.

---

## 14. Career Readiness Score Formula

Implemented and documented in `server/src/services/skillGapEngine.ts` and displayed directly in the Dashboard and Skill Gap Analysis UI:

$$\text{Skill Completion \%}_i = \min\left(\frac{\text{Current Proficiency}_i}{\text{Required Proficiency}_i},\ 1\right) \times 100$$

*(Zero is used when a required skill has no recorded proficiency.)*

$$\text{Readiness Score} = \frac{\sum_{i=1}^{n} \left(\text{Skill Completion \%}_i \times \text{Skill Weight}_i\right)}{\sum_{i=1}^{n} \text{Skill Weight}_i}$$

$$\text{Skill Coverage \%} = \frac{\text{Count of Required Skills with Current} \ge \text{Required}}{\text{Total Required Skills}} \times 100$$

**Interpretation**: Career Readiness Score measures educational alignment against defined role skill benchmarks on the 0–4 proficiency scale and is **explicitly not** presented as a hiring probability.

---

## 15. AI Integration

`server/src/services/aiRoadmapService.ts` integrates Google Gemini (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`) for personalized roadmaps and project recommendations:
- **Structured Output & Validation**: Sends validated skill gap summaries requesting `responseMimeType: "application/json"` and validates returned payloads strictly using Zod (`RoadmapResponseSchema`, `ProjectsResponseSchema`).
- **Duplicate-Call Avoidance**: `POST /api/roadmaps/generate` compares a sorted `gapSnapshot.signature` against the user's latest saved roadmap for the active role and reuses it unless `forceRegenerate: true` is passed; `POST /api/recommendations/projects/generate` similarly reuses saved custom projects unless forced.
- **Deterministic Fallback**: Whenever `GEMINI_API_KEY` is empty, the API returns a non-200 status, times out (18s `AbortSignal`), or fails Zod validation, the service executes `buildRuleBasedRoadmap` or `buildRuleBasedProjects`, tags the record `generationMode: 'RULE_BASED'`, and displays an accurate `providerNotice` in the UI without faking an AI response.

---

## 16. Testing and Results

All tests were executed against the compiled TypeScript codebase after final edits:

| Test Suite | Scope & Environment | Result |
| :--- | :--- | :--- |
| `npm --prefix server run build` | TypeScript compilation (`tsc`) of Express server | Passed (0 errors) |
| `npm --prefix client run build` | TypeScript check (`tsc -b`) + Vite production bundle | Passed (0 errors) |
| `server/src/services/skillGapEngine.test.ts` | Weighted readiness math, zero-proficiency handling, rule-based roadmap fallback | **3/3 passed** |
| `server/src/routes/api.test.ts` | `/api/health`, `401` rejection across 10 protected routes, `400` registration validation | **3/3 passed** |
| `server/src/routes/journey.test.ts` | 13-step Express + JWT + `bcryptjs` route workflow (mocked Prisma store) | **1/1 passed** |
| `scripts/verify-e2e.mjs --full` | Live Chromium Playwright E2E against live Express API (`:5000`), Vite (`:5173`), and MySQL 8.0 (`skilllens_ai`) | **Passed** (17-step user journey, quiz verification, readiness progression `16% → 34%`, logout/login persistence, `401` unauthenticated check, `403` cross-user ownership check, `0` console/page/5xx errors) |
| `prisma:seed` idempotency check | Executed `npm --prefix server run prisma:seed` twice against live MySQL | **Passed** (4 roles, 0 duplicates) |

*Note on AI testing*: Because `GEMINI_API_KEY` was intentionally left empty in `server/.env`, live external calls to Google Gemini servers were not executed; the rule-based fallback path was verified live end-to-end.

---

## 17. Screenshots

All screenshots below were captured directly from the running SkillLensAI application connected to MySQL 8.0 (`submission/screenshots/`):

### Landing Page
![SkillLensAI Landing Page](../screenshots/01-landing.png)

### Authentication (Login & Registration)
![Login Page](../screenshots/02-login.png)
![Registration Page](../screenshots/03-register.png)

### Authenticated Dashboard
![Dashboard](../screenshots/04-dashboard.png)

### Target Career Roles
![Career Roles](../screenshots/05-roles.png)

### Skill Assessment & Verification
![Skill Assessment](../screenshots/06-skills.png)

### Skill Gap Analysis
![Skill Gap Analysis](../screenshots/07-skill-gaps.png)

### Personalized Learning Roadmap
![Learning Roadmap](../screenshots/08-roadmap.png)

### Project Recommendations
![Project Recommendations](../screenshots/09-projects.png)

### Verified Learning Resources
![Learning Resources](../screenshots/10-resources.png)

### Progress Tracking Dashboard
![Progress Tracking](../screenshots/11-progress.png)

---

## 18. Conclusion

SkillLensAI delivers an end-to-end, database-persisted platform that helps students benchmark their technical skills against structured career roles, quantify readiness transparently, close gaps through phased roadmaps and targeted projects, and track measurable progress over time. By isolating deterministic competency math from generative AI and maintaining a clean rule-based fallback, the system remains reliable, explainable, and submission-ready.

---

## 19. Future Enhancements

*(The following items are future enhancements outside the current implemented prototype.)*
1. **PDF Career Report Export**: Generate downloadable print-formatted readiness and gap summary PDFs.
2. **Expanded Career Role Catalog**: Add Cloud/DevOps Engineer, Cybersecurity Analyst, and Mobile Developer role benchmarks.
3. **Adaptive Coding & Practical Assessments**: Integrate timed sandboxed coding challenges alongside conceptual quizzes.
4. **Resume & GitHub Repository Parsing**: Automatically suggest initial skill proficiencies from uploaded resumes or public repositories.
5. **Mentor / Faculty Analytics View**: Allow academic advisors to monitor cohort readiness trends across graduating batches.

---

## 20. References

1. React Documentation — https://react.dev/
2. TypeScript Handbook — https://www.typescriptlang.org/docs/
3. Express.js Guide — https://expressjs.com/
4. Prisma ORM Documentation — https://www.prisma.io/docs/orm
5. MySQL 8.0 Reference Manual — https://dev.mysql.com/doc/refman/8.0/en/
6. Tailwind CSS Documentation — https://tailwindcss.com/docs
7. Recharts Documentation — https://recharts.org/en-US/guide
8. Google Gemini API Documentation — https://ai.google.dev/gemini-api/docs
9. JSON Web Tokens (RFC 7519) — https://datatracker.ietf.org/doc/html/rfc7519
10. OWASP Password Storage Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
