
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useTheme } from '../context/AppContext';
import { Moon, Sun } from 'lucide-react';

function Brand({ large = false }) {
  return (
    <span
      className={`flex items-center gap-2 ${
        large ? 'text-xl' : 'text-lg'
      } font-bold tracking-tight`}
    >
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>

      <span>
        Spend<span className="text-pink-text">Smart</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const { currentUser } = useAuth();
  const { theme, toggle } = useTheme();

  const nav = useNavigate();

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-canvas/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="SpendSmart home">
          <Brand />
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          <a
            href="/#features"
            className="transition hover:text-ink"
          >
            Features
          </a>

          <a
            href="/#how"
            className="transition hover:text-ink"
          >
            How it works
          </a>

          <a
            href="/#faq"
            className="transition hover:text-ink"
          >
            FAQ
          </a>

          <Link
            to="/about"
            className="transition hover:text-ink"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            className="icon-btn"
            aria-label="Toggle theme"
            onClick={toggle}
          >
            {theme === 'dark' ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </button>

          {currentUser ? (
            <button
              className="btn btn-primary"
              onClick={() => nav('/dashboard')}
            >
              Open app
            </button>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/auth">
                Log in
              </Link>

              <Link
                className="btn btn-primary hidden sm:inline-flex"
                to="/auth"
                state={{ mode: 'register' }}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-12 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Link to="/" aria-label="SpendSmart home">
            <Brand />
          </Link>

          <p className="mt-2 max-w-xs leading-6">
            Personal spending and shared costs, made legible.
          </p>
        </div>

        <div className="flex gap-5">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/auth">Login</Link>
        </div>

        <p>© {new Date().getFullYear()} SpendSmart</p>
      </div>
    </footer>
  );
}
