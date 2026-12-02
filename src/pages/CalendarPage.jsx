import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Plus, Video } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  Avatar,
  ModeIndicator,
  PageHeader,
  SegmentedTabs,
  StatusBadge,
} from "@/components/crm/SharedUI";
import { SessionDetailDrawer } from "@/components/crm/DetailDrawers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startDow = (firstDay.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    );
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function getWeekDates(anchorIso) {
  const [y, m, d] = anchorIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = (dt.getUTCDay() + 6) % 7;
  const monday = addDays(anchorIso, -dow);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function CalendarPage() {
  const { state, openModal, getEmployee, todayISO } = useCRM();
  const [viewMode, setViewMode] = useState("week"); // "month" | "week" | "day"
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const previousTodayRef = useRef(todayISO);
  const [typeFilter, setTypeFilter] = useState("All"); // "All" | "Online" | "Physical"
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  useEffect(() => {
    setSelectedDate((currentDate) =>
      currentDate === previousTodayRef.current ? todayISO : currentDate,
    );
    previousTodayRef.current = todayISO;
  }, [todayISO]);

  const [year, monthIndex] = useMemo(() => {
    const [y, m] = selectedDate.split("-").map(Number);
    return [y, m - 1];
  }, [selectedDate]);

  const filteredAppointments = useMemo(() => {
    return state.appointments
      .filter((a) => {
        if (typeFilter !== "All" && a.assistanceType !== typeFilter) return false;
        if (categoryFilter !== "All" && a.sessionCategory !== categoryFilter) return false;
        return true;
      })
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [state.appointments, typeFilter, categoryFilter]);

  const monthCells = useMemo(() => getMonthGrid(year, monthIndex), [year, monthIndex]);
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const stepDate = (dir) => {
    if (viewMode === "day") setSelectedDate(addDays(selectedDate, dir));
    else if (viewMode === "week") setSelectedDate(addDays(selectedDate, dir * 7));
    else {
      const nextMonth = new Date(Date.UTC(year, monthIndex + dir, 1));
      setSelectedDate(nextMonth.toISOString().slice(0, 10));
    }
  };

  const monthLabel = new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Schedule"
        title="Calendar & Appointments"
        subtitle="Monthly, weekly, and daily schedule distinguishing online consultations from on-site field visits."
      >
        <Button
          className="h-10 rounded-full px-5 text-xs"
          onClick={() => openModal("schedule-session", { date: selectedDate })}
        >
          <Plus className="h-4 w-4" />
          New session
        </Button>
      </PageHeader>

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div className="flex items-center gap-2">
          <SegmentedTabs
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: "month", label: "Monthly" },
              { value: "week", label: "Weekly" },
              { value: "day", label: "Daily" },
            ]}
          />
          <div className="flex items-center gap-1 ml-2">
            <button
              type="button"
              onClick={() => stepDate(-1)}
              aria-label="Previous period"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayISO)}
              className="rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => stepDate(1)}
              aria-label="Next period"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <span className="ml-2 font-heading text-base font-medium text-foreground tabular-nums">
            {viewMode === "day" ? selectedDate : monthLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "All", label: "All Modes" },
              { value: "Online", label: "Online Meetings" },
              { value: "Physical", label: "Physical Visits" },
            ]}
          />
          <select
            aria-label="Filter by session category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-brand-gold focus:outline-none"
          >
            <option value="All">All Session Types</option>
            <option value="Onboarding">Onboarding</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Support Visit">Support Visit</option>
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground px-1">
        <span className="inline-flex items-center gap-1.5">
          <Video className="h-3.5 w-3.5 text-info" />
          Online Meeting / Remote Session
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-warning" />
          Physical / On-site Field Visit
        </span>
      </div>

      {/* Monthly View */}
      {viewMode === "month" ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
          <div className="grid grid-cols-7 border-b border-border bg-secondary/50 text-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-border">
            {monthCells.map((iso, idx) => {
              if (!iso) {
                return <div key={`empty-${idx}`} className="min-h-[104px] bg-secondary/20" />;
              }
              const items = filteredAppointments.filter((a) => a.date === iso);
              const isToday = iso === todayISO;
              const isSelected = iso === selectedDate;
              return (
                <div
                  key={iso}
                  onClick={() => setSelectedDate(iso)}
                  className={cn(
                    "min-h-[108px] cursor-pointer p-2 transition-colors hover:bg-secondary/35",
                    isSelected && "bg-secondary/55",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-medium tabular-nums",
                        isToday
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-foreground",
                      )}
                    >
                      {Number(iso.slice(8))}
                    </span>
                    {items.length > 0 ? (
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {items.length}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {items.slice(0, 3).map((apt) => (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSessionId(apt.id);
                        }}
                        className={cn(
                          "flex w-full items-center gap-1 rounded px-1.5 py-1 text-left text-[11px] font-medium truncate border",
                          apt.assistanceType === "Physical"
                            ? "border-warning/25 bg-warning-container text-warning-on-container"
                            : "border-info/25 bg-info-container text-info-on-container",
                        )}
                      >
                        <span className="font-mono text-[10px] shrink-0">{apt.time}</span>
                        <span className="truncate">{apt.businessName}</span>
                      </button>
                    ))}
                    {items.length > 3 ? (
                      <p className="text-[10px] text-muted-foreground pl-1">
                        +{items.length - 3} more
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Weekly View */}
      {viewMode === "week" ? (
        <div className="grid gap-3 md:grid-cols-7">
          {weekDates.map((iso) => {
            const items = filteredAppointments.filter((a) => a.date === iso);
            const dayName = new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
              weekday: "short",
              timeZone: "UTC",
            });
            const isToday = iso === todayISO;
            return (
              <div
                key={iso}
                className={cn(
                  "flex flex-col rounded-xl border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]",
                  isToday ? "border-brand-gold" : "border-border",
                )}
              >
                <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
                  <div>
                    <p className="text-[11px] font-medium text-muted-foreground">{dayName}</p>
                    <p
                      className={cn(
                        "font-heading text-base font-medium tabular-nums",
                        isToday ? "text-brand-bronze font-semibold" : "text-foreground",
                      )}
                    >
                      {iso.slice(5)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal("schedule-session", { date: iso })}
                    aria-label={`Schedule on ${iso}`}
                    className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex-1 space-y-2 p-2.5">
                  {items.length === 0 ? (
                    <p className="py-6 text-center text-[11px] text-muted-foreground/70">No sessions</p>
                  ) : (
                    items.map((apt) => {
                      const staff = getEmployee(apt.assignedEmployeeId);
                      return (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => setSelectedSessionId(apt.id)}
                          className={cn(
                            "w-full rounded-lg border p-2.5 text-left transition-colors hover:opacity-90",
                            apt.assistanceType === "Physical"
                              ? "border-warning/25 bg-warning-container/70"
                              : "border-info/25 bg-info-container/70",
                          )}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[11px] font-bold text-foreground tabular-nums">
                              {apt.time}
                            </span>
                            {apt.assistanceType === "Physical" ? (
                              <MapPin className="h-3 w-3 text-warning shrink-0" />
                            ) : (
                              <Video className="h-3 w-3 text-info shrink-0" />
                            )}
                          </div>
                          <p className="mt-1 truncate text-xs font-bold text-foreground">
                            {apt.businessName}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {apt.sessionCategory} · {staff?.name.split(" ")[0] || "TBD"}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Daily Schedule View */}
      {viewMode === "day" ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand-bronze" />
              <h2 className="font-heading text-base font-medium text-foreground tabular-nums">
                Schedule for {selectedDate}
              </h2>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground focus:border-brand-gold focus:outline-none"
            />
          </div>
          {filteredAppointments.filter((a) => a.date === selectedDate).length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                No appointments scheduled for {selectedDate}
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => openModal("schedule-session", { date: selectedDate })}
              >
                Schedule Session for This Day
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredAppointments
                .filter((a) => a.date === selectedDate)
                .map((apt) => {
                  const staff = getEmployee(apt.assignedEmployeeId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => setSelectedSessionId(apt.id)}
                      className="flex w-full flex-col gap-2 px-5 py-4 text-left hover:bg-secondary/35 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-16 shrink-0 font-mono text-xs font-bold text-foreground tabular-nums">
                          {apt.time}
                          <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                            {apt.durationMins}m
                          </p>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground">
                              {apt.businessName}
                            </span>
                            <ModeIndicator type={apt.assistanceType} />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {apt.sessionCategory} · {apt.purpose}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                            {apt.locationOrLink}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {staff ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
                            <Avatar src={staff.avatar} name={staff.name} size="sm" />
                            {staff.name}
                          </span>
                        ) : null}
                        <StatusBadge status={apt.status} />
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      ) : null}

      <SessionDetailDrawer
        sessionId={selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
      />
    </div>
  );
}
