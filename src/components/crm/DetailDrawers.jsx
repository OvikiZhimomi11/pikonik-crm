import { useState } from "react";
import {
  CalendarPlus,
  FileImage,
  MapPin,
  MessageSquare,
  Phone,
  Video,
} from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  APPOINTMENT_STATUSES,
  CLIENT_STATUSES,
  GRIEVANCE_STATUSES,
  TRIAGE_DECISIONS,
} from "@/data/sampleData";
import {
  Avatar,
  ModeIndicator,
  PriorityText,
  SegmentedTabs,
  SlideOver,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

export function GrievanceDetailDrawer({ grievanceId, onClose }) {
  const {
    state,
    updateGrievance,
    addGrievanceNote,
    getEmployee,
    openModal,
    setActiveNav,
  } = useCRM();
  const [noteText, setNoteText] = useState("");
  const [resolutionDraft, setResolutionDraft] = useState("");
  const [editingResolution, setEditingResolution] = useState(false);

  const grievance = state.grievances.find((g) => g.id === grievanceId);
  if (!grievance) return null;

  const assignee = getEmployee(grievance.assignedEmployeeId);
  const linkedApt = grievance.linkedAppointmentId
    ? state.appointments.find((a) => a.id === grievance.linkedAppointmentId)
    : null;

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addGrievanceNote(grievance.id, noteText);
    setNoteText("");
  };

  const handleSaveResolution = () => {
    updateGrievance(grievance.id, {
      resolutionSummary: resolutionDraft,
      status: grievance.status === "Resolved" || grievance.status === "Closed" ? grievance.status : "Resolved",
    });
    setEditingResolution(false);
  };

  const handleScheduleFollowUp = (assistanceType) => {
    onClose();
    openModal("schedule-session", {
      clientId: grievance.clientId,
      businessName: grievance.businessName,
      contactPerson: grievance.contactName,
      phone: grievance.contactPhone,
      assistanceType,
      sessionCategory: "Follow-up",
      linkedGrievanceId: grievance.id,
      notes: `Follow-up for ${grievance.id}: ${grievance.subject}`,
    });
  };

  return (
    <SlideOver
      open
      onClose={onClose}
      title={`${grievance.id} — ${grievance.businessName}`}
      subtitle={`${grievance.category} · Logged ${grievance.createdAt}`}
    >
      <div className="space-y-6">
        {/* Status & metadata bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <StatusBadge status={grievance.status} />
            <span className="text-border" aria-hidden="true">
              ·
            </span>
            <PriorityText priority={grievance.priority} />
            <span className="text-border" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-muted-foreground">
              Prefers: {grievance.preferredAssistance}
            </span>
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            Updated {grievance.updatedAt}
          </span>
        </div>

        {/* Issue details */}
        <div>
          <h3 className="font-heading text-base font-medium text-foreground">
            {grievance.subject}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/85">
            {grievance.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-muted-foreground/80" />
              {grievance.contactName} ({grievance.contactPhone})
            </span>
            {grievance.contactEmail ? <span>{grievance.contactEmail}</span> : null}
          </div>

          {grievance.attachmentName ? (
            <div className="mt-3 flex items-center justify-between rounded-md border border-border bg-secondary/50 px-3 py-2 text-xs">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <FileImage className="h-4 w-4 text-muted-foreground" />
                {grievance.attachmentName}
              </span>
              <span className="text-muted-foreground">Customer attachment (sample)</span>
            </div>
          ) : null}

          {(grievance.topic ||
            grievance.loggedBy ||
            grievance.analyst ||
            grievance.engineer ||
            grievance.observation ||
            grievance.dateResolved ||
            grievance.developerRemarks) ? (
            <div className="mt-4 rounded-lg border border-border bg-secondary/35 p-3.5 text-xs space-y-2.5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {grievance.topic ? (
                  <div>
                    <span className="block text-[11px] text-muted-foreground">Topic</span>
                    <span className="font-medium text-foreground">{grievance.topic}</span>
                  </div>
                ) : null}
                {grievance.loggedBy ? (
                  <div>
                    <span className="block text-[11px] text-muted-foreground">Logged by</span>
                    <span className="font-medium text-foreground">{grievance.loggedBy}</span>
                  </div>
                ) : null}
                {grievance.analyst ? (
                  <div>
                    <span className="block text-[11px] text-muted-foreground">Analyst</span>
                    <span className="font-medium text-foreground">{grievance.analyst}</span>
                  </div>
                ) : null}
                {grievance.engineer ? (
                  <div>
                    <span className="block text-[11px] text-muted-foreground">Engineer</span>
                    <span className="font-medium text-foreground break-all">{grievance.engineer}</span>
                  </div>
                ) : null}
                {grievance.dateResolved ? (
                  <div>
                    <span className="block text-[11px] text-muted-foreground">Date resolved</span>
                    <span className="font-medium text-foreground tabular-nums">{grievance.dateResolved}</span>
                  </div>
                ) : null}
              </div>
              {grievance.observation ? (
                <div className="border-t border-border/70 pt-2">
                  <span className="block text-[11px] text-muted-foreground">Observation</span>
                  <p className="mt-0.5 text-foreground/90 leading-relaxed">{grievance.observation}</p>
                </div>
              ) : null}
              {grievance.developerRemarks ? (
                <div className="border-t border-border/70 pt-2">
                  <span className="block text-[11px] text-muted-foreground">Remarks for developer</span>
                  <p className="mt-0.5 text-foreground/90 leading-relaxed">{grievance.developerRemarks}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Workflow controls: Status, Assignee, Triage */}
        <div className="grid gap-3 rounded-lg border border-border bg-secondary/45 p-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Grievance Status
            </label>
            <select
              value={grievance.status}
              onChange={(e) => updateGrievance(grievance.id, { status: e.target.value })}
              className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
            >
              {GRIEVANCE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Assigned Employee
            </label>
            <select
              value={grievance.assignedEmployeeId}
              onChange={(e) =>
                updateGrievance(grievance.id, {
                  assignedEmployeeId: e.target.value,
                  status:
                    grievance.status === "New" && e.target.value
                      ? "Assigned"
                      : grievance.status,
                })
              }
              className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
            >
              <option value="">Unassigned</option>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Support Triage Decision (Review before booking an appointment)
            </label>
            <select
              value={grievance.triageDecision}
              onChange={(e) =>
                updateGrievance(grievance.id, { triageDecision: e.target.value })
              }
              className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
            >
              {TRIAGE_DECISIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Explicit Follow-up Appointment Action */}
        <div className="rounded-lg border border-border p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Follow-up Session Decision
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Grievances remain remote until the team confirms an online call or field visit is required.
              </p>
            </div>
          </div>

          {linkedApt ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-secondary/45 px-3 py-2.5">
              <div className="flex items-center gap-2.5 text-xs">
                <ModeIndicator type={linkedApt.assistanceType} />
                <span className="font-medium text-foreground">
                  {linkedApt.id} · {linkedApt.date} at {linkedApt.time}
                </span>
                <StatusBadge status={linkedApt.status} />
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveNav("calendar");
                }}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                View in Calendar
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleScheduleFollowUp("Online")}
              >
                <Video className="h-3.5 w-3.5" />
                Schedule Online Follow-up
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleScheduleFollowUp("Physical")}
              >
                <MapPin className="h-3.5 w-3.5" />
                Dispatch Physical Visit
              </Button>
            </div>
          )}
        </div>

        {/* Resolution details */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground">Resolution Details</h4>
            {!editingResolution ? (
              <button
                type="button"
                onClick={() => {
                  setResolutionDraft(grievance.resolutionSummary || "");
                  setEditingResolution(true);
                }}
                className="text-xs font-bold text-brand-bronze hover:underline"
              >
                {grievance.resolutionSummary ? "Edit resolution" : "Record resolution"}
              </button>
            ) : null}
          </div>

          {editingResolution ? (
            <div className="mt-2 space-y-2">
              <textarea
                rows={3}
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                placeholder="Describe root cause, steps taken, and confirmation from customer..."
                value={resolutionDraft}
                onChange={(e) => setResolutionDraft(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingResolution(false)}
                >
                  Cancel
                </Button>
                <Button type="button" size="sm" onClick={handleSaveResolution}>
                  Save &amp; Mark Resolved
                </Button>
              </div>
            </div>
          ) : grievance.resolutionSummary ? (
            <p className="mt-2 rounded-md border border-success/25 bg-success-container p-3 text-xs leading-relaxed text-success-on-container">
              {grievance.resolutionSummary}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              No resolution recorded yet.{" "}
              {assignee ? `Currently handled by ${assignee.name}.` : ""}
            </p>
          )}
        </div>

        {/* Internal notes */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-foreground">
            Internal Team Notes ({grievance.notes?.length || 0})
          </h4>
          <div className="mt-3 space-y-2.5">
            {(grievance.notes || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No internal notes yet.</p>
            ) : (
              grievance.notes.map((note) => {
                const author = getEmployee(note.authorId);
                return (
                  <div
                    key={note.id}
                    className="rounded-md border border-border bg-secondary/45 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                        <Avatar src={author?.avatar} name={author?.name || "Team"} size="sm" />
                        {author?.name || "Pikonik Team"}
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {note.createdAt}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-foreground/85 leading-relaxed">
                      {note.text}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
            <input
              type="text"
              placeholder="Add an internal update or troubleshooting note..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
            />
            <Button type="submit" size="sm">
              Add Note
            </Button>
          </form>
        </div>
      </div>
    </SlideOver>
  );
}

export function ClientDetailDrawer({ clientId, onClose, onSelectGrievance, onSelectSession }) {
  const { state, updateClient, addClientNote, getEmployee, openModal } = useCRM();
  const [tab, setTab] = useState("overview");
  const [noteText, setNoteText] = useState("");

  const client = state.clients.find((c) => c.id === clientId);
  if (!client) return null;

  const clientGrievances = state.grievances.filter(
    (g) => g.clientId === client.id || g.businessName === client.businessName,
  );
  const clientSessions = state.appointments.filter(
    (a) => a.clientId === client.id || a.businessName === client.businessName,
  );
  const assignee = getEmployee(client.assignedEmployeeId);

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addClientNote(client.id, noteText);
    setNoteText("");
  };

  return (
    <SlideOver
      open
      onClose={onClose}
      title={client.businessName}
      subtitle={`${client.category} · ${client.location} · ${client.plan}`}
      widthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <StatusBadge status={client.status} />
            <span className="text-xs text-muted-foreground tabular-nums">
              Onboarded {client.onboardingDate} · {client.outlets}{" "}
              {client.outlets === 1 ? "outlet" : "outlets"}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onClose();
                openModal("create-grievance", { clientId: client.id });
              }}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Log Grievance
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onClose();
                openModal("schedule-session", { clientId: client.id });
              }}
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Schedule Session
            </Button>
          </div>
        </div>

        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: "overview", label: "Overview" },
            { value: "grievances", label: `Grievances (${clientGrievances.length})` },
            { value: "appointments", label: `Sessions (${clientSessions.length})` },
            { value: "notes", label: `Notes (${client.notes?.length || 0})` },
          ]}
        />

        {tab === "overview" ? (
          <div className="space-y-5">
            <div className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Owner / Contact Person</p>
                <p className="mt-1 text-sm font-medium text-foreground">{client.ownerName}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Phone</p>
                <p className="mt-1 text-sm text-foreground tabular-nums">{client.phone}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Email</p>
                <p className="mt-1 text-sm text-foreground">{client.email || "—"}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Monthly Billing Volume</p>
                <p className="mt-1 text-sm font-medium text-foreground tabular-nums">
                  {client.monthlyVolume}
                </p>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Account Owner
                </label>
                <select
                  value={client.assignedEmployeeId}
                  onChange={(e) =>
                    updateClient(client.id, { assignedEmployeeId: e.target.value })
                  }
                  className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                >
                  {state.team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Client Status
                </label>
                <select
                  value={client.status}
                  onChange={(e) => updateClient(client.id, { status: e.target.value })}
                  className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
                >
                  {CLIENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-foreground">Activity History</h4>
              <div className="mt-2 divide-y divide-border rounded-lg border border-border">
                {clientGrievances.length === 0 && clientSessions.length === 0 ? (
                  <p className="p-4 text-xs text-muted-foreground">
                    No recorded grievances or appointments yet. Managed by{" "}
                    {assignee?.name || "Pikonik team"}.
                  </p>
                ) : (
                  <>
                    {clientGrievances.map((g) => (
                      <div key={g.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                        <span className="truncate text-foreground/85">
                          Grievance <strong className="font-medium text-foreground">{g.id}</strong>: {g.subject}
                        </span>
                        <StatusBadge status={g.status} />
                      </div>
                    ))}
                    {clientSessions.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                        <span className="truncate text-foreground/85">
                          {a.assistanceType} Session <strong className="font-medium text-foreground">{a.date}</strong>: {a.purpose}
                        </span>
                        <StatusBadge status={a.status} />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "grievances" ? (
          <div className="divide-y divide-border rounded-lg border border-border">
            {clientGrievances.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No grievances logged for {client.businessName}.
              </p>
            ) : (
              clientGrievances.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectGrievance?.(g.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {g.id} · {g.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {g.category} · {g.priority} · {g.createdAt}
                    </p>
                  </div>
                  <StatusBadge status={g.status} />
                </button>
              ))
            )}
          </div>
        ) : null}

        {tab === "appointments" ? (
          <div className="divide-y divide-border rounded-lg border border-border">
            {clientSessions.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No sessions scheduled for {client.businessName}.
              </p>
            ) : (
              clientSessions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectSession?.(a.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {a.purpose} ({a.sessionCategory})
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      {a.date} · {a.time} · {a.assistanceType}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </button>
              ))
            )}
          </div>
        ) : null}

        {tab === "notes" ? (
          <div className="space-y-3">
            <form onSubmit={handleSaveNote} className="flex gap-2">
              <input
                type="text"
                placeholder="Write an internal account note..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none"
              />
              <Button type="submit" size="sm">
                Save Note
              </Button>
            </form>
            {(client.notes || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No internal notes recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {client.notes.map((n) => {
                  const author = getEmployee(n.authorId);
                  return (
                    <div
                      key={n.id}
                      className="rounded-md border border-border bg-secondary/45 p-3 text-xs"
                    >
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {author?.name || "Team"}
                        </span>
                        <span className="tabular-nums">{n.createdAt}</span>
                      </div>
                      <p className="mt-1 text-foreground/85">{n.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </SlideOver>
  );
}

export function SessionDetailDrawer({ sessionId, onClose }) {
  const { state, updateAppointment } = useCRM();
  const session = state.appointments.find((a) => a.id === sessionId);
  const [rescheduleDate, setRescheduleDate] = useState(session?.date || "");
  const [rescheduleTime, setRescheduleTime] = useState(session?.time || "");

  if (!session) return null;

  return (
    <SlideOver
      open
      onClose={onClose}
      title={`${session.id} — ${session.businessName}`}
      subtitle={`${session.sessionCategory} · ${session.purpose}`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <ModeIndicator type={session.assistanceType} />
            <StatusBadge status={session.status} />
          </div>
          <span className="text-xs font-medium text-foreground tabular-nums">
            {session.date} · {session.time} ({session.durationMins} min)
          </span>
        </div>

        <div className="grid gap-3 rounded-lg border border-border p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Contact Person</p>
            <p className="mt-0.5 font-medium text-foreground">{session.contactPerson}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p className="mt-0.5 font-medium text-foreground tabular-nums">{session.phone}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-muted-foreground">
              {session.assistanceType === "Physical" ? "Visit Address" : "Meeting Channel / Link"}
            </p>
            <p className="mt-0.5 font-medium text-foreground">
              {session.assistanceType === "Physical"
                ? session.address || session.locationOrLink
                : session.locationOrLink}
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-lg border border-border bg-secondary/45 p-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Session Status
            </label>
            <select
              value={session.status}
              onChange={(e) => updateAppointment(session.id, { status: e.target.value })}
              className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
            >
              {APPOINTMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Assigned Employee
            </label>
            <select
              value={session.assignedEmployeeId}
              onChange={(e) =>
                updateAppointment(session.id, { assignedEmployeeId: e.target.value })
              }
              className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-brand-gold focus:outline-none"
            >
              <option value="">Unassigned</option>
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-lg border border-border p-4 space-y-3">
          <p className="text-xs font-semibold text-foreground">Reschedule Date &amp; Time</p>
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">Date</label>
              <input
                type="date"
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">Time</label>
              <input
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateAppointment(session.id, {
                  date: rescheduleDate,
                  time: rescheduleTime,
                  status: "Rescheduled",
                })
              }
            >
              Update Slot
            </Button>
          </div>
        </div>

        {session.notes ? (
          <div>
            <p className="text-xs font-semibold text-foreground">Session Notes</p>
            <p className="mt-1.5 rounded-md border border-border bg-secondary/45 p-3 text-xs text-foreground/85">
              {session.notes}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          {session.status === "Requested" || session.status === "Under Review" ? (
            <Button
              size="sm"
              onClick={() => updateAppointment(session.id, { status: "Confirmed" })}
            >
              Approve &amp; Confirm Slot
            </Button>
          ) : null}
          {session.status !== "Completed" && session.status !== "Cancelled" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateAppointment(session.id, { status: "Completed" })}
            >
              Mark Completed
            </Button>
          ) : null}
        </div>
      </div>
    </SlideOver>
  );
}
