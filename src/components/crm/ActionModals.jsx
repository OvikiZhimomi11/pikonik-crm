import { useEffect, useRef, useState } from "react";
import { Camera, Upload } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  AVATAR_PRESETS,
  BUSINESS_CATEGORIES,
  CLIENT_STATUSES,
  ISSUE_CATEGORIES,
  ONSITE_PURPOSES,
  ONLINE_PURPOSES,
  PRIORITY_LEVELS,
  SUBSCRIPTION_PLANS,
  TEAM_AVAILABILITY_STATUSES,
  TEAM_ROLE_SUGGESTIONS,
} from "@/data/sampleData";
import { Avatar, ModalDialog } from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold";

const labelClass = "block text-xs font-medium text-foreground mb-1";

function AddClientModal() {
  const { state, activeModal, closeModal, addClient, todayISO } = useCRM();
  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    email: "",
    category: BUSINESS_CATEGORIES[0],
    location: "",
    plan: SUBSCRIPTION_PLANS[1],
    onboardingDate: todayISO,
    assignedEmployeeId: state.team[3]?.id || "emp-4",
    status: CLIENT_STATUSES[1],
    outlets: 1,
  });
  const previousTodayRef = useRef(todayISO);

  useEffect(() => {
    setForm((currentForm) =>
      currentForm.onboardingDate === previousTodayRef.current
        ? { ...currentForm, onboardingDate: todayISO }
        : currentForm,
    );
    previousTodayRef.current = todayISO;
  }, [todayISO]);

  if (activeModal !== "add-client") return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.ownerName.trim()) return;
    addClient(form);
    closeModal();
  };

  return (
    <ModalDialog
      open
      onClose={closeModal}
      title="Add New Pikonik Client"
      subtitle="Register a merchant business into the Pikonik CRM directory."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Business Name *</label>
            <input
              required
              className={inputClass}
              placeholder="e.g. Third Wave Bakery"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Owner / Contact Person *</label>
            <input
              required
              className={inputClass}
              placeholder="e.g. Aditi Verma"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Phone Number *</label>
            <input
              required
              className={inputClass}
              placeholder="+91 98450 00000"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              className={inputClass}
              placeholder="owner@business.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Business Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {BUSINESS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Location / City *</label>
            <input
              required
              className={inputClass}
              placeholder="Indiranagar, Bengaluru"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Pikonik Plan</label>
            <select
              className={inputClass}
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
            >
              {SUBSCRIPTION_PLANS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {CLIENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Onboarding Date</label>
            <input
              type="date"
              className={inputClass}
              value={form.onboardingDate}
              onChange={(e) => setForm({ ...form, onboardingDate: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Assigned Employee</label>
            <select
              className={inputClass}
              value={form.assignedEmployeeId}
              onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
            >
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Outlets Count</label>
            <input
              type="number"
              min="1"
              className={inputClass}
              value={form.outlets}
              onChange={(e) => setForm({ ...form, outlets: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Save Client</Button>
        </div>
      </form>
    </ModalDialog>
  );
}

function CreateGrievanceForm() {
  const { state, modalPreset, closeModal, createGrievance } = useCRM();
  const presetClient = modalPreset?.clientId
    ? state.clients.find((c) => c.id === modalPreset.clientId)
    : null;
  const [form, setForm] = useState(() => ({
    clientId: presetClient?.id || "",
    businessName: presetClient?.businessName || "",
    contactName: presetClient?.ownerName || "",
    contactPhone: presetClient?.phone || "",
    category: ISSUE_CATEGORIES[0],
    subject: "",
    description: "",
    priority: "Medium",
    preferredAssistance: "Remote / Chat",
    assignedEmployeeId: "",
    attachmentName: "",
  }));

  const handleClientPick = (cid) => {
    const c = state.clients.find((item) => item.id === cid);
    setForm((prev) => ({
      ...prev,
      clientId: cid,
      businessName: c ? c.businessName : prev.businessName,
      contactName: c ? c.ownerName : prev.contactName,
      contactPhone: c ? c.phone : prev.contactPhone,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.subject.trim()) return;
    createGrievance(form);
    closeModal();
  };

  return (
    <ModalDialog
      open
      onClose={closeModal}
      title="Log Customer Grievance"
      subtitle="Grievances enter as New for team review before deciding on remote fix, call, or visit."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Select Existing Client (optional)</label>
          <select
            className={inputClass}
            value={form.clientId}
            onChange={(e) => handleClientPick(e.target.value)}
          >
            <option value="">-- Enter business manually or pick client --</option>
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.businessName} ({c.location})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Business Name *</label>
            <input
              required
              className={inputClass}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Person *</label>
            <input
              required
              className={inputClass}
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Phone / Contact Info *</label>
            <input
              required
              className={inputClass}
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Issue Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Issue Summary *</label>
          <input
            required
            className={inputClass}
            placeholder="Brief headline of the customer issue"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
        </div>

        <div>
          <label className={labelClass}>Issue Description *</label>
          <textarea
            required
            rows={3}
            className={inputClass}
            placeholder="Steps to reproduce, bill numbers, or device error details..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Priority</label>
            <select
              className={inputClass}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Preferred Assistance</label>
            <select
              className={inputClass}
              value={form.preferredAssistance}
              onChange={(e) => setForm({ ...form, preferredAssistance: e.target.value })}
            >
              <option value="Remote / Chat">Remote / Chat</option>
              <option value="Online Call">Online Call</option>
              <option value="Physical Visit">Physical Visit</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Assign Employee</label>
            <select
              className={inputClass}
              value={form.assignedEmployeeId}
              onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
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

        <div>
          <label className={labelClass}>Screenshot / Attachment Reference (optional)</label>
          <input
            type="file"
            className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary/60 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-secondary"
            onChange={(e) =>
              setForm({ ...form, attachmentName: e.target.files?.[0]?.name || "" })
            }
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Create Grievance</Button>
        </div>
      </form>
    </ModalDialog>
  );
}

function ScheduleSessionForm() {
  const { state, modalPreset, closeModal, createAppointment, todayISO } = useCRM();
  const presetClient = modalPreset?.clientId
    ? state.clients.find((c) => c.id === modalPreset.clientId)
    : null;
  const defaultType = modalPreset?.assistanceType || "Online";
  const [form, setForm] = useState(() => ({
    clientId: presetClient?.id || "",
    businessName: modalPreset?.businessName || presetClient?.businessName || "",
    contactPerson: modalPreset?.contactPerson || presetClient?.ownerName || "",
    phone: modalPreset?.phone || presetClient?.phone || "",
    address: modalPreset?.address || presetClient?.location || "",
    assistanceType: defaultType,
    sessionCategory: modalPreset?.sessionCategory || "Onboarding",
    purpose: defaultType === "Physical" ? ONSITE_PURPOSES[0] : ONLINE_PURPOSES[0],
    date: modalPreset?.date || todayISO,
    time: "15:00",
    durationMins: defaultType === "Physical" ? 60 : 45,
    assignedEmployeeId: defaultType === "Physical" ? "emp-3" : "emp-4",
    notes: modalPreset?.notes || "",
    linkedGrievanceId: modalPreset?.linkedGrievanceId || null,
  }));

  const purposes = form.assistanceType === "Physical" ? ONSITE_PURPOSES : ONLINE_PURPOSES;

  const handleClientPick = (cid) => {
    const c = state.clients.find((item) => item.id === cid);
    if (!c) {
      setForm((prev) => ({ ...prev, clientId: "" }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      clientId: cid,
      businessName: c.businessName,
      contactPerson: c.ownerName,
      phone: c.phone,
      address: c.location,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.date || !form.time) return;
    createAppointment(form);
    closeModal();
  };

  return (
    <ModalDialog
      open
      onClose={closeModal}
      title="Schedule Online or On-site Session"
      subtitle={
        form.linkedGrievanceId
          ? `Creating follow-up session linked to ${form.linkedGrievanceId}`
          : "Book an onboarding walkthrough, support call, or physical field visit."
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Assistance Mode</label>
          <div className="grid grid-cols-2 gap-2">
            {["Online", "Physical"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    assistanceType: mode,
                    purpose: mode === "Physical" ? ONSITE_PURPOSES[0] : ONLINE_PURPOSES[0],
                    assignedEmployeeId: mode === "Physical" ? "emp-3" : "emp-4",
                  })
                }
                className={`rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  form.assistanceType === mode
                    ? "border-brand-gold bg-secondary text-foreground font-bold"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                }`}
              >
                {mode === "Online"
                  ? "Online Assistance (Google Meet / Call)"
                  : "Physical / On-site Visit"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Select Client</label>
            <select
              className={inputClass}
              value={form.clientId}
              onChange={(e) => handleClientPick(e.target.value)}
            >
              <option value="">-- Choose client or enter below --</option>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.businessName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Session Type</label>
            <select
              className={inputClass}
              value={form.sessionCategory}
              onChange={(e) => setForm({ ...form, sessionCategory: e.target.value })}
            >
              <option value="Onboarding">Onboarding Session</option>
              <option value="Follow-up">Follow-up Appointment</option>
              <option value="Support Visit">Support Session</option>
              <option value="Training">Staff Training</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Business Name *</label>
            <input
              required
              className={inputClass}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Contact Person *</label>
            <input
              required
              className={inputClass}
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Phone *</label>
            <input
              required
              className={inputClass}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Purpose of Meeting</label>
            <select
              className={inputClass}
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            >
              {purposes.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Business Address</label>
          <input
            className={inputClass}
            placeholder="Street, area, city"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Date *</label>
            <input
              type="date"
              required
              className={inputClass}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Time *</label>
            <input
              type="time"
              required
              className={inputClass}
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Assigned Employee</label>
            <select
              className={inputClass}
              value={form.assignedEmployeeId}
              onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
            >
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Session Notes</label>
          <textarea
            rows={2}
            className={inputClass}
            placeholder="Hardware items to bring, agenda, or client preferences..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Confirm &amp; Schedule</Button>
        </div>
      </form>
    </ModalDialog>
  );
}

function CreateTaskModal() {
  const { state, activeModal, closeModal, createTask, todayISO } = useCRM();
  const [form, setForm] = useState({
    title: "",
    clientId: "",
    assignedEmployeeId: "emp-2",
    priority: "Medium",
    dueDate: todayISO,
    notes: "",
  });
  const previousTodayRef = useRef(todayISO);

  useEffect(() => {
    setForm((currentForm) =>
      currentForm.dueDate === previousTodayRef.current
        ? { ...currentForm, dueDate: todayISO }
        : currentForm,
    );
    previousTodayRef.current = todayISO;
  }, [todayISO]);

  if (activeModal !== "create-task") return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    createTask(form);
    closeModal();
  };

  return (
    <ModalDialog
      open
      onClose={closeModal}
      title="Assign Team Task"
      subtitle="Create a work assignment with priority and due date."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Task Title *</label>
          <input
            required
            className={inputClass}
            placeholder="e.g. Configure barcode sticker template for Yimi Cafe"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Assign To</label>
            <select
              className={inputClass}
              value={form.assignedEmployeeId}
              onChange={(e) => setForm({ ...form, assignedEmployeeId: e.target.value })}
            >
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Related Client (optional)</label>
            <select
              className={inputClass}
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            >
              <option value="">General internal task</option>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.businessName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Priority</label>
            <select
              className={inputClass}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Due Date</label>
            <input
              type="date"
              className={inputClass}
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Instructions / Notes</label>
          <textarea
            rows={2}
            className={inputClass}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit">Assign Task</Button>
        </div>
      </form>
    </ModalDialog>
  );
}

const SUGGESTED_RESPONSIBILITIES = [
  "Billing & GST grievances",
  "Printer & POS setup",
  "New merchant onboarding",
  "On-site troubleshooting",
  "Remote diagnostics",
  "In-store staff training",
  "Account escalations",
  "Subscription queries",
];

function resizeAvatarImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Canvas unavailable"));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Invalid image file"));
    };
    img.src = objectUrl;
  });
}

function TeamMemberFormModal() {
  const {
    state,
    activeModal,
    modalPreset,
    closeModal,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
  } = useCRM();

  const isEdit = activeModal === "edit-team-member";
  const existingMember = isEdit
    ? state.team.find((m) => m.id === modalPreset?.employeeId) || null
    : null;

  const fileInputRef = useRef(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [form, setForm] = useState(() => ({
    name: existingMember?.name || "",
    role: existingMember?.role || TEAM_ROLE_SUGGESTIONS[1],
    accessRole: existingMember?.accessRole || "Employee",
    employmentStatus: existingMember?.employmentStatus || "Active",
    availabilitySchedule:
      existingMember?.availabilitySchedule || "Mon–Sat · 09:30 – 18:30",
    phone: existingMember?.phone || "",
    email: existingMember?.email || "",
    workLocation: existingMember?.workLocation || "Bengaluru HQ",
    avatar: existingMember?.avatar ?? null,
    responsibilitiesText: existingMember?.responsibilities?.join(", ") || "",
    notes: existingMember?.notes || "",
  }));

  const currentResponsibilities = form.responsibilitiesText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const toggleSuggestedResponsibility = (item) => {
    const exists = currentResponsibilities.some(
      (r) => r.toLowerCase() === item.toLowerCase(),
    );
    const next = exists
      ? currentResponsibilities.filter((r) => r.toLowerCase() !== item.toLowerCase())
      : [...currentResponsibilities, item];
    setForm((prev) => ({ ...prev, responsibilitiesText: next.join(", ") }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }
    try {
      const dataUrl = await resizeAvatarImage(file);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setForm((prev) => ({ ...prev, avatar: reader.result }));
        } else {
          setPhotoError("Could not read that image. Try another photo.");
        }
      };
      reader.onerror = () => setPhotoError("Could not read that image. Try another photo.");
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.phone.trim() || !form.email.trim()) {
      return;
    }

    const payload = {
      name: form.name,
      role: form.role,
      accessRole: form.accessRole,
      employmentStatus: form.employmentStatus,
      availabilitySchedule: form.availabilitySchedule,
      phone: form.phone,
      email: form.email,
      workLocation: form.workLocation,
      avatar: form.avatar,
      responsibilities: currentResponsibilities,
      notes: form.notes,
    };

    if (isEdit && existingMember) {
      updateTeamMember(existingMember.id, payload);
    } else {
      addTeamMember(payload);
    }
    closeModal();
  };

  const handleRemove = () => {
    if (!existingMember || state.team.length <= 1) return;
    if (!confirmRemove) {
      setConfirmRemove(true);
      return;
    }
    removeTeamMember(existingMember.id);
    closeModal();
  };

  return (
    <ModalDialog
      open
      onClose={closeModal}
      title={isEdit ? `Edit ${existingMember?.name || "Team Member"}` : "Add New Team Member"}
      subtitle={
        isEdit
          ? "Update profile picture, assigned role, availability, contact details, and responsibilities."
          : "Recruit a new team member, upload a profile picture, assign their role, and set availability."
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Profile Picture Selector */}
        <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <Avatar
                src={form.avatar}
                name={form.name || "New Member"}
                className="h-16 w-16 text-base"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile picture"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-full bg-card px-3 text-xs"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {form.avatar ? "Change Photo" : "Upload Photo"}
                </Button>
                {form.avatar ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setForm((prev) => ({ ...prev, avatar: null }))}
                  >
                    Use Initials
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-muted-foreground">Or choose portrait:</span>
                <div className="flex items-center gap-1.5">
                  {AVATAR_PRESETS.map((preset) => {
                    const selected = form.avatar === preset.src;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, avatar: preset.src }))}
                        aria-label={`Choose ${preset.label}`}
                        className={`rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
                          selected
                            ? "ring-2 ring-brand-gold ring-offset-2 ring-offset-background"
                            : "opacity-80 hover:opacity-100"
                        }`}
                      >
                        <Avatar src={preset.src} name={preset.label} size="sm" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {photoError ? (
                <p className="text-[11px] text-destructive">{photoError}</p>
              ) : null}
            </div>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              required
              className={inputClass}
              placeholder="e.g. Sneha Kapoor"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Assigned Role *</label>
            <input
              required
              list="pikonik-role-suggestions"
              className={inputClass}
              placeholder="e.g. Onboarding Specialist"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
            <datalist id="pikonik-role-suggestions">
              {TEAM_ROLE_SUGGESTIONS.map((roleOpt) => (
                <option key={roleOpt} value={roleOpt} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Availability Status</label>
            <select
              className={inputClass}
              value={form.employmentStatus}
              onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })}
            >
              {TEAM_AVAILABILITY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>CRM Access Level</label>
            <select
              className={inputClass}
              value={form.accessRole}
              onChange={(e) => setForm({ ...form, accessRole: e.target.value })}
            >
              <option value="Employee">Team Member</option>
              <option value="Admin">Admin / Owner</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Base Location</label>
            <input
              className={inputClass}
              placeholder="Bengaluru HQ / Remote"
              value={form.workLocation}
              onChange={(e) => setForm({ ...form, workLocation: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Availability Schedule</label>
          <input
            className={inputClass}
            placeholder="e.g. Mon–Sat · 09:30 – 18:30"
            value={form.availabilitySchedule}
            onChange={(e) => setForm({ ...form, availabilitySchedule: e.target.value })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Phone Number *</label>
            <input
              required
              className={inputClass}
              placeholder="+91 98450 00000"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Work Email *</label>
            <input
              required
              type="email"
              className={inputClass}
              placeholder="name@pikonik.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Responsibilities (comma-separated)</label>
          <input
            className={inputClass}
            placeholder="e.g. Billing & GST grievances, Merchant onboarding"
            value={form.responsibilitiesText}
            onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTED_RESPONSIBILITIES.map((item) => {
              const selected = currentResponsibilities.some(
                (r) => r.toLowerCase() === item.toLowerCase(),
              );
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSuggestedResponsibility(item)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                    selected
                      ? "border-brand-gold bg-secondary text-brand-bronze font-bold"
                      : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelClass}>Notes (optional)</label>
          <textarea
            rows={2}
            className={inputClass}
            placeholder="Languages spoken, field territory, or special expertise..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <div>
            {isEdit && existingMember && state.team.length > 1 ? (
              <Button
                type="button"
                variant={confirmRemove ? "destructive" : "outline"}
                onClick={handleRemove}
                className="text-xs"
              >
                {confirmRemove ? "Confirm Remove Member" : "Remove Member"}
              </Button>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save Changes" : "Recruit Member"}</Button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}

export function ActionModals() {
  const { activeModal } = useCRM();
  return (
    <>
      <AddClientModal />
      {activeModal === "create-grievance" ? <CreateGrievanceForm /> : null}
      {activeModal === "schedule-session" ? <ScheduleSessionForm /> : null}
      <CreateTaskModal />
      {activeModal === "add-team-member" || activeModal === "edit-team-member" ? (
        <TeamMemberFormModal />
      ) : null}
    </>
  );
}
