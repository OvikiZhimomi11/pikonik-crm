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
  PanelLeftClose,
  Settings,
  Users,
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

export function Sidebar({ collapsed = false, mobileOpen, onCloseMobile }) {
  const {
    state,
    isPortal,
    openClientPortal,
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
    setActiveNav(id);
    onCloseMobile?.();
  };

  const sidebarBody = (isCollapsed = false) => (
    <div className="flex h-full flex-col bg-card">
      <div
        className={cn(
          "flex items-start justify-between pb-5 pt-6",
          isCollapsed ? "justify-center px-3" : "px-6",
        )}
      >
        <button
          type="button"
          onClick={() => handleNavClick("dashboard")}
          aria-label={isCollapsed ? "Pikonik dashboard" : undefined}
          title={isCollapsed ? "Pikonik dashboard" : undefined}
          className={cn(
            "rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            isCollapsed && "inline-flex h-9 w-9 items-center justify-center",
          )}
        >
          <span
            className={cn(
              "flex items-center gap-2 font-display text-2xl font-medium leading-none tracking-tight text-foreground",
              isCollapsed && "justify-center",
            )}
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-gold" aria-hidden="true" />
          <span className={cn(isCollapsed && "sr-only")}>Pikonik CRM</span>
          </span>
          <span
            className={cn(
              "mt-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-bronze",
              isCollapsed && "sr-only",
            )}
          >
          </span>
        </button>
        {onCloseMobile && !isCollapsed ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            title="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Primary navigation */}
      <nav
        className={cn("flex-1 space-y-1 overflow-y-auto", isCollapsed ? "px-2" : "px-3")}
        aria-label="Main navigation"
      >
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
              aria-label={isCollapsed ? item.label : undefined}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "flex w-full items-center rounded-lg py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isCollapsed ? "justify-center px-2" : "justify-between gap-3 px-3",
                active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <span className={cn("flex min-w-0 items-center gap-3", isCollapsed && "gap-0")}>
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-brand-bronze" : "text-muted-foreground/80",
                  )}
                />
                <span className={cn("truncate", isCollapsed && "sr-only")}>{item.label}</span>
              </span>
              {count !== null && count > 0 ? (
                <span
                  className={cn(
                    "shrink-0 text-xs font-medium tabular-nums text-muted-foreground",
                    isCollapsed && "sr-only",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom zone: Client Portal link & internal role switcher */}
      <div className={cn("space-y-3 border-t border-border", isCollapsed ? "p-2" : "p-3")}>
        <button
          type="button"
          onClick={() => {
            openClientPortal();
            onCloseMobile?.();
          }}
          aria-label={isCollapsed ? "Client portal" : undefined}
          title={isCollapsed ? "Client portal" : undefined}
          className={cn(
            "flex w-full items-center rounded-lg py-2 text-left text-sm font-medium transition-colors",
            isCollapsed ? "justify-center px-2" : "gap-3 px-3",
            isPortal
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
          )}
        >
          <ExternalLink
            className={cn(
              "h-4 w-4 shrink-0",
              isPortal ? "text-brand-bronze" : "",
            )}
          />
          <span className={cn("truncate", isCollapsed && "sr-only")}>Client portal</span>
        </button>

        {/* Compact internal role switcher */}
        <div className={cn("px-1", isCollapsed && "hidden")}>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-0.5">
            {[
              { id: "admin", label: "Admin" },
              { id: "employee", label: "Team" },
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

        <div
          className={cn(
            "flex items-center rounded-lg bg-secondary/50 py-2",
            isCollapsed ? "justify-center px-2" : "gap-2.5 px-2.5",
          )}
          title={isCollapsed ? activeEmployee.name : undefined}
        >
          <Avatar src={activeEmployee.avatar} name={activeEmployee.name} size="sm" />
          <div className={cn("min-w-0 flex-1", isCollapsed && "sr-only")}>
            <p className="truncate text-xs font-medium text-foreground">
              {activeEmployee.name}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {state.role === "admin" ? "Owner / Admin" : activeEmployee.role}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-card transition-[width] duration-200 motion-reduce:transition-none lg:block",
          collapsed ? "w-[4.5rem]" : "w-60",
        )}
      >
        {sidebarBody(collapsed)}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 border-r border-border bg-card shadow-xl">
            {sidebarBody(false)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
