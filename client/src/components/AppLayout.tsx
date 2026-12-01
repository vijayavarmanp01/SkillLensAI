import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  SlidersHorizontal,
  TrendingUp,
  UserCircle2,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/roles', label: 'Career Roles', icon: Briefcase },
  { to: '/app/skills', label: 'Skill Assessment', icon: SlidersHorizontal },
  { to: '/app/skill-gaps', label: 'Skill Gap Analysis', icon: BarChart3 },
  { to: '/app/roadmap', label: 'AI Learning Roadmap', icon: Map },
  { to: '/app/projects', label: 'Project Recommendations', icon: FolderGit2 },
  { to: '/app/resources', label: 'Learning Resources', icon: BookOpen },
  { to: '/app/progress', label: 'Progress Tracking', icon: TrendingUp },
  { to: '/app/profile', label: 'Profile', icon: UserCircle2 }
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/90">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
          <NavLink to="/app/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900">
                SkillLensAI
              </div>
              <div className="text-[11px] text-slate-500">
                Career Readiness Suite
              </div>
            </div>
          </NavLink>
          <button
            type="button"
            className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-violet-50 text-violet-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-100 p-4 space-y-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-slate-900">
              {user?.profile?.fullName || user?.email}
            </span>
            {user?.profile?.onboardingCompleted && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
          </div>
          <p className="truncate text-xs text-slate-500 mt-0.5">
            {user?.profile?.selectedRole?.title || 'No target role selected'}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start text-slate-700"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur px-4 sm:px-6 h-14">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium text-slate-500 hidden sm:inline">
              SkillLensAI · See your skill gaps. Build your career.
            </span>
          </div>
          <div className="flex items-center gap-2">
            {user?.profile?.selectedRole && (
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                Target: {user.profile.selectedRole.title}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
