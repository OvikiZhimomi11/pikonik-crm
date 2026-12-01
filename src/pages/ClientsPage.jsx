import { useMemo, useState } from "react";
import { Building2, Plus, Search } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { BUSINESS_CATEGORIES, CLIENT_STATUSES } from "@/data/sampleData";
import {
  Avatar,
  EmptyState,
  PageHeader,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import {
  ClientDetailDrawer,
  GrievanceDetailDrawer,
  SessionDetailDrawer,
} from "@/components/crm/DetailDrawers";
import { Button } from "@/components/ui/button";

export function ClientsPage() {
  const { state, openModal, getEmployee } = useCRM();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [onlyWithGrievances, setOnlyWithGrievances] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [selectedGrievanceId, setSelectedGrievanceId] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  const openGrievancesByClient = useMemo(() => {
    const map = new Map();
    for (const client of state.clients) {
      const openList = state.grievances.filter(
        (g) =>
          (g.clientId === client.id || g.businessName === client.businessName) &&
          g.status !== "Resolved" &&
          g.status !== "Closed",
      );
      map.set(client.id, openList);
    }
    return map;
  }, [state.clients, state.grievances]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.clients.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (employeeFilter !== "All" && c.assignedEmployeeId !== employeeFilter) return false;
      if (onlyWithGrievances && (openGrievancesByClient.get(c.id)?.length || 0) === 0) {
        return false;
      }
      if (!q) return true;
      return (
        c.businessName.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [
    state.clients,
    search,
    statusFilter,
    categoryFilter,
    employeeFilter,
    onlyWithGrievances,
    openGrievancesByClient,
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Merchant directory"
        title="Clients"
        subtitle="Manage cafes, restaurants, salons, and retail businesses using Pikonik billing."
      >
        <Button className="h-10 rounded-full px-5 text-xs" onClick={() => openModal("add-client")}>
          <Plus className="h-4 w-4" />
          Add client
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs
            value={statusFilter}
            onChange={setStatusFilter}
            options={["All", ...CLIENT_STATUSES]}
          />
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWithGrievances}
                onChange={(e) => setOnlyWithGrievances(e.target.checked)}
                className="rounded border-border text-primary focus:ring-brand-gold"
              />
              With open grievances
            </label>
            <span className="text-xs text-muted-foreground tabular-nums">
              Showing {filtered.length} of {state.clients.length} clients
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search business, owner, phone, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="All">All Business Categories</option>
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by assigned employee"
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="All">All Account Owners</option>
            {state.team.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No matching clients"
            description="Adjust your search or status filter, or add a new Pikonik client business."
            actionLabel="Add Client"
            onAction={() => openModal("add-client")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Category &amp; Location</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Open Grievances</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Onboarded</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((client) => {
                  const owner = getEmployee(client.assignedEmployeeId);
                  const openList = openGrievancesByClient.get(client.id) || [];
                  const hasHighPriority = openList.some((g) => g.priority === "High");
                  return (
                    <tr
                      key={client.id}
                      onClick={() => setSelectedClientId(client.id)}
                      className="cursor-pointer transition-colors hover:bg-secondary/35"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-foreground">{client.businessName}</p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {client.outlets} {client.outlets === 1 ? "outlet" : "outlets"} ·{" "}
                          {client.monthlyVolume}/mo
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{client.ownerName}</p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">{client.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-foreground">{client.category}</p>
                        <p className="text-[11px] text-muted-foreground">{client.location}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                        {client.plan}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {openList.length > 0 ? (
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                              hasHighPriority
                                ? "bg-error-container text-error-container-on-container"
                                : "bg-warning-container text-warning-on-container"
                            }`}
                          >
                            {openList.length} open
                          </span>
                        ) : (
                          <span className="text-muted-foreground/70">Clear</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {owner ? (
                          <span className="inline-flex items-center gap-2">
                            <Avatar src={owner.avatar} name={owner.name} size="sm" />
                            <span className="text-foreground whitespace-nowrap">{owner.name}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground/70">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums whitespace-nowrap">
                        {client.onboardingDate}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={client.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ClientDetailDrawer
        clientId={selectedClientId}
        onClose={() => setSelectedClientId(null)}
        onSelectGrievance={(id) => setSelectedGrievanceId(id)}
        onSelectSession={(id) => setSelectedSessionId(id)}
      />
      <GrievanceDetailDrawer
        grievanceId={selectedGrievanceId}
        onClose={() => setSelectedGrievanceId(null)}
      />
      <SessionDetailDrawer
        sessionId={selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
      />
    </div>
  );
}
