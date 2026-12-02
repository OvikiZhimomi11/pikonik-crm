/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_ACTIVITIES,
  INITIAL_APPOINTMENTS,
  INITIAL_CLIENTS,
  INITIAL_GRIEVANCES,
  INITIAL_ONBOARDING,
  INITIAL_TASKS,
  TEAM_MEMBERS,
} from "@/data/sampleData";
import {
  formatActivityTimestamp,
  formatDate,
  getCurrentTime,
  getCurrentTimeShort,
  getTimeZone,
  getTodayISO,
} from "@/lib/dateTime";

const STORAGE_KEY = "pikonik_crm_data_v3";

const DEFAULT_STATE = {
  role: "admin", // "admin" | "employee" | "customer"
  activeEmployeeId: "emp-2",
  clients: INITIAL_CLIENTS,
  grievances: INITIAL_GRIEVANCES,
  appointments: INITIAL_APPOINTMENTS,
  onboarding: INITIAL_ONBOARDING,
  tasks: INITIAL_TASKS,
  team: TEAM_MEMBERS,
  activities: INITIAL_ACTIVITIES,
  settings: {
    workspaceName: "Pikonik Operations HQ",
    supportEmail: "support@pikonik.in",
    timezone: "Asia/Kolkata (IST)",
    businessHours: "09:00 – 19:00",
    slaUrgentHours: 2,
    slaStandardHours: 12,
  },
};

