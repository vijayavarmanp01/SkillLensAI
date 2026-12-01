# SkillLensAI — Live Demonstration Script

**Estimated Duration:** 7–10 Minutes  
**Application URLs:** Frontend `http://localhost:5173` · Backend API `http://localhost:5000`

---

## Pre-Demo Preparation Checklist (Run Before Evaluation)
1. Ensure MySQL 8.0 (`MySQL80`) is running locally and `server/.env` is configured.
2. Confirm database migrations and seed data are present:
   ```powershell
   npm --prefix server run prisma:deploy
   npm --prefix server run prisma:seed
   ```
3. Start both servers from the project root:
   ```powershell
   npm run dev
   ```
4. Confirm `http://localhost:5173` loads cleanly with no browser console errors.

---

## Step-by-Step Live Walkthrough

### Step 1 — Landing Page (`/`)
- **Action:** Open `http://localhost:5173`.
- **Talking Points:**
  - Point out the SkillLensAI branding and tagline: *"See your skill gaps. Build your career."*
  - Scroll briefly to show the **Sample Readiness Model** preview card explaining the weighted formula and the explicit note that Readiness Score is an educational alignment metric, not a hiring probability.
  - Click **Get Started** to navigate to `/register`.

### Step 2 — User Registration (`/register`)
- **Action:** Register a fresh demo student account (e.g., `demo.student@college.edu`, Name, Password) and submit.
- **Talking Points:**
  - Explain that passwords are salted and hashed with `bcryptjs` and authentication uses stateless JWT Bearer tokens (`POST /api/auth/register`).
  - Point out automatic redirect to `/onboarding`.

### Step 3 — Structured Onboarding (`/onboarding`)
- **Action:** Enter Education (e.g., `B.E. Computer Science & Engineering`), Graduation Year (`2026`), Career Interests (`Full Stack Web, Cloud APIs`), Certifications, at least one Past Project, choose a Target Role, and set initial skill ratings (0–4). Click **Save & Go to Dashboard**.
- **Talking Points:**
  - Explain that `POST /api/profile/onboarding` atomically updates the `profiles` table, inserts initial `user_skills` marked `SELF_REPORTED`, and writes the first `progress_history` snapshot in MySQL.

### Step 4 — Target Career Role Selection (`/app/roles`)
- **Action:** Open **Career Roles** in the sidebar. Show the 4 seeded roles (*Software Engineer*, *Full Stack Developer*, *Data Analyst*, *AI/ML Engineer*), inspect the weighted skill table, and select **Full Stack Developer**.
- **Talking Points:**
  - Highlight how each role defines `requiredProficiency` (1–4), `weight` (summing to 100), and `priority` (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).

### Step 5 — Skill Assessment & Verification (`/app/skills`)
- **Action:**
  1. Set **React & Component Architecture** to `2 — Intermediate` (saved as `Self-Reported`).
  2. Click **Verify Quiz** next to a required skill (e.g., **Git & CI/CD Basics** or **TypeScript / JavaScript**), answer the 4 questions, and submit.
- **Talking Points:**
  - Emphasize the distinction between **Self-Reported** manual ratings and **Verified** skills earned through graded quizzes persisted in the `assessments` table.

### Step 6 — Career Readiness & Skill Gap Analysis (`/app/skill-gaps`)
- **Action:** Navigate to **Skill Gap Analysis**.
- **Talking Points:**
  - Show the Circular Readiness Gauge and explicit formula box.
  - Point out the **Competency Radar Chart** (Current vs. Required), the **Detailed Skill Comparison Matrix** (Completion %, Importance Weight, Gap Severity, Source, Potential Readiness Gain), and the **Strengths / Missing Skills / Recommended Next Actions** cards.

### Step 7 — Personalized Learning Roadmap (`/app/roadmap`)
- **Action:** Click **Generate Roadmap**, wait a second for the phased plan to appear, and click **Mark Complete** on the Phase 1 activity.
- **Talking Points:**
  - Point out the mode badge: **Gemini AI Generated** (if `GEMINI_API_KEY` is configured) or **Rule-Based Fallback Engine** (showing transparent provider notice when no key is set—never faking an AI response).
  - Show how marking an activity complete immediately updates the completion progress bar and logs a `ROADMAP_ITEM_COMPLETED` entry in MySQL.

### Step 8 — Project Recommendations & Verified Resources (`/app/projects`, `/app/resources`)
- **Action:**
  1. Open **Project Recommendations**, filter by difficulty, and click **Generate Gap-Targeted Projects** to highlight projects tagged with `(Gap)` skills.
  2. Open **Learning Resources** and point out official documentation links (`react.dev`, `expressjs.com`, `prisma.io`, `tailwindcss.com`, `developer.mozilla.org`) prioritized by `Addresses Gap`.

### Step 9 — Proficiency Update, Recalculation & Progress Tracking (`/app/skills` → `/app/dashboard` → `/app/progress`)
- **Action:**
  1. Return to **Skill Assessment** and raise **Node.js & Express APIs** to `3 — Advanced`.
  2. Open **Dashboard** (`/app/dashboard`) to show the updated Readiness Score, BarChart, Strongest Skills, and Recent Progress Activity.
  3. Open **Progress Tracking** (`/app/progress`) to show the Recharts AreaChart tracking Readiness Score and Skill Coverage across all recorded milestones.

### Step 10 — Security & Session Persistence Verification
- **Action:** Click **Sign out** in the sidebar, verify redirect to `/login`, attempt to visit `/app/dashboard` directly in the address bar (confirm redirect back to `/login`), and sign back in to show all data persists from MySQL.
