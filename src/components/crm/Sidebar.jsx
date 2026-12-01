import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { Avatar } from "@/components/crm/SharedUI";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "dashboard", label: "Today", icon: LayoutDashboard },
  { id: "clients", label: "Clients", icon: Building2 },
  { id: "grievances", label: "Grievances", icon: MessageSquare },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "onboarding", label: "Onboarding", icon: ClipboardCheck },
  { id: "sessions", label: "Sessions", icon: MapPin },
  { id: "team", label: "Team", icon: Users },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({ mobileOpen, onCloseMobile }) {
  const {
    state,
    activeNav,
    setActiveNav,
    setRole,
    setActiveEmployeeId,
  } = useCRM();

  const openGrievanceCount = state.grievances.filter(
    (g) => g.status !== "Resolved" && g.status !== "Closed",
  ).length;
  const pendingRequestCount = state.appointments.filter(
    (a) => a.status === "Requested" || a.status === "Under Review",
  ).length;

  const activeEmployee =
    state.role === "admin"
      ? state.team[0]
      : state.team.find((m) => m.id === state.activeEmployeeId) || state.team[1];

  const handleNavClick = (id) => {
    if (state.role === "customer" && id !== "portal") {
      setRole("admin");
    }
    setActiveNav(id);
    onCloseMobile?.();
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-card">
      {/* Brand header matching template screenshot */}
      <div className="flex items-start justify-between px-6 pb-5 pt-6">
        <button
          type="button"
          onClick={() => handleNavClick("dashboard")}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="flex items-center gap-2 font-display text-2xl font-medium leading-none tracking-tight text-foreground">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-gold" aria-hidden="true" />
            Pikonik
          </span>
          <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-bronze">
            Client CRM
          </span>
        </button>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Primary navigation */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id && state.role !== "customer";
          const count =
            item.id === "grievances"
              ? openGrievanceCount
              : item.id === "onboarding"
                ? pendingRequestCount
                : null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-brand-bronze" : "text-muted-foreground/80",
                  )}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && count > 0 ? (
                <span className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom zone: Customer Portal & Role Switcher */}
      <div className="space-y-3 border-t border-border p-3">
        <button
          type="button"
          onClick={() => {
            setRole("customer");
            setActiveNav("portal");
            onCloseMobile?.();
          }}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
            state.role === "customer" || activeNav === "portal"
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
          )}
        >
          <ExternalLink
            className={cn(
              "h-4 w-4 shrink-0",
              state.role === "customer" || activeNav === "portal" ? "text-brand-bronze" : "",
            )}
          />
          <span className="truncate">Request portal</span>
        </button>

        {/* Compact role switcher */}
        <div className="px-1">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-0.5">
            {[
              { id: "admin", label: "Admin" },
              { id: "employee", label: "Team" },
              { id: "customer", label: "Client" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRole(item.id);
                  onCloseMobile?.();
                }}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors",
                  state.role === item.id
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {state.role === "employee" ? (
            <select
              aria-label="Select active employee"
              value={state.activeEmployeeId}
              onChange={(e) => setActiveEmployeeId(e.target.value)}
              className="mt-2 w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
            >
              {state.team
                .filter((m) => m.accessRole !== "Admin")
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
          ) : null}
        </div>

        {state.role !== "customer" ? (
          <div className="flex items-center gap-2.5 rounded-lg bg-secondary/50 px-2.5 py-2">
            <Avatar src={activeEmployee.avatar} name={activeEmployee.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">
                {activeEmployee.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {state.role === "admin" ? "Owner / Admin" : activeEmployee.role}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-card lg:block">
        {sidebarBody}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 border-r border-border bg-card shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      ) : null}
    </>
  );
}
