import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Check,
  ClipboardCheck,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { TODAY_ISO } from "@/data/sampleData";
import {
  Avatar,
  KpiCard,
  ModeIndicator,
  PageHeader,
  PriorityText,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { GrievanceDetailDrawer, SessionDetailDrawer } from "@/components/crm/DetailDrawers";
import { Button } from "@/components/ui/button";

export function DashboardPage() {
  const { state, setActiveNav, openModal, updateTask, getEmployee } = useCRM();
  const [selectedGrievanceId, setSelectedGrievanceId] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  const isEmployeeView = state.role === "employee";
  const activeEmp = getEmployee(state.activeEmployeeId);

  const openGrievances = state.grievances.filter(
    (g) => g.status !== "Resolved" && g.status !== "Closed",
  );
  const pendingRequests = state.appointments.filter(
    (a) => a.status === "Requested" || a.status === "Under Review",
  );
  const upcomingAppointments = state.appointments.filter(
    (a) => a.date >= TODAY_ISO && a.status !== "Cancelled" && a.status !== "Completed",
  );
  const pendingOnboarding = state.onboarding.filter(
    (o) => o.status !== "Completed" && o.status !== "Cancelled",
  );
  const activeTeamCount = state.team.filter(
    (m) => m.employmentStatus !== "On Leave",
  ).length;

  const todaySessions = state.appointments
    .filter((a) => a.date === TODAY_ISO && a.status !== "Cancelled")
    .filter((a) => !isEmployeeView || a.assignedEmployeeId === state.activeEmployeeId)
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));

  const onsiteToday = todaySessions.filter((a) => a.assistanceType === "Physical").length;
  const nextUp = todaySessions.find((a) => a.status !== "Completed") || null;

  const visibleGrievances = (isEmployeeView
    ? openGrievances.filter((g) => g.assignedEmployeeId === state.activeEmployeeId)
    : openGrievances
  ).slice(0, 4);

  const pendingTasks = state.tasks
    .filter((t) => t.status !== "Completed")
    .filter((t) => !isEmployeeView || t.assignedEmployeeId === state.activeEmployeeId)
    .slice(0, 5);

  const recentClientTickets = state.grievances
    .filter((g) => g.clientId || (g.businessName && g.businessName !== "PIKONIK Product"))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Editorial Page Header matching template screenshot */}
      <PageHeader
        eyebrow="Tuesday 1 December"
        title={isEmployeeView && activeEmp ? `Today for ${activeEmp.name.split(" ")[0]}` : "Today at Pikonik"}
        subtitle={`${todaySessions.length} sessions scheduled${
          nextUp ? ` · next at ${nextUp.time}` : ""
        }`}
      >
        <Button
          variant="outline"
          className="h-10 rounded-full bg-card px-4 text-xs"
          onClick={() => openModal("add-client")}
        >
          Add client
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full bg-card px-4 text-xs"
          onClick={() => openModal("create-grievance")}
        >
          Log grievance
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full bg-card px-4 text-xs"
          onClick={() => openModal("create-task")}
        >
          Assign task
        </Button>
        <Button
          className="h-10 rounded-full px-5 text-xs shadow-sm"
          onClick={() => openModal("schedule-session")}
        >
          <Plus className="h-4 w-4" />
          New session
        </Button>
      </PageHeader>

      {/* Top 4 Primary KPI Cards matching template screenshot + 2 operational cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <KpiCard
          label="Active clients"
          value={state.clients.filter((c) => c.status === "Active").length}
          detail={`${state.clients.filter((c) => c.status === "Onboarding").length} in onboarding · ${state.clients.length} total`}
          icon={Building2}
          onClick={() => setActiveNav("clients")}
        />
        <KpiCard
          label="Open grievances"
          value={openGrievances.length}
          detail={`${openGrievances.filter((g) => g.priority === "Urgent" || g.priority === "High").length} high priority`}
          icon={AlertTriangle}
          onClick={() => setActiveNav("grievances")}
        />
        <KpiCard
          label="Sessions today"
          value={todaySessions.length}
          detail={`${upcomingAppointments.length} upcoming total`}
          icon={CalendarDays}
          onClick={() => setActiveNav("calendar")}
        />
        <KpiCard
          label="On-site today"
          value={onsiteToday}
          detail={`${pendingRequests.length} pending requests`}
          icon={MapPin}
          onClick={() => setActiveNav("sessions")}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <KpiCard
          label="Pending onboarding"
          value={pendingOnboarding.length}
          detail="New businesses awaiting setup or sign-off"
          icon={ClipboardCheck}
          onClick={() => setActiveNav("onboarding")}
        />
        <KpiCard
          label="Active team members"
          value={activeTeamCount}
          detail={`${state.team.length} total team specialists`}
          icon={Users}
          onClick={() => setActiveNav("team")}
        />
      </div>

      {/* Main asymmetric 2-column grid matching screenshot */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Left Column */}
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Today&apos;s sessions
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav("calendar")}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                Open calendar
              </button>
            </div>

            {todaySessions.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <p className="font-display text-2xl text-foreground">Nothing booked yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Share the client portal or add a session yourself.
                </p>
                <Button
                  variant="outline"
                  className="mt-5 h-10 rounded-full bg-card px-5"
                  onClick={() => openModal("schedule-session")}
                >
                  Add a session
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {todaySessions.map((apt) => {
                  const staff = getEmployee(apt.assignedEmployeeId);
                  return (
                    <li key={apt.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedSessionId(apt.id)}
                        className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-secondary/50"
                      >
                        <span className="w-14 shrink-0 font-mono text-[13px] tabular-nums text-muted-foreground">
                          {apt.time}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {apt.purpose}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {apt.businessName} · {staff?.name || "Unassigned"}
                          </span>
                        </span>
                        <span className="hidden shrink-0 sm:block">
                          <ModeIndicator type={apt.assistanceType} />
                        </span>
                        <StatusBadge status={apt.status} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Pending tasks
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav("tasks")}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                All tasks
              </button>
            </div>
            {pendingTasks.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted-foreground">
                All assigned tasks completed.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {pendingTasks.map((t) => {
                  const staff = getEmployee(t.assignedEmployeeId);
                  return (
                    <li key={t.id} className="flex items-start gap-3 px-5 py-3.5">
                      <button
                        type="button"
                        aria-label={`Mark ${t.title} completed`}
                        onClick={() => updateTask(t.id, { status: "Completed" })}
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border text-transparent hover:border-brand-gold hover:text-brand-bronze"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground leading-snug">
                          {t.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                          {staff?.name || "Unassigned"} · Due {t.dueDate} ·{" "}
                          <PriorityText priority={t.priority} />
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Client tickets &amp; feedback
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav("grievances")}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                View all ({state.grievances.length})
              </button>
            </div>
            <ul className="divide-y divide-border">
              {recentClientTickets.map((ticket) => (
                <li key={ticket.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedGrievanceId(ticket.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left text-xs transition-colors hover:bg-secondary/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">
                        <span className="font-bold">{ticket.businessName}</span>
                        {" — "}
                        {ticket.subject}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {ticket.loggedBy ? `Logged by ${ticket.loggedBy}` : "Support ticket"}
                        {ticket.analyst ? ` · Analyst: ${ticket.analyst}` : ""}
                        {ticket.engineer && ticket.engineer !== "-" ? ` · Engineer: ${ticket.engineer}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="hidden text-[11px] text-muted-foreground/80 tabular-nums sm:inline">
                        {ticket.createdAt}
                      </span>
                      <StatusBadge status={ticket.status} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Open grievances
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav("grievances")}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                View all
              </button>
            </div>
            {visibleGrievances.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted-foreground">
                No complaints waiting. Clients can raise one from the request portal.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {visibleGrievances.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedGrievanceId(item.id)}
                      className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-secondary/50"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {item.subject}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                          {item.businessName} · {item.category}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground tabular-nums">
                        {item.createdAt.slice(5, 10)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Warm-sand Next Up Card matching template screenshot */}
          <section className="rounded-xl border border-border bg-secondary p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Next up
            </p>
            {nextUp ? (
              <div className="mt-2">
                <p className="font-display text-2xl leading-tight text-foreground">
                  {nextUp.purpose}
                </p>
                <p className="mt-1 text-sm text-foreground/85">
                  {nextUp.time} · {nextUp.businessName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {nextUp.assistanceType === "Physical" ? "On-site visit" : "Online call"} with{" "}
                  {getEmployee(nextUp.assignedEmployeeId)?.name || "team"}
                </p>
                <Button
                  variant="outline"
                  className="mt-4 h-10 w-full rounded-full bg-card"
                  onClick={() => setSelectedSessionId(nextUp.id)}
                >
                  View session
                </Button>
              </div>
            ) : (
              <div className="mt-2">
                <p className="font-display text-2xl leading-tight text-foreground">All clear</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  No more sessions scheduled for today.
                </p>
              </div>
            )}
          </section>

          {/* Employee Activity Overview */}
          <section className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Employee activity
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav("team")}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                View team
              </button>
            </div>
            <ul className="divide-y divide-border">
              {state.team.map((member) => {
                const openCount = state.grievances.filter(
                  (g) =>
                    g.assignedEmployeeId === member.id &&
                    g.status !== "Resolved" &&
                    g.status !== "Closed",
                ).length;
                return (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar src={member.avatar} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {member.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {member.role} · {member.workLocation}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {openCount} open
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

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
