import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  FolderGit2,
  Layers,
  Map,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp
} from 'lucide-react';
import { ReadinessGauge } from '@/components/ReadinessGauge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const SAMPLE_PREVIEW_SKILLS = [
  { name: 'React & Component Architecture', current: 3, required: 4, weight: 22 },
  { name: 'TypeScript / JavaScript', current: 3, required: 3, weight: 18 },
  { name: 'Node.js & Express APIs', current: 2, required: 3, weight: 18 },
  { name: 'SQL & Prisma ORM', current: 1, required: 3, weight: 15 }
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              SkillLensAI
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#overview" className="hover:text-slate-900">
              Overview
            </a>
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900">
              How It Works
            </a>
            <a href="#preview" className="hover:text-slate-900">
              Readiness Preview
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" asChild>
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link to="/register">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="default" className="px-3 py-1 text-xs">
              Intelligent Career Guidance & Skill Gap Analysis
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
              See your skill gaps.{' '}
              <span className="text-violet-600">Build your career.</span>
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              SkillLensAI evaluates your technical proficiency on a structured 0–4
              scale against real engineering role benchmarks, computes a transparent
              weighted readiness score, and builds a personalized roadmap backed by
              verified resources and gap-closing projects.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild>
                <Link to="/register">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">Sign In to Workspace</Link>
              </Button>
            </div>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                4 Core Engineering Role Benchmarks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Deterministic Weighted Scoring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Gemini AI + Rule-Based Roadmap Engine
              </span>
            </div>
          </div>

          {/* Interactive-style Career Readiness Preview Card */}
          <div id="preview" className="lg:col-span-5">
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                      Sample Readiness Model
                    </p>
                    <CardTitle className="mt-0.5 text-lg">
                      Full Stack Developer Benchmark
                    </CardTitle>
                  </div>
                  <Badge variant="blue">Preview</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-5 space-y-5">
                <div className="flex items-center gap-5">
                  <ReadinessGauge score={71} size={120} label="Role Alignment" />
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p className="font-semibold text-slate-900">
                      Weighted Formula Preview
                    </p>
                    <p>
                      Completion = min(Current / Required, 1) × 100, weighted by skill
                      importance.
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Educational alignment metric — not a hiring probability.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {SAMPLE_PREVIEW_SKILLS.map((skill) => {
                    const pct = Math.min(skill.current / skill.required, 1) * 100;
                    return (
                      <div key={skill.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">
                            {skill.name}
                          </span>
                          <span className="text-slate-500">
                            Lv {skill.current}/{skill.required} · Wt {skill.weight}
                          </span>
                        </div>
                        <Progress value={pct} />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Product Overview */}
      <section id="overview" className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Product Overview
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built for engineering students bridging classroom knowledge to industry roles
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Instead of vague career advice, SkillLensAI separates deterministic
              competency math from AI planning so every recommendation is grounded in
              your actual skill levels and persisted in MySQL.
            </p>
          </div>

          <div id="features" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: SlidersHorizontal,
                title: '0–4 Proficiency & Verification',
                desc: 'Track self-reported skills from Not Started (0) to Proficient (4) and earn Assessment-Verified badges through skill quizzes.'
              },
              {
                icon: BarChart3,
                title: 'Explainable Skill Gap Engine',
                desc: 'Compare current vs. required levels, see skill importance weights, gap severity, and exact readiness gain per skill.'
              },
              {
                icon: Map,
                title: 'AI & Rule-Based Roadmaps',
                desc: 'Generate phased learning plans with Gemini AI and automatic deterministic fallback when offline or unconfigured.'
              },
              {
                icon: FolderGit2,
                title: 'Gap-Targeted Projects',
                desc: 'Discover practical build projects ranked by how many of your missing skills they cover.'
              },
              {
                icon: ShieldCheck,
                title: 'Verified Learning Resources',
                desc: 'Direct links to official documentation and trusted engineering platforms—no broken or invented URLs.'
              },
              {
                icon: TrendingUp,
                title: 'Live Progress Tracking',
                desc: 'Complete roadmap activities and raise skill levels to recalculate readiness and chart improvement over time.'
              }
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="border-slate-200/80">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {feature.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
            How It Works
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Four steps from self-assessment to career readiness
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Create Profile & Pick Role',
              desc: 'Complete onboarding with your education, projects, and target role (Software Engineer, Full Stack, Data Analyst, or AI/ML Engineer).'
            },
            {
              step: '02',
              title: 'Assess & Verify Skills',
              desc: 'Rate your current skills on the 0–4 scale and pass short quizzes to verify proficiency.'
            },
            {
              step: '03',
              title: 'Inspect Weighted Gaps',
              desc: 'Review your readiness score formula, missing skills, strengths, and prioritized next actions.'
            },
            {
              step: '04',
              title: 'Execute Your Roadmap',
              desc: 'Follow phased activities, build gap-closing projects, and watch your readiness score climb.'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-600">
                <Layers className="h-3.5 w-3.5" />
                STEP {item.step}
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Compass className="h-4 w-4 text-violet-600" />
            <span>SkillLensAI — See your skill gaps. Build your career.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-slate-900">
              Login
            </Link>
            <Link to="/register" className="hover:text-slate-900">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
