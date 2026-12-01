import { useMemo, useState } from "react";
import { Calendar, Camera, Mail, MapPin, Pencil, Phone, Plus, Search, Users } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { TEAM_AVAILABILITY_STATUSES } from "@/data/sampleData";
import {
  Avatar,
  EmptyState,
  PageHeader,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

export function TeamPage() {
  const { state, openModal, updateTeamMember } = useCRM();
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");

  const filteredTeam = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.team.filter((member) => {
      if (availabilityFilter !== "All" && member.employmentStatus !== availabilityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        (member.workLocation || "").toLowerCase().includes(q) ||
        (member.phone || "").toLowerCase().includes(q) ||
        (member.email || "").toLowerCase().includes(q) ||
        (member.responsibilities || []).some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [state.team, search, availabilityFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations team"
        title="Team"
        subtitle="Recruit team members, assign roles, update availability, and balance support workload."
      >
        <Button
          className="h-10 rounded-full px-5 text-xs shadow-sm whitespace-nowrap shrink-0"
          onClick={() => openModal("add-team-member")}
        >
          <Plus className="h-4 w-4" />
          Add New
        </Button>
      </PageHeader>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs
            value={availabilityFilter}
            onChange={setAvailabilityFilter}
            options={["All", ...TEAM_AVAILABILITY_STATUSES]}
          />
          <span className="text-xs text-muted-foreground tabular-nums">
            Showing {filteredTeam.length} of {state.team.length}{" "}
            {state.team.length === 1 ? "member" : "members"}
          </span>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, role, location, phone, email, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
          />
        </div>
      </div>

      {filteredTeam.length === 0 ? (
        <div className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
          <EmptyState
            icon={Users}
            title="No matching team members"
            description="Try adjusting your search or availability filter, or recruit a new member to the team."
            actionLabel="Add New"
            onAction={() => openModal("add-team-member")}
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTeam.map((member) => {
            const assignedClients = state.clients.filter(
              (c) => c.assignedEmployeeId === member.id,
            ).length;
            const upcomingSessions = state.appointments.filter(
              (a) =>
                a.assignedEmployeeId === member.id &&
                a.status !== "Completed" &&
                a.status !== "Cancelled",
            ).length;
            const pendingTasks = state.tasks.filter(
              (t) => t.assignedEmployeeId === member.id && t.status !== "Completed",
            ).length;

            return (
              <div
                key={member.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          openModal("edit-team-member", { employeeId: member.id })
                        }
                        title={`Change ${member.name}'s profile picture or details`}
                        aria-label={`Change ${member.name}'s profile picture`}
                        className="group relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                      >
                        <Avatar src={member.avatar} name={member.name} size="lg" />
                        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-stone-900/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <Camera className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </button>
                      <div className="min-w-0">
                        <h2 className="truncate font-heading text-sm font-semibold text-foreground">
                          {member.name}
                        </h2>
                        <p className="truncate text-xs text-muted-foreground">{member.role}</p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground/80">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{member.workLocation}</span>
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={member.employmentStatus} />
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-foreground/85">
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="tabular-nums">{member.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{member.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate text-muted-foreground">
                        {member.availabilitySchedule || "Mon–Sat · 09:30 – 18:30"}
                      </span>
                    </p>
                  </div>

                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Assigned Responsibilities
                    </p>
                    <p className="mt-1 text-xs text-foreground/85 leading-relaxed">
                      {(member.responsibilities || []).join(" · ")}
                    </p>
                    {member.notes ? (
                      <p className="mt-1.5 text-[11px] text-muted-foreground italic">
                        {member.notes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-border pt-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-secondary/70 py-2">
                      <p className="font-heading text-sm font-semibold text-foreground tabular-nums">
                        {assignedClients}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Clients</p>
                    </div>
                    <div className="rounded-lg bg-secondary/70 py-2">
                      <p className="font-heading text-sm font-semibold text-foreground tabular-nums">
                        {upcomingSessions}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Sessions</p>
                    </div>
                    <div className="rounded-lg bg-secondary/70 py-2">
                      <p className="font-heading text-sm font-semibold text-foreground tabular-nums">
                        {pendingTasks}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Tasks</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="flex min-w-0 flex-1 items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="shrink-0 font-medium">Availability</span>
                      <select
                        aria-label={`Availability for ${member.name}`}
                        value={member.employmentStatus}
                        onChange={(e) =>
                          updateTeamMember(member.id, {
                            employmentStatus: e.target.value,
                          })
                        }
                        className="w-full min-w-0 rounded-md border border-border bg-card px-2 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
                      >
                        {TEAM_AVAILABILITY_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 rounded-full px-3 text-xs whitespace-nowrap"
                      onClick={() =>
                        openModal("edit-team-member", { employeeId: member.id })
                      }
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
