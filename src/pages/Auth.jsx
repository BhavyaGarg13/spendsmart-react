
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "../components/ui.css";
import "./Auth.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function PasswordField({ label, value, onChange, error, name }) {
  const [show, setShow] = useState(false);

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>

      <div className="input-wrap">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={
            name === "password" ? "current-password" : "new-password"
          }
        />

        <button
          type="button"
          className="icon-btn"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function Auth() {
  const { user, login, register, startDemo } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [mode, setMode] = useState(
    location.state?.mode === "register" ? "register" : "login"
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    remember: true,
  });

  const [errors, setErrors] = useState({});

  if (user) return <Navigate to={redirectTo} replace />;

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({
      ...er,
      [field]: undefined,
      form: undefined,
    }));
  };

  function validate() {
    const er = {};

    if (mode === "register" && !form.name.trim()) {
      er.name = "Name is required";
    }

    if (!form.email.trim()) {
      er.email = "Email is required";
    } else if (!EMAIL_RE.test(form.email.trim())) {
      er.email = "Enter a valid email";
    }

    if (!form.password) {
      er.password = "Password is required";
    } else if (mode === "register" && form.password.length < 6) {
      er.password = "Use at least 6 characters";
    }

    if (mode === "register") {
      if (!form.confirm) {
        er.confirm = "Confirm your password";
      } else if (form.confirm !== form.password) {
        er.confirm = "Passwords do not match";
      }
    }

    return er;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const er = validate();
    setErrors(er);

    if (Object.keys(er).length) return;

    const email = form.email.trim();

    const result =
      mode === "login"
        ? login({ email, password: form.password })
        : register({
            name: form.name.trim(),
            email,
            password: form.password,
          });

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }

    toast(mode === "login" ? "Welcome back!" : "Account created");
    navigate(redirectTo, { replace: true });
  }

  function handleExploreDemo() {
    const result = startDemo();

    if (result && !result.ok) {
      setErrors({ form: result.error });
      return;
    }

    toast("Welcome to the SpendSmart demo!");
    navigate("/dashboard", { replace: true });
  }

  function switchMode(next) {
    setMode(next);
    setErrors({});
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          Spend<span>Smart</span>
        </div>

        <p className="muted auth-tagline">
          Know where your money goes. Always.
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            Login
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === "register" && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={set("name")}
                autoComplete="name"
                autoFocus
              />
              {errors.name && (
                <p className="field-error">{errors.name}</p>
              )}
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={set("email")}
              autoComplete="email"
              autoFocus={mode === "login"}
            />
            {errors.email && (
              <p className="field-error">{errors.email}</p>
            )}
          </div>

          <PasswordField
            name="password"
            label="Password"
            value={form.password}
            onChange={set("password")}
            error={errors.password}
          />

          {mode === "register" && (
            <PasswordField
              name="confirm"
              label="Confirm password"
              value={form.confirm}
              onChange={set("confirm")}
              error={errors.confirm}
            />
          )}

          {mode === "login" && (
            <div className="auth-row">
              <label className="check">
                <input
                  type="checkbox"
                  checked={form.remember}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      remember: e.target.checked,
                    }))
                  }
                />
                Remember me
              </label>

              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  toast("Password reset is not available in the demo", "error")
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          {errors.form && (
            <p className="field-error form-error">{errors.form}</p>
          )}

          <button type="submit" className="btn btn-primary auth-submit">
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <div className="auth-demo">
          <button
            type="button"
            className="btn auth-submit"
            onClick={handleExploreDemo}
          >
            Explore Demo
          </button>
        </div>
      </div>
    </div>
  );
}
