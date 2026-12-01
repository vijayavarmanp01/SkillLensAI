# 1. System Architecture — SkillLensAI

## Overview
SkillLensAI follows a decoupled three-tier web architecture with strict separation between:
1. **Presentation Layer**: React 19 + Vite + TypeScript SPA styled with Tailwind CSS and shadcn/ui primitives, rendering interactive Recharts analytics.
2. **Application & Intelligence Layer**: Node.js + Express.js + TypeScript REST API enforcing Zod request validation, JWT Bearer authentication, `bcryptjs` password hashing, and per-user ownership checks. Within this layer, the **Deterministic Skill Gap & Readiness Engine** (`skillGapEngine.ts`) is isolated from the **AI Recommendation Service** (`aiRoadmapService.ts`), which pairs Google Gemini structured JSON output with a deterministic rule-based fallback.
3. **Persistence Layer**: Prisma ORM v6 managing 11 domain tables (plus `_prisma_migrations`) inside MySQL 8.0.

## System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Presentation Tier — Browser (http://localhost:5173)"]
        UI["React 19 + TypeScript SPA\n(Landing, Auth, Onboarding, Dashboard, Roles,\nSkills, Skill Gaps, Roadmap, Projects, Resources, Progress)"]
        Charts["Recharts Visualizations & shadcn/ui"]
        AuthState["AuthContext + LocalStorage JWT Token"]
        UI --> Charts
        UI --> AuthState
    end

    subgraph Proxy["Vite Dev Proxy / HTTP Layer"]
        REST["REST JSON over HTTP (/api/*)\nAuthorization: Bearer <JWT>"]
    end

    subgraph Server["Application Tier — Node.js + Express.js + TypeScript (Port 5000)"]
        Express["Express Router (app.ts)\nCORS + JSON Body Parser + Error Handler"]
        AuthMW["JWT Middleware (auth.ts)\n& Ownership Checks"]
        Zod["Zod Schema Validation"]

        subgraph Services["Domain & Intelligence Services"]
            GapEngine["Deterministic Skill Gap &\nReadiness Engine (skillGapEngine.ts)"]
            QuizBank["Assessment Grading Engine\n(assessmentBank.ts)"]
            ProgressSvc["Progress Snapshot Service\n(progressService.ts)"]
            AISvc["AI Service (aiRoadmapService.ts)\nGap-Snapshot Cache + Zod JSON Check"]
            Fallback["Deterministic Rule-Based\nRoadmap & Project Fallback"]
            AISvc -->|Key missing / Timeout / Parse failure| Fallback
        end

        Express --> AuthMW --> Zod --> Services
    end

    subgraph Data["Data & External AI Tier"]
        Prisma["Prisma ORM Client v6"]
        MySQL[("MySQL 8.0 Database\n(skilllens_ai)")]
        Gemini["Google Gemini API\n(generativelanguage.googleapis.com)"]
        Prisma <--> MySQL
    end

    AuthState <-->|REST JSON| REST
    REST <--> Express
    Services <--> Prisma
    AISvc -->|HTTPS POST generateContent\nwhen GEMINI_API_KEY configured| Gemini
```

## Architectural Guarantees
- **Frontend-to-Backend Isolation**: All `/api/*` requests in `client/src/lib/api.ts` target the Express server (`http://localhost:5000` via `client/vite.config.ts`).
- **Deterministic Core Math**: Career Readiness Score and Skill Gap Severity are computed strictly on the backend in `skillGapEngine.ts`, never delegated to an LLM.
- **Resilient AI Integration**: `aiRoadmapService.ts` caches matching roadmaps via `gapSnapshot` signatures to prevent redundant Gemini API calls and switches seamlessly to `RULE_BASED` generation without blocking user workflows when `GEMINI_API_KEY` is absent or unavailable.
