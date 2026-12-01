# SkillLensAI Architecture & Data Design

## 1. Layered Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend (React + Vite + TypeScript)"]
        Pages["Landing, Auth, Onboarding, Dashboard,\nRoles, Skills, Gaps, Roadmap, Projects, Resources, Progress"]
        UI["Tailwind CSS + shadcn/ui + Recharts + Lucide"]
        AuthCtx["AuthContext (JWT Bearer Session)"]
        Pages --> UI
        Pages --> AuthCtx
    end

    subgraph Server["Backend (Node.js + Express + TypeScript)"]
        Router["REST Controllers (/api/*)"]
        Guard["JWT Auth + Ownership Checks + Zod Validation"]
        GapEngine["skillGapEngine.ts\n(Pure Deterministic Readiness & Gap Analysis)"]
        QuizEngine["assessmentBank.ts\n(Quiz Grading & Skill Verification)"]
        AIService["aiRoadmapService.ts\n(Gemini Structured JSON + Rule-Based Fallback)"]
        ProgressSvc["progressService.ts\n(Readiness Snapshots)"]
        Router --> Guard
        Guard --> GapEngine
        Guard --> QuizEngine
        Guard --> AIService
        Guard --> ProgressSvc
    end

    subgraph Data["Persistence & External AI"]
        Prisma["Prisma ORM Client"]
        MySQL[(MySQL 8.0)]
        Gemini["Google Gemini API\n(Optional)"]
        Prisma --> MySQL
    end

    AuthCtx -->|HTTP /api/*| Router
    GapEngine --> Prisma
    QuizEngine --> Prisma
    ProgressSvc --> Prisma
    AIService -->|HTTPS| Gemini
```

## 2. Entity-Relationship Model

```mermaid
erDiagram
    users {
        string id PK
        string email UK
        string passwordHash
        datetime createdAt
    }
    profiles {
        string id PK
        string userId FK
        string fullName
        string education
        int graduationYear
        json certifications
        json projects
        json careerInterests
        boolean onboardingCompleted
        string selectedRoleId FK
    }
    career_roles {
        string id PK
        string slug UK
        string title
        string category
        string estimatedTimeline
    }
    role_skills {
        string id PK
        string roleId FK
        string skillName
        string skillSlug
        int requiredProficiency
        int weight
        enum priority
    }
    user_skills {
        string id PK
        string userId FK
        string skillName
        string skillSlug
        int proficiency
        enum source
        datetime verifiedAt
    }
    assessments {
        string id PK
        string userId FK
        string skillSlug
        int scorePercent
        int awardedProficiency
        boolean passed
    }
    learning_roadmaps {
        string id PK
        string userId FK
        string roleId FK
        string title
        enum generationMode
        float readinessAtGeneration
    }
    roadmap_items {
        string id PK
        string roadmapId FK
        int phaseNumber
        string topic
        string targetSkill
        enum priority
        boolean isCompleted
    }
    project_recommendations {
        string id PK
        string userId FK
        string roleId FK
        string title
        enum difficulty
        enum source
    }
    learning_resources {
        string id PK
        string roleId FK
        string skillSlug
        string title
        string platform
        string url
    }
    progress_history {
        string id PK
        string userId FK
        string roleId FK
        enum eventType
        float readinessScore
        float skillCoverage
        int completedItemsCount
    }

    users ||--|| profiles : "has"
    users ||--o{ user_skills : "rates"
    users ||--o{ assessments : "takes"
    users ||--o{ learning_roadmaps : "owns"
    users ||--o{ progress_history : "logs"
    career_roles ||--o{ role_skills : "requires"
    career_roles ||--o{ profiles : "selected_by"
    learning_roadmaps ||--o{ roadmap_items : "contains"
    career_roles ||--o{ project_recommendations : "has"
    career_roles ||--o{ learning_resources : "maps_to"
```
