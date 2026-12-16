
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Menu,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Receipt,
  Wallet,
  Users,
  ArrowLeftRight,
  BarChart3,
  Sparkles,
  User,
  Info,
  StickyNote,
  X
} from 'lucide-react';
import { useAuth, useTheme } from '../context/AppContext';

const links = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/expenses', 'Expenses', Receipt],
  ['/budget', 'Budget', Wallet],
  ['/groups', 'Groups', Users],
  ['/settlement', 'Settlement', ArrowLeftRight],
  ['/analytics', 'Analytics', BarChart3],
  ['/ai-insights', 'AI Insights', Sparkles],
  ['/notes', 'Notes', StickyNote],
  ['/profile', 'Profile', User],
  ['/about', 'About', Info]
];

function Brand() {
  return (
    <div className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        Spend<span className="text-pink-text">Smart</span>
      </span>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);

  const { currentUser, logout } = useAuth();
  const { theme, toggle } = useTheme();

  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav('/auth');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b bg-canvas/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="icon-btn md:hidden"
              aria-label="Open navigation menu"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <Brand />
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:inline">
              {currentUser?.name}
            </span>

            <button
              className="icon-btn"
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              onClick={toggle}
            >
              {theme === 'dark' ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>

            <button
              className="icon-btn"
              aria-label="Log out"
              onClick={handleLogout}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <aside
          className={`fixed inset-y-0 left-0 z-70 w-72 transform border-r bg-surface p-4 pt-20 transition-transform md:sticky md:top-16 md:z-0 md:h-[calc(100vh-64px)] md:w-64 md:translate-x-0 md:border-b-0 md:pt-6 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-5 flex items-center justify-between md:hidden">
            <Brand />

            <button
              className="icon-btn"
              aria-label="Close navigation menu"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Primary navigation" className="space-y-1">
            {links.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-surface-2 text-brand-text before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-pink'
                      : 'text-muted hover:bg-surface-2 hover:text-ink'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 rounded-lg border bg-surface-2 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Local only
            </p>

            <p className="mt-2 text-xs leading-5 text-muted">
              Your data stays in this browser. The insight engine uses
              transparent rules, not machine learning.
            </p>
          </div>
        </aside>

        {open && (
          <button
            className="fixed inset-0 z-60 bg-black/60 md:hidden"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
          />
        )}

        <main
          id="main"
          className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
