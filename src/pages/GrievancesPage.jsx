import { useMemo, useState } from "react";
import { MessageSquareWarning, Plus, Search } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  GRIEVANCE_STATUSES,
  ISSUE_CATEGORIES,
  PRIORITY_LEVELS,
} from "@/data/sampleData";
import {
  Avatar,
  EmptyState,
  PageHeader,
  PriorityText,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { GrievanceDetailDrawer } from "@/components/crm/DetailDrawers";
import { Button } from "@/components/ui/button";

export function GrievancesPage() {
  const { state, openModal, getEmployee } = useCRM();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [onlyMine, setOnlyMine] = useState(state.role === "employee");
  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.grievances.filter((g) => {
      if (statusFilter === "Open") {
        if (g.status === "Resolved" || g.status === "Closed") return false;
      } else if (statusFilter !== "All" && g.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "All" && g.category !== categoryFilter) return false;
      if (priorityFilter !== "All" && g.priority !== priorityFilter) return false;
      if (onlyMine && state.role === "employee" && g.assignedEmployeeId !== state.activeEmployeeId) {
        return false;
      }
      if (!q) return true;
      return (
        g.id.toLowerCase().includes(q) ||
        (g.topic || "").toLowerCase().includes(q) ||
        g.businessName.toLowerCase().includes(q) ||
        g.subject.toLowerCase().includes(q) ||
        (g.description || "").toLowerCase().includes(q) ||
        (g.observation || "").toLowerCase().includes(q) ||
        (g.loggedBy || "").toLowerCase().includes(q) ||
        (g.analyst || "").toLowerCase().includes(q) ||
        (g.engineer || "").toLowerCase().includes(q) ||
        (g.developerRemarks || "").toLowerCase().includes(q) ||
        g.contactName.toLowerCase().includes(q)
      );
    });
  }, [
    state.grievances,
    search,
    statusFilter,
    categoryFilter,
    priorityFilter,
    onlyMine,
    state.role,
    state.activeEmployeeId,
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Support queue"
        title="Grievances"
        subtitle="Review customer issues first, then resolve remotely or explicitly schedule an online call or field visit."
      >
        <Button className="h-10 rounded-full px-5 text-xs" onClick={() => openModal("create-grievance")}>
          <Plus className="h-4 w-4" />
          New grievance
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs
            value={statusFilter}
            onChange={setStatusFilter}
            options={["All", "Open", ...GRIEVANCE_STATUSES]}
          />
          {state.role === "employee" ? (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="rounded border-border text-primary focus:ring-ring"
              />
              Assigned to me only
            </label>
          ) : (
            <span className="text-xs text-muted-foreground tabular-nums">
              {filtered.length} grievances
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search ticket, business, issue, logged by, engineer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by issue category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="All">All Issue Categories</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="All">All Priorities</option>
            {PRIORITY_LEVELS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        {filtered.length === 0 ? (
          <EmptyState
            icon={MessageSquareWarning}
            title="No grievances match these filters"
            description="Adjust the status tabs or log a new customer grievance."
            actionLabel="Log Grievance"
            onAction={() => openModal("create-grievance")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Ticket &amp; Issue</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Triage Decision</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((g) => {
                  const staff = getEmployee(g.assignedEmployeeId);
                  return (
                    <tr
                      key={g.id}
                      onClick={() => setSelectedId(g.id)}
                      className="cursor-pointer transition-colors hover:bg-secondary/35"
                    >
                      <td className="px-4 py-3 max-w-xs">
                        <p className="font-mono text-[11px] font-medium text-muted-foreground">
                          {g.id} · {g.createdAt}
                          {g.loggedBy ? ` · ${g.loggedBy}` : ""}
                        </p>
                        <p className="mt-0.5 truncate font-bold text-foreground">
                          {g.subject}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{g.businessName}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {g.topic && g.topic !== g.businessName ? g.topic : g.contactName}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-foreground/85 whitespace-nowrap">
                        {g.category}
                      </td>
                      <td className="px-4 py-3">
                        <PriorityText priority={g.priority} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {g.triageDecision}
                        {g.linkedAppointmentId ? (
                          <span className="ml-1.5 font-mono text-[11px] text-info">
                            ({g.linkedAppointmentId})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        {staff ? (
                          <span className="inline-flex items-center gap-2">
                            <Avatar src={staff.avatar} name={staff.name} size="sm" />
                            <span className="text-foreground whitespace-nowrap">{staff.name}</span>
                          </span>
                        ) : g.engineer || g.analyst ? (
                          <span className="text-foreground/85 whitespace-nowrap">
                            {g.engineer || g.analyst}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/70">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={g.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GrievanceDetailDrawer
        grievanceId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
