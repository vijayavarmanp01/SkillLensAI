# 2. Database Documentation & ER Diagram — SkillLensAI

Database Engine: **MySQL 8.0** (`skilllens_ai`)  
ORM & Schema Source of Truth: [schema.prisma](file:///c:/Users/VIJAYAVARMAN%20P/OneDrive/Documents/Final_Year_Project/server/prisma/schema.prisma)  
Initial Migration: [migration.sql](file:///c:/Users/VIJAYAVARMAN%20P/OneDrive/Documents/Final_Year_Project/server/prisma/migrations/20261201000000_init/migration.sql)

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    users ||--|| profiles : "1:1 has"
    users ||--o{ user_skills : "1:N owns"
    users ||--o{ assessments : "1:N completes"
    users ||--o{ learning_roadmaps : "1:N owns"
    users ||--o{ project_recommendations : "1:N customizes"
    users ||--o{ progress_history : "1:N logs"

    career_roles ||--o{ profiles : "1:N targeted_by"
    career_roles ||--o{ role_skills : "1:N defines"
    career_roles ||--o{ learning_roadmaps : "1:N scopes"
    career_roles ||--o{ project_recommendations : "1:N recommends"
    career_roles ||--o{ learning_resources : "1:N curates"
    career_roles ||--o{ progress_history : "1:N contextualizes"

    learning_roadmaps ||--o{ roadmap_items : "1:N contains"

    users {
        varchar id PK
        varchar email UK
        varchar passwordHash
        datetime createdAt
        datetime updatedAt
    }

    profiles {
        varchar id PK
        varchar userId UK,FK
        varchar fullName
        varchar education
        int graduationYear
        json certifications
        json projects
        json careerInterests
        boolean onboardingCompleted
        varchar selectedRoleId FK
        datetime createdAt
        datetime updatedAt
    }

    career_roles {
        varchar id PK
        varchar slug UK
        varchar title
        varchar subtitle
        text description
        varchar category
        varchar estimatedTimeline
        datetime createdAt
        datetime updatedAt
    }

    role_skills {
        varchar id PK
        varchar roleId FK
        varchar skillName
        varchar skillSlug
        varchar category
        int requiredProficiency
        int weight
        enum priority
        text rationale
        datetime createdAt
        datetime updatedAt
    }

    user_skills {
        varchar id PK
        varchar userId FK
        varchar skillName
        varchar skillSlug
        varchar category
        int proficiency
        enum source
        datetime verifiedAt
        text notes
        datetime createdAt
        datetime updatedAt
    }

    assessments {
        varchar id PK
        varchar userId FK
        varchar roleId
        varchar skillName
        varchar skillSlug
        int scorePercent
        int correctCount
        int totalQuestions
        int awardedProficiency
        boolean passed
        json answers
        datetime completedAt
        datetime createdAt
    }

    learning_roadmaps {
        varchar id PK
        varchar userId FK
        varchar roleId FK
        varchar title
        text summary
        enum generationMode
        double readinessAtGeneration
        json gapSnapshot
        datetime createdAt
        datetime updatedAt
    }

    roadmap_items {
        varchar id PK
        varchar roadmapId FK
        int phaseNumber
        varchar phaseTitle
        varchar topic
        varchar targetSkill
        text learningObjective
        varchar estimatedDuration
        enum priority
        json practicalExercises
        boolean isCompleted
        datetime completedAt
        int orderIndex
        datetime createdAt
        datetime updatedAt
    }

    project_recommendations {
        varchar id PK
        varchar userId FK
        varchar roleId FK
        varchar title
        text description
        json skillsCovered
        enum difficulty
        varchar estimatedDuration
        json mainFeatures
        enum source
        datetime createdAt
        datetime updatedAt
    }

    learning_resources {
        varchar id PK
        varchar roleId FK
        varchar topic
        varchar skillSlug
        varchar title
        varchar platform
        enum difficulty
        varchar url
        datetime createdAt
        datetime updatedAt
    }

    progress_history {
        varchar id PK
        varchar userId FK
        varchar roleId FK
        enum eventType
        varchar description
        double readinessScore
        double skillCoverage
        int completedItemsCount
        json metadata
        datetime recordedAt
    }
```

## Table Descriptions & Constraints

| Table | Purpose | Primary Key | Foreign Keys & Referential Actions | Key Indexes & Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `users` | Stores registered student credentials (`bcryptjs` hash). | `id` (`cuid`) | — | `UNIQUE(email)` |
| `profiles` | Stores onboarding background, certifications, past projects, interests, and active role. | `id` | `userId` → `users.id` (`ON DELETE CASCADE`); `selectedRoleId` → `career_roles.id` (`ON DELETE SET NULL`) | `UNIQUE(userId)`, `INDEX(selectedRoleId)` |
| `career_roles` | Stores the 4 seeded target roles (Software Engineer, Full Stack Developer, Data Analyst, AI/ML Engineer). | `id` | — | `UNIQUE(slug)` |
| `role_skills` | Defines weighted proficiency benchmarks (1–4) and rationale per role. | `id` | `roleId` → `career_roles.id` (`ON DELETE CASCADE`) | `UNIQUE(roleId, skillSlug)`, `INDEX(roleId)` |
| `user_skills` | Stores user skill ratings (0–4) and verification source (`SELF_REPORTED` vs `VERIFIED`). | `id` | `userId` → `users.id` (`ON DELETE CASCADE`) | `UNIQUE(userId, skillSlug)`, `INDEX(userId)` |
| `assessments` | Stores verification quiz attempts, scores, awarded proficiency, and answer arrays. | `id` | `userId` → `users.id` (`ON DELETE CASCADE`) | `INDEX(userId, skillSlug)` |
| `learning_roadmaps` | Stores generated personalized or rule-based roadmaps and gap snapshots. | `id` | `userId` → `users.id` (`ON DELETE CASCADE`); `roleId` → `career_roles.id` (`ON DELETE CASCADE`) | `INDEX(userId, roleId)` |
| `roadmap_items` | Stores phased learning activities, practical exercises, and completion timestamps. | `id` | `roadmapId` → `learning_roadmaps.id` (`ON DELETE CASCADE`) | `INDEX(roadmapId, orderIndex)` |
| `project_recommendations` | Stores seeded role projects (`userId IS NULL`) and user-specific gap-targeted projects. | `id` | `userId` → `users.id` (`ON DELETE CASCADE`); `roleId` → `career_roles.id` (`ON DELETE CASCADE`) | `INDEX(roleId)`, `INDEX(userId, roleId)` |
| `learning_resources` | Stores verified external study links mapped to roles and skill slugs. | `id` | `roleId` → `career_roles.id` (`ON DELETE SET NULL`) | `INDEX(roleId)`, `INDEX(skillSlug)` |
| `progress_history` | Chronological log of readiness score, coverage %, and completed roadmap items per event. | `id` | `userId` → `users.id` (`ON DELETE CASCADE`); `roleId` → `career_roles.id` (`ON DELETE SET NULL`) | `INDEX(userId, recordedAt)` |
| `_prisma_migrations` | Prisma-managed migration history table (`20261201000000_init`). | `id` | — | Internal checksum & execution log |

## Enumerations Defined in Schema
- `SkillSource`: `SELF_REPORTED`, `VERIFIED`
- `SkillPriority`: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
- `DifficultyLevel`: `BEGINNER`, `INTERMEDIATE`, `ADVANCED`
- `GenerationMode`: `GEMINI_AI`, `RULE_BASED`, `SEEDED`
- `ProgressEventType`: `PROFILE_UPDATED`, `ROLE_SELECTED`, `SKILL_UPDATED`, `ASSESSMENT_COMPLETED`, `ROADMAP_GENERATED`, `ROADMAP_ITEM_COMPLETED`