function loadInitialState() {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const avatarMap = new Map(TEAM_MEMBERS.map((m) => [m.id, m.avatar]));
    const loadedTeam =
      Array.isArray(parsed.team) && parsed.team.length > 0
        ? parsed.team.map((m) => ({
            ...m,
            avatar: m.avatar !== undefined ? m.avatar : (avatarMap.get(m.id) || null),
          }))
        : TEAM_MEMBERS;
    const normalizedRole =
      parsed.role === "employee" ? "employee" : "admin";
    return {
      ...DEFAULT_STATE,
      ...parsed,
      role: normalizedRole,
      team: loadedTeam,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function isPortalUrl() {
  if (typeof window === "undefined") return false;
  return (
    window.location.pathname === "/portal" ||
    window.location.pathname.startsWith("/portal/") ||
    window.location.hash === "#/portal"
  );
}

function nowStamp(timeZone) {
  const now = new Date();
  return `${getTodayISO(now, timeZone)} ${getCurrentTimeShort(now, timeZone)}`;
}

const CRMContext = createContext(null);

export function CRMProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [isPortal, setIsPortal] = useState(isPortalUrl);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [activeModal, setActiveModal] = useState(null); // null | "add-client" | "create-grievance" | "schedule-session" | "create-task"
  const [modalPreset, setModalPreset] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const timeZone = getTimeZone(state.settings.timezone);
  const todayISO = getTodayISO(now, timeZone);
  const currentTime = getCurrentTime(now, timeZone);
  const currentDateLabel = formatDate(now, timeZone);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in prototype
    }
  }, [state]);

  useEffect(() => {
    const handlePopState = () => {
      setIsPortal(isPortalUrl());
    };
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        setState(loadInitialState());
      }
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const notify = useCallback((message, tone = "info") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const openModal = useCallback((name, preset = null) => {
    setModalPreset(preset);
    setActiveModal(name);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setModalPreset(null);
  }, []);

  const openClientPortal = useCallback(() => {
    if (typeof window !== "undefined" && !isPortalUrl()) {
      window.history.pushState({}, "", "/portal");
    }
    setIsPortal(true);
  }, []);

  const setRole = useCallback(
    (role) => {
      if (role === "customer") {
        openClientPortal();
        return;
      }
      setState((prev) => ({ ...prev, role }));
      if (isPortal) {
        if (typeof window !== "undefined" && isPortalUrl()) {
          window.history.pushState({}, "", "/");
        }
        setIsPortal(false);
      }
      if (activeNav === "portal") {
        setActiveNav("dashboard");
      }
    },
    [activeNav, isPortal, openClientPortal],
  );

  const setActiveEmployeeId = useCallback((employeeId) => {
    setState((prev) => ({ ...prev, activeEmployeeId: employeeId }));
  }, []);

  const currentActorName = useMemo(() => {
    if (state.role === "admin") {
      const admin = state.team.find((m) => m.accessRole === "Admin") || state.team[0];
      return admin ? `${admin.name} (Admin)` : "Admin";
    }
    if (state.role === "customer") return "Customer Portal";
    const emp = state.team.find((m) => m.id === state.activeEmployeeId);
    return emp ? emp.name : "Team Member";
  }, [state.role, state.activeEmployeeId, state.team]);

  const pushActivity = (prev, actor, action, targetType, targetId) => {
    const activityTimeZone = getTimeZone(prev.settings?.timezone);
    return [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: formatActivityTimestamp(new Date(), activityTimeZone),
        actor,
        action,
        targetType,
        targetId,
      },
      ...prev.activities.slice(0, 29),
    ];
  };

  // --- Clients ---
  const addClient = useCallback(
    (payload) => {
      const id = `cli-${Date.now().toString().slice(-4)}`;
      const newClient = {
        id,
        businessName: payload.businessName.trim(),
        ownerName: payload.ownerName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        category: payload.category,
        location: payload.location.trim(),
        plan: payload.plan,
        onboardingDate: payload.onboardingDate || todayISO,
        assignedEmployeeId: payload.assignedEmployeeId || "emp-4",
        status: payload.status || "Onboarding",
        outlets: Number(payload.outlets) || 1,
        monthlyVolume: payload.monthlyVolume || "₹1.5L",
        notes: [],
      };
      setState((prev) => ({
        ...prev,
        clients: [newClient, ...prev.clients],
        activities: pushActivity(
          prev,
          currentActorName,
          `added new client ${newClient.businessName} (${newClient.plan})`,
          "client",
          id,
        ),
      }));
      notify(`Added ${newClient.businessName} to clients`, "success");
      return newClient;
    },
    [currentActorName, notify, todayISO],
  );

  const updateClient = useCallback(
    (clientId, updates) => {
      setState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) => (c.id === clientId ? { ...c, ...updates } : c)),
      }));
      notify("Client details updated", "success");
    },
    [notify],
  );

  const addClientNote = useCallback(
    (clientId, text) => {
      if (!text.trim()) return;
      const authorId = state.role === "admin" ? "emp-1" : state.activeEmployeeId;
      const note = {
        id: `cn-${Date.now()}`,
        authorId,
        createdAt: nowStamp(timeZone),
        text: text.trim(),
      };
      setState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId ? { ...c, notes: [note, ...(c.notes || [])] } : c,
        ),
      }));
      notify("Internal note saved", "success");
    },
    [state.role, state.activeEmployeeId, notify, timeZone],
  );

  // --- Grievances ---
  const createGrievance = useCallback(
    (payload) => {
      const maxNum = state.grievances.reduce((max, g) => {
        const match = String(g.id || "").match(/GRV-(\d+)/);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 1048);
      const id = `GRV-${maxNum + 1}`;
      const matchedClient = state.clients.find(
        (c) =>
          c.id === payload.clientId ||
          c.businessName.toLowerCase() === payload.businessName.trim().toLowerCase(),
      );
      const newGrievance = {
        id,
        clientId: matchedClient?.id || "",
        topic: payload.topic?.trim() || matchedClient?.businessName || payload.businessName.trim(),
        businessName: matchedClient?.businessName || payload.businessName.trim(),
        contactName: payload.contactName.trim(),
        contactPhone: payload.contactPhone.trim(),
        contactEmail: payload.contactEmail?.trim() || "",
        category: payload.category,
        subject: payload.subject.trim(),
        description: payload.description.trim(),
        observation: payload.observation?.trim() || "",
        priority: payload.priority || "Medium",
        status: payload.status || "Pending",
        preferredAssistance: payload.preferredAssistance || "Remote / Chat",
        triageDecision: "Pending Review",
        assignedEmployeeId: payload.assignedEmployeeId || "",
        loggedBy:
          payload.loggedBy?.trim() ||
          (payload.source === "customer" ? "Client Portal" : currentActorName),
        analyst: payload.analyst?.trim() || "",
        engineer: payload.engineer?.trim() || "",
        dateResolved: payload.dateResolved?.trim() || "",
        developerRemarks: payload.developerRemarks?.trim() || "",
        attachmentName: payload.attachmentName || null,
        createdAt: nowStamp(timeZone),
        updatedAt: nowStamp(timeZone),
        resolutionSummary: "",
        linkedAppointmentId: null,
        notes: [],
      };
      setState((prev) => ({
        ...prev,
        grievances: [newGrievance, ...prev.grievances],
        activities: pushActivity(
          prev,
          payload.source === "customer" ? newGrievance.businessName : currentActorName,
          `logged grievance ${id} (${newGrievance.category})`,
          "grievance",
          id,
        ),
      }));
      if (payload.source !== "customer") {
        notify(`Grievance ${id} submitted`, "success");
      }
      return newGrievance;
    },
    [state.grievances, state.clients, currentActorName, notify, timeZone],
  );

  const updateGrievance = useCallback(
    (grievanceId, updates) => {
      setState((prev) => {
        const target = prev.grievances.find((g) => g.id === grievanceId);
        const nextGrievances = prev.grievances.map((g) =>
          g.id === grievanceId ? { ...g, ...updates, updatedAt: nowStamp(timeZone) } : g,
        );
        let desc = `updated ${grievanceId}`;
        if (updates.status && target && updates.status !== target.status) {
          desc = `changed ${grievanceId} status to ${updates.status}`;
        } else if (updates.triageDecision && target && updates.triageDecision !== target.triageDecision) {
          desc = `triaged ${grievanceId} as ${updates.triageDecision}`;
        }
        return {
          ...prev,
          grievances: nextGrievances,
          activities: pushActivity(prev, currentActorName, desc, "grievance", grievanceId),
        };
      });
      notify("Grievance updated", "success");
    },
    [currentActorName, notify, timeZone],
  );

  const addGrievanceNote = useCallback(
    (grievanceId, text) => {
      if (!text.trim()) return;
      const authorId = state.role === "admin" ? "emp-1" : state.activeEmployeeId;
      const note = {
        id: `gn-${Date.now()}`,
        authorId,
        createdAt: nowStamp(timeZone),
        text: text.trim(),
      };
      setState((prev) => ({
        ...prev,
        grievances: prev.grievances.map((g) =>
          g.id === grievanceId
            ? { ...g, notes: [...(g.notes || []), note], updatedAt: nowStamp(timeZone) }
            : g,
        ),
      }));
      notify("Note added to grievance", "success");
    },
    [state.role, state.activeEmployeeId, notify, timeZone],
  );

  // --- Appointments & Sessions ---
  const createAppointment = useCallback(
    (payload) => {
      const id = `APT-${2050 + state.appointments.length}`;
      const matchedClient = state.clients.find(
        (c) =>
          c.id === payload.clientId ||
          c.businessName.toLowerCase() === payload.businessName.trim().toLowerCase(),
      );
      const assistanceType = payload.assistanceType || "Online";
      const newApt = {
        id,
        clientId: matchedClient?.id || "",
        businessName: matchedClient?.businessName || payload.businessName.trim(),
        contactPerson: payload.contactPerson.trim(),
        phone: payload.phone.trim(),
        address: payload.address?.trim() || matchedClient?.location || "",
        assistanceType,
        sessionCategory: payload.sessionCategory || "Follow-up",
        purpose: payload.purpose,
        date: payload.date,
        time: payload.time,
        durationMins: Number(payload.durationMins) || 45,
        assignedEmployeeId: payload.assignedEmployeeId || "",
        locationOrLink:
          payload.locationOrLink?.trim() ||
          (assistanceType === "Online"
            ? "Google Meet (Provisioned upon confirmation)"
            : payload.address?.trim() || matchedClient?.location || "Client Site"),
        status: payload.status || (payload.source === "customer" ? "Requested" : "Confirmed"),
        notes: payload.notes?.trim() || "",
      };

      setState((prev) => {
        const nextGrievances = payload.linkedGrievanceId
          ? prev.grievances.map((g) =>
              g.id === payload.linkedGrievanceId
                ? {
                    ...g,
                    linkedAppointmentId: id,
                    triageDecision:
                      assistanceType === "Physical"
                        ? "Physical Visit Required"
                        : "Online Call Recommended",
                    status: g.status === "New" ? "Assigned" : g.status,
                    updatedAt: nowStamp(timeZone),
                  }
                : g,
            )
          : prev.grievances;

        let nextOnboarding = prev.onboarding;
        if (payload.sessionCategory === "Onboarding" && payload.createOnboardingRecord !== false) {
          const existingOnb = prev.onboarding.find(
            (o) => o.businessName.toLowerCase() === newApt.businessName.toLowerCase(),
          );
          if (!existingOnb) {
            nextOnboarding = [
              {
                id: `ONB-${305 + prev.onboarding.length}`,
                clientId: newApt.clientId,
                businessName: newApt.businessName,
                contactPerson: newApt.contactPerson,
                phone: newApt.phone,
                address: newApt.address,
                assistanceType: newApt.assistanceType,
                purpose: newApt.purpose,
                preferredDate: newApt.date,
                preferredTime: newApt.time,
                assignedEmployeeId: newApt.assignedEmployeeId,
                status: newApt.status,
                message: newApt.notes,
                steps: [
                  { id: "s1", label: "Business profile & GST setup", done: false },
                  { id: "s2", label: "Menu / catalog import", done: false },
                  { id: "s3", label: "POS & printer configuration", done: false },
                  { id: "s4", label: "Staff billing training", done: false },
                  { id: "s5", label: "Go-live verification sign-off", done: false },
                ],
              },
              ...prev.onboarding,
            ];
          }
        }

        return {
          ...prev,
          appointments: [newApt, ...prev.appointments],
          grievances: nextGrievances,
          onboarding: nextOnboarding,
          activities: pushActivity(
            prev,
            payload.source === "customer" ? newApt.businessName : currentActorName,
            `${payload.source === "customer" ? "requested" : "scheduled"} ${assistanceType.toLowerCase()} session ${id} (${newApt.purpose})`,
            "appointment",
            id,
          ),
        };
      });
      if (payload.source !== "customer") {
        notify(`Session ${id} scheduled`, "success");
      }
      return newApt;
    },
    [state.appointments.length, state.clients, currentActorName, notify, timeZone],
  );

  const updateAppointment = useCallback(
    (appointmentId, updates) => {
      setState((prev) => {
        const target = prev.appointments.find((a) => a.id === appointmentId);
        const nextAppointments = prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, ...updates } : a,
        );
        const nextOnboarding = target
          ? prev.onboarding.map((o) =>
              o.businessName === target.businessName &&
              (updates.status || updates.assignedEmployeeId !== undefined)
                ? {
                    ...o,
                    status: updates.status || o.status,
                    assignedEmployeeId:
                      updates.assignedEmployeeId !== undefined
                        ? updates.assignedEmployeeId
                        : o.assignedEmployeeId,
                  }
                : o,
            )
          : prev.onboarding;
        return {
          ...prev,
          appointments: nextAppointments,
          onboarding: nextOnboarding,
          activities: pushActivity(
            prev,
            currentActorName,
            `updated session ${appointmentId}${updates.status ? ` → ${updates.status}` : ""}`,
            "appointment",
            appointmentId,
          ),
        };
      });
      notify("Session updated", "success");
    },
    [currentActorName, notify],
  );

  // --- Onboarding ---
  const updateOnboarding = useCallback(
    (onbId, updates) => {
      setState((prev) => ({
        ...prev,
        onboarding: prev.onboarding.map((o) => (o.id === onbId ? { ...o, ...updates } : o)),
      }));
      notify("Onboarding updated", "success");
    },
    [notify],
  );

  const toggleOnboardingStep = useCallback((onbId, stepId) => {
    setState((prev) => ({
      ...prev,
      onboarding: prev.onboarding.map((o) =>
        o.id === onbId
          ? {
              ...o,
              steps: o.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
            }
          : o,
      ),
    }));
  }, []);

  // --- Tasks ---
  const createTask = useCallback(
    (payload) => {
      const id = `TSK-${408 + state.tasks.length}`;
      const newTask = {
        id,
        title: payload.title.trim(),
        clientId: payload.clientId || "",
        grievanceId: payload.grievanceId || null,
        assignedEmployeeId: payload.assignedEmployeeId || "emp-2",
        priority: payload.priority || "Medium",
        dueDate: payload.dueDate || todayISO,
        status: "Todo",
        notes: payload.notes?.trim() || "",
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        activities: pushActivity(
          prev,
          currentActorName,
          `assigned task "${newTask.title}"`,
          "task",
          id,
        ),
      }));
      notify("Task assigned", "success");
      return newTask;
    },
    [state.tasks.length, currentActorName, notify, todayISO],
  );

  const updateTask = useCallback(
    (taskId, updates) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
      }));
      notify("Task updated", "success");
    },
    [notify],
  );

  // --- Team ---
  const addTeamMember = useCallback(
    (payload) => {
      const id = `emp-${Date.now().toString().slice(-5)}`;
      const responsibilities = Array.isArray(payload.responsibilities)
        ? payload.responsibilities.map((r) => r.trim()).filter(Boolean)
        : String(payload.responsibilities || "")
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean);

      const newMember = {
        id,
        name: payload.name.trim(),
        role: payload.role.trim(),
        accessRole: payload.accessRole || "Employee",
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        avatar: payload.avatar ?? null,
        responsibilities:
          responsibilities.length > 0 ? responsibilities : ["General client support"],
        employmentStatus: payload.employmentStatus || "Active",
        workLocation: payload.workLocation?.trim() || "Bengaluru HQ",
        availabilitySchedule:
          payload.availabilitySchedule?.trim() || "Mon–Sat · 09:30 – 18:30",
        notes: payload.notes?.trim() || "",
      };

      setState((prev) => ({
        ...prev,
        team: [...prev.team, newMember],
        activities: pushActivity(
          prev,
          currentActorName,
          `recruited ${newMember.name} as ${newMember.role}`,
          "team",
          id,
        ),
      }));
      notify(`Added ${newMember.name} to the team`, "success");
      return newMember;
    },
    [currentActorName, notify],
  );

  const updateTeamMember = useCallback(
    (employeeId, updates) => {
      const normalized = { ...updates };
      if (normalized.responsibilities !== undefined && !Array.isArray(normalized.responsibilities)) {
        normalized.responsibilities = String(normalized.responsibilities || "")
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);
      }

      setState((prev) => {
        const target = prev.team.find((m) => m.id === employeeId);
        if (!target) return prev;
        const nextTeam = prev.team.map((m) =>
          m.id === employeeId ? { ...m, ...normalized } : m,
        );
        let desc = `updated ${target.name}'s team profile`;
        if (
          normalized.employmentStatus &&
          normalized.employmentStatus !== target.employmentStatus
        ) {
          desc = `set ${target.name} availability to ${normalized.employmentStatus}`;
        } else if (normalized.role && normalized.role !== target.role) {
          desc = `updated ${target.name}'s role to ${normalized.role}`;
        }
        return {
          ...prev,
          team: nextTeam,
          activities: pushActivity(prev, currentActorName, desc, "team", employeeId),
        };
      });
      notify("Team member updated", "success");
    },
    [currentActorName, notify],
  );

  const removeTeamMember = useCallback(
    (employeeId) => {
      setState((prev) => {
        if (prev.team.length <= 1) return prev;
        const target = prev.team.find((m) => m.id === employeeId);
        const nextTeam = prev.team.filter((m) => m.id !== employeeId);
        const fallbackEmp =
          nextTeam.find((m) => m.accessRole !== "Admin")?.id || nextTeam[0]?.id || "";
        return {
          ...prev,
          team: nextTeam,
          activeEmployeeId:
            prev.activeEmployeeId === employeeId ? fallbackEmp : prev.activeEmployeeId,
          activities: target
            ? pushActivity(
                prev,
                currentActorName,
                `removed ${target.name} from the team roster`,
                "team",
                employeeId,
              )
            : prev.activities,
        };
      });
      notify("Team member removed", "info");
    },
    [currentActorName, notify],
  );

  const updateSettings = useCallback(
    (updates) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      notify("Workspace settings saved", "success");
    },
    [notify],
  );

  const resetSampleData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    notify("Restored default sample dataset", "info");
  }, [notify]);

  const getEmployee = useCallback(
    (id) => state.team.find((m) => m.id === id) || null,
    [state.team],
  );

  const getClient = useCallback(
    (id) => state.clients.find((c) => c.id === id) || null,
    [state.clients],
  );

  const value = {
    state,
    timeZone,
    todayISO,
    currentTime,
    currentDateLabel,
    isPortal,
    openClientPortal,
    activeNav,
    setActiveNav,
    activeModal,
    modalPreset,
    openModal,
    closeModal,
    toasts,
    notify,
    dismissToast,
    setRole,
    setActiveEmployeeId,
    addClient,
    updateClient,
    addClientNote,
    createGrievance,
    updateGrievance,
    addGrievanceNote,
    createAppointment,
    updateAppointment,
    updateOnboarding,
    toggleOnboardingStep,
    createTask,
    updateTask,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    updateSettings,
    resetSampleData,
    getEmployee,
    getClient,
  };

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error("useCRM must be used within <CRMProvider>");
  return ctx;
}
