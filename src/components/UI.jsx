
import { useEffect, useId, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  Info,
  Check,
  AlertTriangle,
  Trash2,
  Pencil
} from 'lucide-react';

export function PageHeader({
  title,
  eyebrow,
  description,
  actions
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-brand-text">
            {eyebrow}
          </p>
        )}

        <h1>{title}</h1>

        {description && (
          <p className="prose-limit mt-2 text-sm text-muted">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className = ''
}) {
  return (
    <section className={`rounded-card border bg-surface p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-4">
        {title && (
          <div>
            <h2 className="text-base">{title}</h2>

            {description && (
              <p className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>
        )}

        {actions}
      </div>

      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'brand'
}) {
  return (
    <div className="card-lift rounded-card border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{label}</p>

          <p className="mt-2 text-2xl font-bold tracking-tight">
            {value}
          </p>

          {hint && (
            <p
              className={`mt-2 text-xs ${
                tone === 'danger'
                  ? 'text-danger'
                  : tone === 'warn'
                    ? 'text-warn'
                    : 'text-muted'
              }`}
            >
              {hint}
            </p>
          )}
        </div>

        {Icon && (
          <span
            className={`rounded-lg p-2 ${
              tone === 'danger'
                ? 'bg-danger-soft text-danger'
                : tone === 'warn'
                  ? 'bg-warn-soft text-warn'
                  : 'bg-brand-soft text-brand-text'
            }`}
          >
            <Icon size={20} />
          </span>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon = Info,
  title,
  message,
  action
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-card border border-dashed bg-surface px-6 py-10 text-center">
      <span className="mb-4 rounded-full bg-brand-soft p-3 text-brand-text">
        <Icon size={24} />
      </span>

      <h3>{title}</h3>

      <p className="mt-2 max-w-md text-sm text-muted">
        {message}
      </p>

      {action && (
        <div className="mt-5">
          {action}
        </div>
      )}
    </div>
  );
}

export function ProgressBar({
  value,
  status = 'ok',
  thin = false
}) {
  const width = Math.min(100, Math.max(0, value));

  return (
    <div
      className={
        thin
          ? 'h-1.5 overflow-hidden rounded-full bg-surface-2'
          : 'h-2.5 overflow-hidden rounded-full bg-surface-2'
      }
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        className={`h-full rounded-full transition-all ${
          status === 'over'
            ? 'bg-danger'
            : status === 'warn'
              ? 'bg-warn'
              : 'bg-good'
        }`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export function ScoreRing({
  score = 0,
  size = 132
}) {
  const color =
    score >= 75
      ? 'var(--good)'
      : score >= 50
        ? 'var(--warn)'
        : 'var(--danger)';

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="-rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth="8"
        />

        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${score * 2.639} 263.9`}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold">
          {score}
        </span>

        <span className="text-xs text-muted">
          / 100
        </span>
      </div>
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
  wide = false
}) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e) =>
      e.key === 'Escape' && onClose();

    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(e) =>
        e.target === e.currentTarget && onClose()
      }
    >
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-card border bg-surface p-5 shadow-2xl sm:p-6 ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={titleId}>{title}</h2>

          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onClose,
  confirmLabel = 'Delete'
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-muted">
        {message}
      </p>

      <div className="mt-6 flex justify-end gap-2">
        <button
          className="btn btn-ghost"
          onClick={onClose}
        >
          Cancel
        </button>

        <button
          className="btn btn-danger"
          onClick={onConfirm}
        >
          <Trash2 size={16} />
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Tabs({
  items,
  value,
  onChange
}) {
  return (
    <div
      role="tablist"
      className="flex gap-1 rounded-lg border bg-surface-2 p-1"
    >
      {items.map((item) => (
        <button
          key={item.id}
          role="tab"
          aria-selected={value === item.id}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${
            value === item.id
              ? 'bg-surface text-brand-text'
              : 'text-muted hover:text-ink'
          }`}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function MonthNav({
  month,
  onChange,
  label
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        className="icon-btn"
        aria-label="Previous month"
        onClick={() => onChange(-1)}
      >
        <ChevronLeft size={18} />
      </button>

      <span
        className="min-w-32 text-center text-sm font-semibold"
        aria-live="polite"
      >
        {label}
      </span>

      <button
        className="icon-btn"
        aria-label="Next month"
        onClick={() => onChange(1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  ...props
}) {
  const id = useId();

  return (
    <label
      className="block text-sm font-medium"
      htmlFor={id}
    >
      {label}

      <input
        id={id}
        className="mt-2 w-full"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${id}-error`
            : hint
              ? `${id}-hint`
              : undefined
        }
        {...props}
      />

      {hint && (
        <span
          id={`${id}-hint`}
          className="mt-1 block text-xs font-normal text-muted"
        >
          {hint}
        </span>
      )}

      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="mt-1 block text-xs font-normal text-danger"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export function SelectField({
  label,
  children,
  ...props
}) {
  const id = useId();

  return (
    <label
      className="block text-sm font-medium"
      htmlFor={id}
    >
      {label}

      <select
        id={id}
        className="mt-2 w-full"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export const Icons = {
  Plus,
  Check,
  AlertTriangle,
  Pencil,
  Trash2
};
