# 3. Data Flow Diagrams (DFD Level 0 & Level 1) — SkillLensAI

## DFD Level 0 (Context Diagram)

```mermaid
flowchart LR
    Student(["Student / Candidate"])
    Gemini(["Google Gemini API\n(Optional External AI)"])
    System(("0\nSkillLensAI Platform\n(React + Express + MySQL)"))

    Student -->|Registration, Login, Profile,\nSkill Ratings, Quiz Answers,\nRole Selection, Roadmap Toggles| System
    System -->|Readiness Score, Skill Gaps,\nVerified Badges, Phased Roadmap,\nProjects, Verified URLs, Progress Charts| Student
    System -->|Validated Skill Gap JSON Prompt| Gemini
    Gemini -->|Structured Roadmap / Project JSON| System
```

## DFD Level 1 (Core Processes & MySQL Data Stores)

```mermaid
flowchart TB
    Student(["Student / Candidate"])
    Gemini(["Google Gemini API"])

    P1(("1.0\nAuth & Profile\nManagement"))
    P2(("2.0\nRole & Skill\nAssessment"))
    P3(("3.0\nSkill Gap &\nReadiness Engine"))
    P4(("4.0\nRoadmap & Project\nRecommendation"))
    P5(("5.0\nProgress History\nTracker"))

    D1[("D1: users & profiles")]
    D2[("D2: career_roles & role_skills")]
    D3[("D3: user_skills & assessments")]
    D4[("D4: learning_roadmaps & roadmap_items")]
    D5[("D5: project_recommendations & learning_resources")]
    D6[("D6: progress_history")]

    Student -->|Credentials & Profile Info| P1
    P1 -->|JWT & Profile State| Student
    P1 <--> D1

    Student -->|Role Choice, Skill Ratings, Quiz Answers| P2
    P2 -->|Self-Reported / Verified Skills| Student
    P2 <--> D2
    P2 <--> D3
    P2 -->|Skill/Role Change Event| P5

    D2 -->|Role Skill Weights & Targets| P3
    D3 -->|User Proficiencies 0-4| P3
    P3 -->|Readiness Score, Gaps, Strengths| Student
    P3 -->|Validated Gap Analysis| P4

    Student -->|Generate / Toggle Activity| P4
    P4 <--> D4
    P4 <--> D5
    P4 <-->|Structured JSON / Fallback| Gemini
    P4 -->|Roadmap, Projects, Resources| Student
    P4 -->|Roadmap Event| P5

    P3 -->|Computed Readiness & Coverage| P5
    P5 <--> D6
    P5 -->|Timeline & Dashboard Metrics| Student
```
