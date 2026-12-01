import { useState } from "react";
import { Check, ClipboardCheck, Plus } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function OnboardingPage() {
  const {
    state,
    openModal,
    updateOnboarding,
    toggleOnboardingStep,
    getEmployee,
  } = useCRM();
  const [statusFilter, setStatusFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All");

  const filtered = state.onboarding.filter((o) => {
    if (statusFilter !== "All" && o.status !== statusFilter) return false;
    if (modeFilter !== "All" && o.assistanceType !== modeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Merchant activation"
        title="Onboarding"
        subtitle="Review incoming onboarding requests, confirm availability, assign specialists, and track setup milestones."
      >
        <Button
          className="h-10 rounded-full px-5 text-xs"
          onClick={() => openModal("schedule-session", { sessionCategory: "Onboarding" })}
        >
          <Plus className="h-4 w-4" />
          New onboarding
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <SegmentedTabs
          value={statusFilter}
          onChange={setStatusFilter}
          options={["All", "Requested", "Under Review", "Confirmed", "Assigned", "Completed"]}
        />
        <SegmentedTabs
          value={modeFilter}
          onChange={setModeFilter}
          options={[
            { value: "All", label: "All Assistance" },
            { value: "Online", label: "Online Setup" },
            { value: "Physical", label: "Physical Visit" },
          ]}
        />
      </div>

      {/* Onboarding Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
          <EmptyState
            icon={ClipboardCheck}
            title="No onboarding requests in this filter"
            description="New business onboarding requests submitted from the Customer Portal or created internally appear here."
            actionLabel="Schedule Onboarding"
            onAction={() => openModal("schedule-session", { sessionCategory: "Onboarding" })}
          />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((item) => {
            const staff = getEmployee(item.assignedEmployeeId);
            const doneCount = item.steps.filter((s) => s.done).length;
            const pct = Math.round((doneCount / item.steps.length) * 100);

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {item.id} · Preferred {item.preferredDate} at {item.preferredTime}
                      </p>
                      <h2 className="mt-1 font-heading text-lg font-medium text-foreground">
                        {item.businessName}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {item.contactPerson} · {item.phone} · {item.address}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <ModeIndicator type={item.assistanceType} />
                      <StatusBadge status={item.status} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-foreground/85">
                    <span className="font-bold text-foreground">Purpose:</span>{" "}
                    {item.purpose}
                    {item.message ? ` — "${item.message}"` : ""}
                  </p>

                  {/* Setup Checklist */}
                  <div className="mt-4 border-t border-border pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">Onboarding Checklist</span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {doneCount}/{item.steps.length} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-brand-gold transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <ul className="mt-3 space-y-1.5">
                      {item.steps.map((step) => (
                        <li key={step.id}>
                          <button
                            type="button"
                            onClick={() => toggleOnboardingStep(item.id, step.id)}
                            className="flex w-full items-center gap-2.5 text-left text-xs text-foreground/85 hover:text-foreground"
                          >
                            <span
                              className={cn(
                                "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                                step.done
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-card text-transparent",
                              )}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span className={step.done ? "line-through text-muted-foreground/70" : ""}>
                              {step.label}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Team review controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="flex items-center gap-2">
                    {staff ? <Avatar src={staff.avatar} name={staff.name} size="sm" /> : null}
                    <select
                      aria-label="Assign onboarding specialist"
                      value={item.assignedEmployeeId}
                      onChange={(e) =>
                        updateOnboarding(item.id, {
                          assignedEmployeeId: e.target.value,
                          status:
                            item.status === "Requested" && e.target.value
                              ? "Assigned"
                              : item.status,
                        })
                      }
                      className="rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                    >
                      <option value="">Assign specialist...</option>
                      {state.team.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Update onboarding status"
                      value={item.status}
                      onChange={(e) => updateOnboarding(item.id, { status: e.target.value })}
                      className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
                    >
                      {APPOINTMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {item.status === "Requested" || item.status === "Under Review" ? (
                      <Button
                        size="sm"
                        onClick={() => updateOnboarding(item.id, { status: "Confirmed" })}
                      >
                        Confirm
                      </Button>
                    ) : null}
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
