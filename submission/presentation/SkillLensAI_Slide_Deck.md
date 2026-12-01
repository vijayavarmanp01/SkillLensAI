# SkillLensAI — 14-Slide Presentation Outline

**File:** [SkillLensAI_Presentation.pptx](./SkillLensAI_Presentation.pptx)

| Slide | Title | Key Content Covered |
| :---: | :--- | :--- |
| 1 | **Title Slide** | SkillLensAI — Intelligent Career Guidance and Skill Gap Analysis Platform ("See your skill gaps. Build your career.") |
| 2 | **Project Introduction** | Engineering student readiness gap, 0–4 benchmarking, MySQL persistence |
| 3 | **Problem Statement** | Static roadmaps, unverified self-ratings, fragile AI prompts, disconnected progress tracking |
| 4 | **Proposed Solution & Objectives** | Deterministic engine + Gemini/rule-based AI, 4 seeded roles, JWT/ownership security |
| 5 | **System Architecture** | Presentation (React) → Application (Express) → Intelligence (Gemini/Fallback) → Persistence (Prisma + MySQL) |
| 6 | **Technology Stack** | Exact package versions from `client/package.json` and `server/package.json` |
| 7 | **Database Design** | 11 MySQL domain tables + `_prisma_migrations`, keys, constraints, enums |
| 8 | **Application Modules** | Auth & Onboarding, Roles & Skills, Gap Engine, Roadmap, Projects & Resources, Progress Tracking |
| 9 | **Skill Gap Analysis Algorithm** | `skillGapEngine.ts` matching, deficit calculation, severity classification, potential gain |
| 10 | **Career Readiness Score Formula** | Weighted formula, worked example (`16% → 34%`), non-hiring-probability disclaimer |
| 11 | **AI Recommendation Workflow** | `gapSnapshot` cache check, Gemini JSON + Zod validation, automatic `RULE_BASED` fallback |
| 12 | **Screenshots: Landing & Dashboard** | Embedded `01-landing.png` and `04-dashboard.png` |
| 13 | **Screenshots: Analysis, Roadmap & Progress** | Embedded `07-skill-gaps.png`, `08-roadmap.png`, and `11-progress.png` |
| 14 | **Testing Results, Conclusion & Future Scope** | 7/7 Vitest tests, 17-step live MySQL Playwright E2E, security checks, future roadmap |
