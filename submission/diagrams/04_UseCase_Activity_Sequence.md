# 4. Use Case, Activity, and Sequence Diagrams — SkillLensAI

## 4.1 Use Case Diagram

```mermaid
flowchart LR
    Student(["Student / User"])
    Gemini(["Google Gemini API"])

    subgraph SkillLensAI["SkillLensAI System Boundary"]
        UC1(["Register & Authenticate (JWT + bcrypt)"])
        UC2(["Complete Onboarding & Manage Profile"])
        UC3(["Browse & Select Target Career Role"])
        UC4(["Add / Update Skills (0–4 Scale)"])
        UC5(["Take Skill Verification Quiz"])
        UC6(["View Weighted Readiness & Skill Gaps"])
        UC7(["Generate Personalized Learning Roadmap"])
        UC8(["Mark Roadmap Activity Complete"])
        UC9(["View & Generate Project Recommendations"])
        UC10(["Browse Verified Learning Resources"])
        UC11(["Track Progress History Charts"])
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8
    Student --> UC9
    Student --> UC10
    Student --> UC11

    UC7 -.->|Optional AI Generation| Gemini
    UC9 -.->|Optional AI Generation| Gemini
```

## 4.2 Activity Diagram (End-to-End User Journey)

```mermaid
flowchart TD
    Start([Start]) --> Landing[Visit SkillLensAI Landing Page]
    Landing --> AuthChoice{Existing Account?}
    AuthChoice -->|No| Register[Register Email, Name, Password]
    AuthChoice -->|Yes| Login[Sign In & Receive JWT]
    Register --> OnboardCheck{Onboarding Completed?}
    Login --> OnboardCheck

    OnboardCheck -->|No| Onboard[Complete Profile, Projects, Interests, Target Role & Initial Skills]
    Onboard --> Dashboard
    OnboardCheck -->|Yes| Dashboard[Load Dashboard Telemetry]

    Dashboard --> Action{Choose Workflow}
    Action -->|Select Role| Roles[Choose Among 4 Career Roles]
    Roles --> Recalc[Backend Recalculates Weighted Readiness & Gaps]

    Action -->|Assess Skills| Skills[Update Proficiency 0-4 or Take Verification Quiz]
    Skills --> Recalc

    Action -->|View Gaps| Gaps[Inspect Strengths, Gap Severity & Next Actions]
    Gaps --> RoadmapGen

    Action -->|Roadmap| RoadmapGen[Request Personalized Roadmap]
    RoadmapGen --> KeyCheck{GEMINI_API_KEY Valid?}
    KeyCheck -->|Yes| GeminiCall[Call Gemini Structured JSON + Zod Validation]
    KeyCheck -->|No / Error| RuleFallback[Run Deterministic Rule-Based Roadmap Generator]
    GeminiCall --> SaveRM[Save Roadmap & Items in MySQL]
    RuleFallback --> SaveRM

    SaveRM --> CompleteItem[Mark Roadmap Activity Completed]
    CompleteItem --> LogProgress[Record ProgressHistory Snapshot]
    Recalc --> LogProgress
    LogProgress --> Dashboard

    Action -->|Projects & Resources| Explore[Explore Gap-Targeted Projects & Verified URLs]
    Explore --> Dashboard

    Action -->|Sign Out| Logout[Clear JWT Token & Redirect to /login]
    Logout --> Stop([End])
```

## 4.3 Sequence Diagram (Skill Gap Analysis & Roadmap Generation)

```mermaid
sequenceDiagram
    autonumber
    actor U as Student (React Client)
    participant API as Express API (/api/analysis, /api/roadmaps)
    participant Auth as JWT Middleware (auth.ts)
    participant DB as MySQL via Prisma ORM
    participant Gap as skillGapEngine.ts
    participant AI as aiRoadmapService.ts
    participant Gem as Google Gemini API

    U->>API: GET /api/analysis/skill-gaps (Bearer JWT)
    API->>Auth: Verify JWT signature & extract userId
    Auth-->>API: Authenticated userId
    API->>DB: Query Profile + CareerRole + RoleSkills + UserSkills
    DB-->>API: Role benchmarks & user skill proficiencies
    API->>Gap: analyzeSkillGaps(roleSkills, userSkills)
    Gap-->>API: Readiness %, coverage %, strengths, criticalGaps
    API-->>U: 200 OK (Deterministic SkillGapAnalysis JSON)

    U->>API: POST /api/roadmaps/generate (Bearer JWT)
    API->>Auth: Verify JWT & userId
    API->>DB: Load roleSkills, userSkills, and latest LearningRoadmap
    API->>Gap: analyzeSkillGaps(roleSkills, userSkills)
    Gap-->>API: Current gapSnapshot signature
    alt Existing roadmap matches gapSnapshot and forceRegenerate=false
        API-->>U: 200 OK (reusedCached: true, saved roadmap)
    else Generate new roadmap
        API->>AI: generatePersonalizedRoadmap(roleTitle, interests, analysis)
        alt GEMINI_API_KEY present and request succeeds
            AI->>Gem: POST generateContent (responseMimeType: application/json)
            Gem-->>AI: Structured JSON roadmap
            AI->>AI: Validate JSON with RoadmapResponseSchema (Zod)
        else Key missing or Gemini fails
            AI->>AI: buildRuleBasedRoadmap(roleTitle, analysis)
        end
        AI-->>API: Validated roadmap items + generationMode
        API->>DB: Create LearningRoadmap + RoadmapItems + ProgressHistory
        DB-->>API: Persisted roadmap record
        API-->>U: 201 Created (roadmap + providerNotice)
    end
```
