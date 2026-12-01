import { useMemo, useState } from "react";
import { useCRM } from "@/context/CRMContext";
import { ANALYTICS_SERIES } from "@/data/sampleData";
import { Avatar, KpiCard, PageHeader, SegmentedTabs } from "@/components/crm/SharedUI";

export function ReportsPage() {
  const { state } = useCRM();
  const [range, setRange] = useState("30d"); // "7d" | "30d" | "90d"
  const [hoveredWeek, setHoveredWeek] = useState(null);

  const scaleFactor = range === "7d" ? 0.35 : range === "90d" ? 2.4 : 1;

  const grievanceStats = useMemo(() => {
    const total = state.grievances.length;
    const resolved = state.grievances.filter(
      (g) => g.status === "Resolved" || g.status === "Closed",
    ).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, resolved, resolutionRate };
  }, [state.grievances]);

  const assistanceSplit = useMemo(() => {
    const online = state.appointments.filter((a) => a.assistanceType === "Online").length;
    const physical = state.appointments.filter((a) => a.assistanceType === "Physical").length;
    const total = online + physical || 1;
    return {
      online,
      physical,
      onlinePct: Math.round((online / total) * 100),
      physicalPct: Math.round((physical / total) * 100),
    };
  }, [state.appointments]);

  const onboardingStats = useMemo(() => {
    const totalSteps = state.onboarding.reduce((acc, o) => acc + o.steps.length, 0);
    const doneSteps = state.onboarding.reduce(
      (acc, o) => acc + o.steps.filter((s) => s.done).length,
      0,
    );
    const completionPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
    return {
      activePipelines: state.onboarding.length,
      completionPct,
    };
  }, [state.onboarding]);

  const weeklySeries = useMemo(
    () =>
      ANALYTICS_SERIES.weeklyGrievances.map((item) => ({
        ...item,
        received: Math.max(1, Math.round(item.received * scaleFactor)),
        resolved: Math.max(1, Math.round(item.resolved * scaleFactor)),
      })),
    [scaleFactor],
  );

  const maxWeeklyVal = Math.max(
    ...weeklySeries.flatMap((w) => [w.received, w.resolved]),
    10,
  );

  const teamPerformance = useMemo(() => {
    return state.team.map((member) => {
      const memberTasks = state.tasks.filter((t) => t.assignedEmployeeId === member.id);
      const completedTasks = memberTasks.filter((t) => t.status === "Completed").length;
      const upcomingSessions = state.appointments.filter(
        (a) =>
          a.assignedEmployeeId === member.id &&
          a.status !== "Completed" &&
          a.status !== "Cancelled",
      ).length;
      const resolvedGrievances = state.grievances.filter(
        (g) =>
          g.assignedEmployeeId === member.id &&
          (g.status === "Resolved" || g.status === "Closed"),
      ).length;
      return {
        member,
        totalTasks: memberTasks.length,
        completedTasks,
        upcomingSessions,
        resolvedGrievances,
      };
    });
  }, [state.team, state.tasks, state.appointments, state.grievances]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Performance & insights"
        title="Reports & Analytics"
        subtitle="Support volume, resolution speed, online vs. on-site assistance split, and onboarding progress."
      >
        <SegmentedTabs
          value={range}
          onChange={setRange}
          options={[
            { value: "7d", label: "Last 7 Days" },
            { value: "30d", label: "Last 30 Days" },
            { value: "90d", label: "This Quarter" },
          ]}
        />
      </PageHeader>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Total Clients (Sample Cohort)"
          value={state.clients.length}
          detail={`${state.clients.filter((c) => c.status === "Onboarding").length} newly onboarding`}
        />
        <KpiCard
          label="Grievances Resolved"
          value={`${grievanceStats.resolved}/${grievanceStats.total}`}
          detail={`${grievanceStats.resolutionRate}% closure in current queue`}
        />
        <KpiCard
          label="Avg Resolution Time"
          value={range === "7d" ? "3.9 hrs" : range === "90d" ? "5.2 hrs" : "4.4 hrs"}
          detail="Remote fixes resolve 2.4x faster"
        />
        <KpiCard
          label="Onboarding Milestone Completion"
          value={`${onboardingStats.completionPct}%`}
          detail={`${onboardingStats.activePipelines} active business rollouts`}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Grievances Received vs Resolved Bar Chart */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(33,26,24,0.04)] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-medium text-foreground">
                Grievances Received vs. Resolved
              </h2>
              <p className="text-xs text-muted-foreground">
                Weekly support volume &amp; closure trend (sample cohort)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-muted" />
                Received
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand-gold" />
                Resolved
              </span>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex h-52 items-end justify-between gap-4 border-b border-border px-2 pb-2">
              {weeklySeries.map((week, idx) => {
                const recH = Math.round((week.received / maxWeeklyVal) * 170);
                const resH = Math.round((week.resolved / maxWeeklyVal) * 170);
                return (
                  <div
                    key={week.label}
                    onMouseEnter={() => setHoveredWeek(idx)}
                    onMouseLeave={() => setHoveredWeek(null)}
                    className="relative flex flex-1 flex-col items-center gap-2"
                  >
                    {hoveredWeek === idx ? (
                      <div className="absolute -top-9 z-10 rounded border border-border bg-primary px-2 py-1 text-[11px] text-background whitespace-nowrap tabular-nums shadow">
                        {week.received} rec · {week.resolved} res · {week.avgHours}h avg
                      </div>
                    ) : null}
                    <div className="flex items-end gap-1.5">
                      <div
                        className="w-5 rounded-t bg-muted transition-all sm:w-7"
                        style={{ height: `${recH}px` }}
                      />
                      <div
                        className="w-5 rounded-t bg-brand-gold transition-all sm:w-7"
                        style={{ height: `${resH}px` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between px-2 text-[11px] text-muted-foreground">
              {weeklySeries.map((week) => (
                <div key={week.label} className="flex-1 text-center">
                  <p className="font-medium text-foreground">{week.label}</p>
                  <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                    {week.received}/{week.resolved}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Online vs Physical Assistance + Client Growth */}
        <section className="flex flex-col justify-between space-y-6 rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(33,26,24,0.04)] lg:col-span-5">
          <div>
            <h2 className="font-heading text-base font-medium text-foreground">
              Online vs. Physical Assistance
            </h2>
            <p className="text-xs text-muted-foreground">
              Session mode distribution across live CRM schedule
            </p>

            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="bg-info"
                style={{ width: `${assistanceSplit.onlinePct}%` }}
              />
              <div
                className="bg-brand-gold"
                style={{ width: `${assistanceSplit.physicalPct}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border bg-secondary/40 p-3">
                <p className="text-muted-foreground">Online Meetings</p>
                <p className="mt-1 font-heading text-lg font-medium text-foreground tabular-nums">
                  {assistanceSplit.online} ({assistanceSplit.onlinePct}%)
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/40 p-3">
                <p className="text-muted-foreground">Physical Field Visits</p>
                <p className="mt-1 font-heading text-lg font-medium text-foreground tabular-nums">
                  {assistanceSplit.physical} ({assistanceSplit.physicalPct}%)
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="font-heading text-base font-medium text-foreground">
              Client Growth Trajectory
            </h3>
            <div className="mt-3 space-y-2">
              {ANALYTICS_SERIES.monthlyClients.map((m) => (
                <div key={m.label} className="flex items-center gap-3 text-xs">
                  <span className="w-10 font-mono text-muted-foreground">{m.label}</span>
                  <div className="flex-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-success"
                      style={{ width: `${Math.min(100, (m.total / 85) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right font-mono text-foreground tabular-nums">
                    {m.total} (+{m.newClients})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Employee Performance Table */}
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="font-heading text-base font-medium text-foreground">
            Employee Task &amp; Support Overview
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Team Member</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Grievances Closed</th>
                <th className="px-5 py-3">Task Completion</th>
                <th className="px-5 py-3 text-right">Upcoming Sessions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {teamPerformance.map((row) => {
                const pct =
                  row.totalTasks > 0
                    ? Math.round((row.completedTasks / row.totalTasks) * 100)
                    : 0;
                return (
                  <tr key={row.member.id} className="hover:bg-secondary/35">
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-2.5">
                        <Avatar src={row.member.avatar} name={row.member.name} size="sm" />
                        <span className="font-bold text-foreground">
                          {row.member.name}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{row.member.role}</td>
                    <td className="px-5 py-3 font-mono text-foreground tabular-nums">
                      {row.resolvedGrievances}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-brand-gold"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-foreground/85 tabular-nums">
                          {row.completedTasks}/{row.totalTasks}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-foreground tabular-nums">
                      {row.upcomingSessions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
