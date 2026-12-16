
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

import {
  Tabs,
  Field,
} from "../components/UI";

import {
  useAuth,
  useToast,
} from "../context/AppContext";

export default function Auth() {
  const {
    currentUser,
    login,
    register,
    startDemo,
  } = useAuth();

  const { toast } = useToast();

  const location = useLocation();
  const nav = useNavigate();

  const [mode, setMode] = useState(
    location.state?.mode === "register"
      ? "register"
      : "login"
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (currentUser) {
      nav(
        location.state?.from || "/dashboard",
        { replace: true }
      );
    }
  }, [currentUser, location.state, nav]);

  const update = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({
      ...f,
      [name]: value,
    }));

    setErrors((e) => ({
      ...e,
      [name]: "",
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};

    if (mode === "register" && !form.name.trim()) {
      next.name = "Name is required";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      next.email = "Enter a valid email";
    }

    if (!form.password) {
      next.password = "Password is required";
    }

    if (
      mode === "register" &&
      form.password.length < 6
    ) {
      next.password = "Use at least 6 characters";
    }

    if (
      mode === "register" &&
      form.password !== form.confirm
    ) {
      next.confirm = "Passwords must match";
    }

    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    const result =
      mode === "login"
        ? login(form.email, form.password)
        : register(form);

    if (result.error) {
      setErrors({
        email: result.error,
        password: result.error,
      });
      return;
    }

    toast(
      mode === "login"
        ? "Welcome back!"
        : "Account created"
    );

    nav(location.state?.from || "/dashboard");
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-[1100px] items-center justify-between px-4 py-6 sm:px-6">
        <Link
          to="/"
          className="text-lg font-bold"
        >
          Spend
          <span className="text-pink-text">
            Smart
          </span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-muted"
        >
          <ArrowLeft size={16} />
          Back home
        </Link>
      </header>

      <main className="mx-auto grid min-h-[75vh] max-w-[1100px] items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px]">
        <div className="hidden lg:block">
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-text">
            A clearer money habit
          </p>

          <h1 className="mt-4 max-w-xl text-5xl">
            Your financial picture, without the noise.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
            Create a local account or explore the full
            Goa Trip demo. No payment details. No server.
          </p>
        </div>

        <div className="rounded-card border bg-surface p-6 sm:p-8">
          <Tabs
            items={[
              { id: "login", label: "Login" },
              { id: "register", label: "Sign up" },
            ]}
            value={mode}
            onChange={(m) => {
              setMode(m);
              setErrors({});
            }}
          />

          <form
            onSubmit={submit}
            className="mt-7 space-y-4"
          >
            {mode === "register" && (
              <Field
                label="Full name"
                name="name"
                value={form.name}
                onChange={update}
                autoComplete="name"
                error={errors.name}
              />
            )}

            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={update}
              autoComplete="email"
              error={errors.email}
            />

            <label className="block text-sm font-medium">
              Password

              <div className="relative mt-2">
                <input
                  className="w-full pr-11"
                  name="password"
                  type={show ? "text" : "password"}
                  value={form.password}
                  onChange={update}
                  autoComplete={
                    mode === "login"
                      ? "current-password"
                      : "new-password"
                  }
                  aria-invalid={Boolean(errors.password)}
                />

                <button
                  type="button"
                  className="icon-btn absolute right-1 top-1 border-0"
                  aria-label={
                    show
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() => setShow((v) => !v)}
                >
                  {show ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>

              {errors.password && (
                <span
                  role="alert"
                  className="mt-1 block text-xs text-danger"
                >
                  {errors.password}
                </span>
              )}
            </label>

            {mode === "register" && (
              <Field
                label="Confirm password"
                name="confirm"
                type="password"
                value={form.confirm}
                onChange={update}
                autoComplete="new-password"
                error={errors.confirm}
              />
            )}

            {mode === "login" && (
              <div className="flex items-center justify-between text-xs text-muted">
                <label className="flex items-center gap-2">
                  <input type="checkbox" />
                  Remember me
                </label>

                <button
                  type="button"
                  className="text-brand-text"
                  onClick={() =>
                    toast(
                      "Password reset is not available in the demo.",
                      "error"
                    )
                  }
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              className="btn btn-primary w-full"
              type="submit"
            >
              {mode === "login"
                ? "Log in"
                : "Create account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            className="btn btn-ghost w-full"
            onClick={() => {
              startDemo();
              toast("Demo account ready");
              nav("/dashboard");
            }}
          >
            Explore demo account
          </button>

          <p className="mt-5 text-center text-xs leading-5 text-muted">
            Demo auth only. Passwords are stored unhashed
            in this browser. Never reuse a real password.
          </p>
        </div>
      </main>
    </div>
  );
}
