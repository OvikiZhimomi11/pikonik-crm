import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { NAV_LABELS } from "@/data/sampleData";

export function TopBar({ onOpenMobile, onToggleSidebar, sidebarCollapsed }) {
  const { activeNav, currentDateLabel, currentTime, timeZone } = useCRM();

  const currentSection = NAV_LABELS[activeNav] || "Today / Dashboard";
  const sidebarToggleLabel = sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4 lg:h-12 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-secondary lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <span className="font-display text-lg leading-none text-foreground lg:hidden">
          Pikonik
        </span>
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarToggleLabel}
          aria-pressed={sidebarCollapsed}
          title={sidebarToggleLabel}
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:inline-flex"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <nav
          aria-label="Breadcrumb"
          className="hidden min-w-0 items-center gap-2 text-xs lg:flex"
        >
          <span className="text-muted-foreground whitespace-nowrap">Pikonik CRM</span>
          <span className="text-border" aria-hidden="true">
            /
          </span>
          <span className="truncate font-medium text-foreground">{currentSection}</span>
        </nav>
      </div>
      <div className="hidden text-right sm:block" aria-label={`Current time in ${timeZone}`}>
        <p className="text-[11px] font-medium text-foreground tabular-nums">{currentTime}</p>
        <p className="text-[10px] text-muted-foreground">{currentDateLabel} · {timeZone}</p>
      </div>
    </header>
  );
}
