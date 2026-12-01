import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('../Demo1/client/node_modules/playwright');

const baseUrl = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173';
const apiUrl = process.env.E2E_API_URL || 'http://127.0.0.1:5000';
const fullMode = process.argv.includes('--full');
const screenshotsDir = path.resolve('docs/screenshots');
fs.mkdirSync(screenshotsDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

async function captureFull(fileName) {
  await page.evaluate(() => {
    document.querySelectorAll('aside, header').forEach((el) => {
      el.dataset.prevPos = el.style.position;
      el.style.position = 'static';
    });
  });
  await page.screenshot({ path: path.join(screenshotsDir, fileName), fullPage: true });
  await page.evaluate(() => {
    document.querySelectorAll('aside, header').forEach((el) => {
      el.style.position = el.dataset.prevPos || '';
    });
  });
}
const consoleErrors = [];
const pageErrors = [];
const apiFailures = [];

page.on('pageerror', (err) => pageErrors.push(err.message));
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('response', (res) => {
  if (res.url().includes('/api/') && res.status() >= 500) {
    apiFailures.push(`${res.status()} ${res.url()}`);
  }
});

try {
  // 1. Landing Page
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /See your skill gaps/i }).waitFor();
  await page.screenshot({ path: path.join(screenshotsDir, '01-landing.png'), fullPage: true });

  // 2. Protected route redirects to /login when logged out
  await page.goto(`${baseUrl}/app/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForURL('**/login');
  await page.getByText('Welcome back').waitFor();
  await page.screenshot({ path: path.join(screenshotsDir, '02-login.png') });

  // 3. Register page
  await page.goto(`${baseUrl}/register`, { waitUntil: 'networkidle' });
  await page.getByText('Create your SkillLensAI account').waitFor();
  await page.screenshot({ path: path.join(screenshotsDir, '03-register.png') });

  if (fullMode) {
    const email = `e2e_${Date.now()}@skilllens.ai`;
    const password = 'Password123!';

    // Step 1-2: Register (auto logs in & issues JWT)
    await page.fill('#fullName', 'Karthik Subramanian');
    await page.fill('#email', email);
    await page.fill('#password', password);
    await page.click('button[type="submit"]');

    // Step 3: Complete user profile (onboarding)
    await page.waitForURL('**/onboarding');
    await page.fill('#ob-edu', 'B.E. Computer Science & Engineering');
    await page.fill('#ob-interests', 'Full Stack Web, Cloud APIs');
    await page.fill('#ob-certs', 'TypeScript Foundations');
    await page.click('button[type="submit"]');

    // Step 4: Select Full Stack Developer on Career Roles page
    await page.waitForURL('**/app/dashboard');
    await page.goto(`${baseUrl}/app/roles`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Full Stack Developer' }).waitFor();
    const selectFullStackBtn = page.locator('button:has-text("Select Full Stack Developer")');
    if (await selectFullStackBtn.count()) {
      await selectFullStackBtn.click();
      await page.getByText(/Target role updated to Full Stack Developer/i).waitFor();
    }
    await captureFull('05-roles.png');

    // Step 5: Add technical skills & run one verification quiz on Skill Assessment page
    await page.goto(`${baseUrl}/app/skills`, { waitUntil: 'networkidle' });
    await page.getByText('Skill Assessment & Verification').waitFor();
    await page.fill('#skill-name', 'React & Component Architecture');
    await page.selectOption('#skill-prof', '2');
    await page.click('button:has-text("Save Skill")');
    await page.getByText(/Skill proficiency saved to MySQL/i).waitFor();

    // Verify TypeScript via interactive quiz
    const verifyBtn = page.locator('button:has-text("Verify Quiz")').nth(1);
    await verifyBtn.click();
    await page.getByText(/Skill Verification Assessment/i).waitFor();
    for (let q = 0; q < 4; q += 1) {
      await page.locator(`input[name="q-${q}"]`).nth(1).check();
    }
    await page.click('button:has-text("Submit Assessment")');
    await page.getByText(/Score:/i).waitFor();
    await page.click('button:has-text("Done")');
    await captureFull('06-skills.png');

    // Step 6 & 7: Calculate readiness & open Skill Gap Analysis
    await page.goto(`${baseUrl}/app/skill-gaps`, { waitUntil: 'networkidle' });
    await page.getByText('Weighted Readiness Formula').waitFor();
    const initialReadiness = await page
      .locator('text=/^\\d+%$/')
      .first()
      .textContent();
    await captureFull('07-skill-gaps.png');

    // Step 8 & 10: Generate learning roadmap & mark an activity completed
    await page.goto(`${baseUrl}/app/roadmap`, { waitUntil: 'networkidle' });
    await page.click('button:has-text("Generate")');
    await page.getByText('Completion Progress').waitFor({ timeout: 15000 });
    await page.locator('button:has-text("Mark Complete")').first().click();
    await page.getByText(/1 of \d+ activities done/).waitFor();
    await captureFull('08-roadmap.png');

    // Step 9: View project recommendations & generate personalized recommendations
    await page.goto(`${baseUrl}/app/projects`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Project Recommendations' }).waitFor();
    await page.click('button:has-text("Generate Gap-Targeted Projects")');
    await page.getByText(/Rule-Based|Gemini AI/i).first().waitFor({ timeout: 15000 });
    await captureFull('09-projects.png');

    // Verify Learning Resources page
    await page.goto(`${baseUrl}/app/resources`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Verified Learning Resources' }).waitFor();
    await captureFull('10-resources.png');

    // Step 11, 12, 13: Update skill proficiency & verify recalculated readiness + Dashboard updates
    await page.goto(`${baseUrl}/app/skills`, { waitUntil: 'networkidle' });
    await page.fill('#skill-name', 'Node.js & Express APIs');
    await page.selectOption('#skill-prof', '3');
    await page.click('button:has-text("Save Skill")');
    await page.getByText(/Skill proficiency saved to MySQL/i).waitFor();

    await page.goto(`${baseUrl}/app/dashboard`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Career Readiness Score' }).waitFor();
    await page.getByText('Full Stack Developer').first().waitFor();
    const updatedReadiness = await page
      .locator('text=/^\\d+%$/')
      .first()
      .textContent();
    if (
      initialReadiness &&
      updatedReadiness &&
      Number.parseInt(updatedReadiness, 10) <= Number.parseInt(initialReadiness, 10)
    ) {
      throw new Error(
        `Expected readiness to increase after adding Node.js Lv 3: before=${initialReadiness}, after=${updatedReadiness}`
      );
    }
    await captureFull('04-dashboard.png');

    // Progress tracking page
    await page.goto(`${baseUrl}/app/progress`, { waitUntil: 'networkidle' });
    await page.getByText('Readiness & Skill Coverage Over Time').waitFor();
    await captureFull('11-progress.png');

    // Profile management page
    await page.goto(`${baseUrl}/app/profile`, { waitUntil: 'networkidle' });
    await page.getByText('Profile Settings').waitFor();
    await page.click('button:has-text("Save Changes")');
    await page.getByText('Profile saved to MySQL successfully.').waitFor();

    // Step 14, 15, 16: Log out, log in again, verify persistence
    await page.click('button:has-text("Sign out")');
    await page.waitForURL('**/login');
    await page.fill('#email', email);
    await page.fill('#password', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/app/dashboard');
    await page.getByText('Karthik Subramanian').first().waitFor();
    if (updatedReadiness) {
      await page.getByText(updatedReadiness).first().waitFor();
    }

    // Step 17: Log out & verify protected route rejects unauthenticated user
    await page.click('button:has-text("Sign out")');
    await page.waitForURL('**/login');
    await page.goto(`${baseUrl}/app/dashboard`, { waitUntil: 'networkidle' });
    await page.waitForURL('**/login');

    // Cross-user ownership check + unauthenticated API rejection check
    const unauthRes = await fetch(`${apiUrl}/api/analysis/dashboard`);
    if (unauthRes.status !== 401) {
      throw new Error(`Expected 401 on unauthenticated dashboard API, got ${unauthRes.status}`);
    }

    const loginA = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then((r) => r.json());
    const skillsA = await fetch(`${apiUrl}/api/skills`, {
      headers: { Authorization: `Bearer ${loginA.token}` }
    }).then((r) => r.json());
    const targetSkillId = skillsA.skills[0].id;

    const userBEmail = `e2e_other_${Date.now()}@skilllens.ai`;
    const regB = await fetch(`${apiUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: userBEmail,
        password: 'Password123!',
        fullName: 'Other User'
      })
    }).then((r) => r.json());

    const forbiddenPatch = await fetch(`${apiUrl}/api/skills/${targetSkillId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regB.token}`
      },
      body: JSON.stringify({ proficiency: 4 })
    });
    if (forbiddenPatch.status !== 403) {
      throw new Error(`Expected 403 for cross-user skill edit, got ${forbiddenPatch.status}`);
    }

    console.log(
      `Readiness progression verified in live MySQL: ${initialReadiness} -> ${updatedReadiness}`
    );
  }

  if (pageErrors.length > 0 || apiFailures.length > 0) {
    throw new Error(
      `Runtime errors detected: pageErrors=${JSON.stringify(pageErrors)}, apiFailures=${JSON.stringify(apiFailures)}`
    );
  }
  console.log(
    `E2E verification passed (fullMode=${fullMode}, consoleErrors=${consoleErrors.length}). Screenshots saved in docs/screenshots/.`
  );
} finally {
  await browser.close();
}
