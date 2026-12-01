import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  PauseCircle,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  // Client statuses
  Active: "bg-success-container text-success-on-container border-success/20",
  Onboarding: "bg-warning-container text-warning-on-container border-warning/20",
  "At Risk": "bg-error-container text-error-container-on-container border-destructive/20",
  Paused: "bg-muted text-muted-foreground border-border",

  // Grievance statuses
  Pending: "bg-warning-container text-warning-on-container border-warning/20",
  New: "bg-info-container text-info-on-container border-info/20",
  "Under Review": "bg-warning-container text-warning-on-container border-warning/20",
  Assigned: "bg-secondary text-foreground border-border",
  "In Progress": "bg-warning-container text-warning-on-container border-warning/20",
  "Waiting for Customer": "bg-brand-secondary-container text-brand-on-secondary-container border-brand-bronze/20",
  Resolved: "bg-success-container text-success-on-container border-success/20",
  Closed: "bg-muted text-muted-foreground border-border",

  // Appointment / Onboarding statuses
  Requested: "bg-warning-container text-warning-on-container border-warning/20",
  Confirmed: "bg-success-container text-success-on-container border-success/20",
  Completed: "bg-secondary text-foreground border-border",
  Rescheduled: "bg-muted text-foreground/80 border-border",
  Cancelled: "bg-error-container text-error-container-on-container border-destructive/20",

  // Task statuses
  Todo: "bg-secondary text-foreground border-border",
  Blocked: "bg-error-container text-error-container-on-container border-destructive/20",

  // Employment & availability statuses
  Available: "bg-success-container text-success-on-container border-success/20",
  "On Field Visit": "bg-warning-container text-warning-on-container border-warning/20",
  Busy: "bg-error-container text-error-container-on-container border-destructive/20",
  Remote: "bg-info-container text-info-on-container border-info/20",
  "On Leave": "bg-muted text-muted-foreground border-border",
};

function statusIcon(status) {
  switch (status) {
    case "Active":
    case "Available":
    case "Confirmed":
    case "Resolved":
    case "Completed":
      return <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "At Risk":
    case "Blocked":
    case "Busy":
      return <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "Cancelled":
      return <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
    case "Paused":
    case "Closed":
    case "On Leave":
      return <PauseCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
    default:
      return <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
}

export function StatusBadge({ status, className }) {
  const style = STATUS_STYLES[status] || "bg-secondary text-foreground border-border";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0",
        style,
        className,
      )}
    >
      {statusIcon(status)}
      {status}
    </span>
  );
}

export function PriorityText({ priority }) {
  const color =
    priority === "Urgent"
      ? "text-destructive font-bold"
      : priority === "High"
        ? "text-warning font-bold"
        : priority === "Medium"
          ? "text-foreground font-medium"
          : "text-muted-foreground";
  return <span className={cn("text-xs whitespace-nowrap", color)}>{priority}</span>;
}

export function ModeIndicator({ type }) {
  const isPhysical = type === "Physical" || type === "Physical Visit";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0",
        isPhysical
          ? "border-warning/25 bg-warning-container text-warning-on-container"
          : "border-info/25 bg-info-container text-info-on-container",
      )}
    >
      {isPhysical ? (
        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <Video className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {isPhysical ? "On-site Visit" : "Online Call"}
    </span>
  );
}

export function Avatar({ src, name, size = "md", className }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = Boolean(src && failedSrc === src);
  const sizeClass =
    size === "sm"
      ? "h-7 w-7 text-[11px]"
      : size === "lg"
        ? "h-12 w-12 text-sm"
        : "h-9 w-9 text-xs";

  const initials = (name || "PK")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (!src || failed) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-foreground",
          sizeClass,
          className,
        )}
        aria-label={name}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn(
        "shrink-0 rounded-full object-cover border border-border bg-secondary",
        sizeClass,
        className,
      )}
    />
  );
}

export function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-bronze">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-foreground md:text-[34px] md:leading-[40px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2 shrink-0">{children}</div> : null}
    </div>
  );
}

export function KpiCard({ label, value, detail, icon: Icon, onClick }) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex flex-col justify-between rounded-xl border border-border bg-card p-5 text-left shadow-[0_1px_2px_rgba(33,26,24,0.04)] transition-colors",
        onClick &&
          "hover:border-brand-gold hover:bg-secondary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        {Icon ? <Icon className="h-4 w-4 text-brand-bronze/75 shrink-0" /> : null}
      </div>
      <span className="mt-3 font-display text-3xl font-medium tracking-tight text-foreground tabular-nums">
        {value}
      </span>
      {detail ? <span className="mt-1.5 text-xs text-muted-foreground tabular-nums">{detail}</span> : null}
    </Comp>
  );
}

export function SegmentedTabs({ options, value, onChange, className }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-lg bg-secondary p-1 overflow-x-auto max-w-full",
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const val = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        const active = value === val;
        return (
          <button
            key={val}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(val)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function SlideOver({ open, onClose, title, subtitle, widthClass = "max-w-xl", children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-stone-950/35 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 flex h-full w-full flex-col border-l border-border bg-card shadow-xl",
          widthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-medium text-foreground">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function ModalDialog({ open, onClose, title, subtitle, maxWidth = "max-w-lg", children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-stone-950/35"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 flex max-h-[90vh] w-full flex-col rounded-xl border border-border bg-card shadow-xl",
          maxWidth,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-medium text-foreground">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon ? (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary/60 text-muted-foreground">
          <Icon className="h-5 w-5" />
        </div>
      ) : null}
      <p className="font-display text-xl font-normal text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center rounded-full border border-border bg-card px-5 py-2 text-xs font-medium text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
