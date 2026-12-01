# SkillLensAI

> **See your skill gaps. Build your career.**

SkillLensAI is an Intelligent Career Guidance and Skill Gap Analysis Platform built with **React + Vite + TypeScript + Tailwind CSS + shadcn/ui** on the frontend and **Node.js + Express + TypeScript + Prisma ORM + MySQL** on the backend, with **Gemini AI** integration and a deterministic rule-based fallback.

---

## Core Features

1. **Authentication & Protected Workspace**: JWT + `bcryptjs` registration, login, logout, and protected dashboard routes.
2. **Structured Onboarding**: Captures academic background, graduation year, technical skills (0–4 proficiency), certifications, past projects, career interests, and target career role.
3. **4 Curated Career Roles**: Software Engineer, Full Stack Developer, Data Analyst, and AI/ML Engineer with weighted skill benchmarks.
4. **Skill Assessment & Verification**: Add/edit skills on the 0–4 scale (`0 = Not started`, `1 = Beginner`, `2 = Intermediate`, `3 = Advanced`, `4 = Proficient`) and verify proficiency via interactive quizzes. Clearly separates **Self-Reported** vs **Verified** skills.
5. **Deterministic Skill Gap & Readiness Engine**:
   - $\text{Skill Completion \%} = \min\left(\frac{\text{Current Proficiency}}{\text{Required Proficiency}}, 1\right) \times 100$ (0 if unrecorded)
   - $\text{Readiness Score} = \frac{\sum (\text{Skill Completion \%} \times \text{Skill Weight})}{\sum \text{Skill Weight}}$
   - Educational alignment benchmark — explicitly not a hiring probability.
6. **AI Learning Roadmap & Rule-Based Fallback**: Generates phased roadmaps with Gemini AI structured JSON output and automatically falls back to a deterministic rule-based generator when `GEMINI_API_KEY` is omitted or unavailable.
7. **Project Recommendations & Verified Learning Resources**: Ranks projects and official documentation URLs by missing skills covered.
8. **Progress Tracking**: Logs `ProgressHistory` snapshots in MySQL on every skill update, assessment, or roadmap completion and visualizes readiness trends with Recharts.

---

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui primitives, Recharts, Lucide React
- **Backend**: Node.js, Express.js, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Database**: MySQL 8 + Prisma ORM
- **AI**: Google Gemini API (`generateContent` structured JSON) + deterministic fallback

---

## Local Development Setup

### 1. Prerequisites
- Node.js 20+ and npm
- MySQL Server 8.0+ running locally on port `3306`

### 2. Environment Variables
Copy `server/.env.example` to `server/.env` and configure your credentials:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/skilllens_ai"
PORT=5000
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
JWT_SECRET="replace-with-a-strong-random-secret-key-min-32-chars"
JWT_EXPIRES_IN="7d"
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"
```

### 3. Database Configuration & Seeding
Create the MySQL database if it does not exist yet:
```sql
CREATE DATABASE IF NOT EXISTS skilllens_ai;
```

Install dependencies, apply Prisma migrations, and seed the 4 career roles, role skills, verified learning resources, and starter projects:
```bash
npm install
npm --prefix server install
npm --prefix client install
npm run prisma:generate
npm --prefix server run prisma:deploy
npm run prisma:seed
```

### 4. AI API Configuration (Optional)
- Obtain a Gemini API key from Google AI Studio (`https://aistudio.google.com/`).
- Set `GEMINI_API_KEY="your-key"` in `server/.env`.
- If `GEMINI_API_KEY` is empty or the API request fails, SkillLensAI automatically activates its deterministic rule-based roadmap and project engine without blocking the user.

### 5. Run Locally
Start both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`):
```bash
npm run dev
```

### 6. Build, Test & Screenshots
```bash
npm run build
npm test
node scripts/verify-e2e.mjs --full
```

Verified submission screenshots are stored in `docs/screenshots/`:
- `01-landing.png` — Landing page & weighted formula preview
- `02-login.png` & `03-register.png` — Authentication pages
- `04-dashboard.png` — Authenticated Dashboard
- `05-roles.png` — Target Career Roles
- `06-skills.png` — Skill Assessment & Verification
- `07-skill-gaps.png` — Skill Gap Analysis & Radar Chart
- `08-roadmap.png` — Personalized Learning Roadmap
- `09-projects.png` — Project Recommendations
- `10-resources.png` — Verified Learning Resources
- `11-progress.png` — Progress Tracking Dashboard

---

## System Architecture Diagram

```mermaid
flowchart LR
    U[Student Browser] --> FE[React + Vite + TypeScript\nTailwind + shadcn/ui + Recharts]
    FE -->|REST JSON + Bearer JWT| API[Express.js + TypeScript API]
    API --> AUTH[JWT + bcrypt Auth Middleware]
    API --> ENG[Deterministic Skill Gap &\nReadiness Engine]
    API --> AI[Gemini AI Service\nwith Rule-Based Fallback]
    API --> PRISMA[Prisma ORM]
    PRISMA --> DB[(MySQL 8.0 Database)]
    AI -->|Structured JSON| GEM[Google Gemini API]
```

---

## Database ER Diagram

```mermaid
erDiagram
    users ||--|| profiles : has
    users ||--o{ user_skills : owns
    users ||--o{ assessments : completes
    users ||--o{ learning_roadmaps : owns
    users ||--o{ project_recommendations : receives
    users ||--o{ progress_history : records
    career_roles ||--o{ profiles : targets
    career_roles ||--o{ role_skills : defines
    career_roles ||--o{ learning_roadmaps : scopes
    career_roles ||--o{ project_recommendations : groups
    career_roles ||--o{ learning_resources : links
    learning_roadmaps ||--o{ roadmap_items : contains
```

---

## Demonstration Checklist

1. Open `/` and review the SkillLensAI landing page and readiness formula preview.
2. Register a new account at `/register` and confirm redirect to `/onboarding`.
3. Complete onboarding (name, education, graduation year, skills 0–4, projects, certifications, interests, target career role).
4. Inspect the Dashboard (`/app/dashboard`) for live readiness score, skill coverage, strengths, critical gaps, and next action.
5. Switch roles on `/app/roles` (Software Engineer, Full Stack Developer, Data Analyst, AI/ML Engineer) and observe readiness recalculation.
6. Update a skill proficiency and pass a verification quiz on `/app/skills` to verify `SELF_REPORTED` vs `VERIFIED` distinction.
7. View detailed weighted gaps on `/app/skill-gaps`.
8. Generate a learning roadmap on `/app/roadmap` and mark an activity complete.
9. Inspect gap-targeted projects on `/app/projects` and verified resources on `/app/resources`.
10. Check readiness growth on `/app/progress`, then sign out and verify `/app/dashboard` redirects to `/login`.
