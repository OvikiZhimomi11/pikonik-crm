import { useMemo, useState } from "react";
import { CheckSquare, Plus } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  EmptyState,
  PageHeader,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

const TASK_STATUSES = ["Todo", "In Progress", "Blocked", "Completed"];

export function TasksPage() {
  const { state, openModal, updateTask, getEmployee, getClient } = useCRM();
  const [statusFilter, setStatusFilter] = useState("Pending");
  const [employeeFilter, setEmployeeFilter] = useState(
    state.role === "employee" ? state.activeEmployeeId : "All",
  );

  const filtered = useMemo(() => {
    return state.tasks.filter((t) => {
      if (statusFilter === "Pending") {
        if (t.status === "Completed") return false;
      } else if (statusFilter !== "All" && t.status !== statusFilter) {
        return false;
      }
      if (employeeFilter !== "All" && t.assignedEmployeeId !== employeeFilter) return false;
      return true;
    });
  }, [state.tasks, statusFilter, employeeFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Work assignments"
        title="Tasks"
        subtitle="Assign operational tasks, manage ownership, and monitor completion progress."
      >
        <Button className="h-10 rounded-full px-5 text-xs" onClick={() => openModal("create-task")}>
          <Plus className="h-4 w-4" />
          Assign task
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <SegmentedTabs
          value={statusFilter}
          onChange={setStatusFilter}
          options={["Pending", "All", ...TASK_STATUSES]}
        />
        <select
          aria-label="Filter by employee"
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
        >
          <option value="All">All Team Members</option>
          {state.team.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Task Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        {filtered.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks in this view"
            description="Assign a new follow-up or onboarding task to a team member."
            actionLabel="Assign Task"
            onAction={() => openModal("create-task")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Linked Record</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((task) => {
                  const emp = getEmployee(task.assignedEmployeeId);
                  const client = getClient(task.clientId);
                  return (
                    <tr key={task.id} className="hover:bg-secondary/35">
                      <td className="px-4 py-3 max-w-sm">
                        <p className="font-bold text-foreground">{task.title}</p>
                        {task.notes ? (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">{task.notes}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <p className="text-foreground/85">{client?.businessName || "Internal Operations"}</p>
                        {task.grievanceId ? (
                          <p className="font-mono text-[11px] text-muted-foreground/80">
                            {task.grievanceId}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Assign ${task.title}`}
                          value={task.assignedEmployeeId}
                          onChange={(e) =>
                            updateTask(task.id, { assignedEmployeeId: e.target.value })
                          }
                          className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                        >
                          {state.team.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                        {emp ? (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">{emp.role}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-foreground/85 tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={task.status} />
                          <select
                            aria-label={`Update status for ${task.title}`}
                            value={task.status}
                            onChange={(e) => updateTask(task.id, { status: e.target.value })}
                            className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
