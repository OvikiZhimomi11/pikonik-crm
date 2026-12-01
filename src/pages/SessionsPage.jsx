import { useMemo, useState } from "react";
import { MapPin, Plus, Search, Video } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { APPOINTMENT_STATUSES } from "@/data/sampleData";
import {
  Avatar,
  EmptyState,
  ModeIndicator,
  PageHeader,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { SessionDetailDrawer } from "@/components/crm/DetailDrawers";
import { Button } from "@/components/ui/button";

export function SessionsPage() {
  const { state, openModal, updateAppointment, getEmployee } = useCRM();
  const [modeTab, setModeTab] = useState("All"); // "All" | "Online" | "Physical"
  const [statusFilter, setStatusFilter] = useState("Upcoming");
  const [search, setSearch] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.appointments
      .filter((a) => {
        if (modeTab !== "All" && a.assistanceType !== modeTab) return false;
        if (statusFilter === "Upcoming") {
          if (a.status === "Completed" || a.status === "Cancelled") return false;
        } else if (statusFilter !== "All" && a.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return (
          a.businessName.toLowerCase().includes(q) ||
          a.purpose.toLowerCase().includes(q) ||
          a.address.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q)
        );
      })
      .slice()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [state.appointments, modeTab, statusFilter, search]);

  const onlineCount = state.appointments.filter(
    (a) => a.assistanceType === "Online" && a.status !== "Cancelled",
  ).length;
  const physicalCount = state.appointments.filter(
    (a) => a.assistanceType === "Physical" && a.status !== "Cancelled",
  ).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Field & online ops"
        title="Sessions & Field Visits"
        subtitle={`Coordinate remote Google Meet consultations (${onlineCount}) and physical on-site visits (${physicalCount}).`}
      >
        <Button className="h-10 rounded-full px-5 text-xs" onClick={() => openModal("schedule-session")}>
          <Plus className="h-4 w-4" />
          New session
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedTabs
            value={modeTab}
            onChange={setModeTab}
            options={[
              { value: "All", label: "All Sessions" },
              { value: "Online", label: "Online Calls" },
              { value: "Physical", label: "Physical Field Visits" },
            ]}
          />
          <select
            aria-label="Filter by session status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="Upcoming">Active &amp; Upcoming</option>
            <option value="All">All Statuses</option>
            {APPOINTMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search business, address, purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-border bg-card py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
          />
        </div>
      </div>

      {/* Sessions Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        {filtered.length === 0 ? (
          <EmptyState
            icon={modeTab === "Physical" ? MapPin : Video}
            title="No matching sessions"
            description="Schedule a new online consultation or physical hardware setup visit."
            actionLabel="Schedule Session"
            onAction={() => openModal("schedule-session")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Client / Business</th>
                  <th className="px-4 py-3">Type &amp; Purpose</th>
                  <th className="px-4 py-3">Location / Meeting Link</th>
                  <th className="px-4 py-3">Assigned Employee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((apt) => {
                  const staff = getEmployee(apt.assignedEmployeeId);
                  return (
                    <tr
                      key={apt.id}
                      onClick={() => setSelectedSessionId(apt.id)}
                      className="cursor-pointer transition-colors hover:bg-secondary/35"
                    >
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        <p className="font-bold text-foreground">{apt.date}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {apt.time} · {apt.durationMins}m
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-foreground">{apt.businessName}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {apt.contactPerson} · {apt.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <ModeIndicator type={apt.assistanceType} />
                        <p className="mt-1 text-foreground/85">{apt.purpose}</p>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="truncate text-foreground/85">
                          {apt.assistanceType === "Physical"
                            ? apt.address || apt.locationOrLink
                            : apt.locationOrLink}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{apt.sessionCategory}</p>
                      </td>
                      <td className="px-4 py-3">
                        {staff ? (
                          <span className="inline-flex items-center gap-2">
                            <Avatar src={staff.avatar} name={staff.name} size="sm" />
                            <span className="text-foreground whitespace-nowrap">{staff.name}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground/70">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={apt.status} />
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {apt.status === "Requested" || apt.status === "Under Review" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateAppointment(apt.id, { status: "Confirmed" })
                            }
                          >
                            Confirm
                          </Button>
                        ) : apt.status !== "Completed" && apt.status !== "Cancelled" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateAppointment(apt.id, { status: "Completed" })
                            }
                          >
                            Complete
                          </Button>
                        ) : (
                          <span className="text-muted-foreground/70">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SessionDetailDrawer
        sessionId={selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
      />
    </div>
  );
}
