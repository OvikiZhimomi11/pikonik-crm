import { Menu } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { NAV_LABELS } from "@/data/sampleData";
import { Button } from "@/components/ui/button";

export function TopBar({ onOpenMobile }) {
  const { state, activeNav, setRole } = useCRM();

  const currentSection =
    state.role === "customer" || activeNav === "portal"
      ? "Customer Request Portal"
      : NAV_LABELS[activeNav] || "Today / Dashboard";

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

      {state.role === "customer" ? (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setRole("admin")}
            className="rounded-full whitespace-nowrap"
          >
            Return to CRM
          </Button>
        </div>
      ) : null}
    </header>
  );
}
