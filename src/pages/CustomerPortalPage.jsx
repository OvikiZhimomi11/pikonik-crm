import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2 } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import {
  ISSUE_CATEGORIES,
  ONSITE_PURPOSES,
  ONLINE_PURPOSES,
  PRIORITY_LEVELS,
} from "@/data/sampleData";
import { SegmentedTabs } from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold";

export function CustomerPortalPage() {
  const { createGrievance, createAppointment, todayISO } = useCRM();
  const [tab, setTab] = useState("grievance"); // "grievance" | "onboarding"
  const [submittedReceipt, setSubmittedReceipt] = useState(null);

  const [grvForm, setGrvForm] = useState({
    businessName: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    category: ISSUE_CATEGORIES[0],
    subject: "",
    description: "",
    priority: "Medium",
    preferredAssistance: "Remote / Chat",
    attachmentName: "",
  });

  const [aptForm, setAptForm] = useState({
    businessName: "",
    contactPerson: "",
    phone: "",
    address: "",
    assistanceType: "Online",
    sessionCategory: "Onboarding",
    purpose: ONLINE_PURPOSES[0],
    date: todayISO,
    time: "11:00",
    notes: "",
  });
  const previousTodayRef = useRef(todayISO);

  useEffect(() => {
    setAptForm((currentForm) =>
      currentForm.date === previousTodayRef.current
        ? { ...currentForm, date: todayISO }
        : currentForm,
    );
    previousTodayRef.current = todayISO;
  }, [todayISO]);

  const handleSubmitGrievance = (e) => {
    e.preventDefault();
    if (!grvForm.businessName.trim() || !grvForm.subject.trim()) return;
    const created = createGrievance({ ...grvForm, source: "customer" });
    setSubmittedReceipt({
      kind: "grievance",
      id: created.id,
      businessName: created.businessName,
      category: created.category,
      subject: created.subject,
      statusLabel: "Submitted to Pikonik Team",
    });
    setGrvForm({
      businessName: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      category: ISSUE_CATEGORIES[0],
      subject: "",
      description: "",
      priority: "Medium",
      preferredAssistance: "Remote / Chat",
      attachmentName: "",
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmitAppointment = (e) => {
    e.preventDefault();
    if (!aptForm.businessName.trim() || !aptForm.contactPerson.trim()) return;
    const created = createAppointment({ ...aptForm, source: "customer" });
    setSubmittedReceipt({
      kind: "onboarding",
      id: created.id,
      businessName: created.businessName,
      category: `${aptForm.assistanceType} Session`,
      subject: created.purpose,
      statusLabel: "Submitted to Pikonik Team",
    });
    setAptForm({
      businessName: "",
      contactPerson: "",
      phone: "",
      address: "",
      assistanceType: "Online",
      sessionCategory: "Onboarding",
      purpose: ONLINE_PURPOSES[0],
      date: todayISO,
      time: "11:00",
      notes: "",
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBackToPortal = () => {
    setSubmittedReceipt(null);
    setTab("grievance");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Independent Client-Facing Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={handleBackToPortal}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-brand-gold shrink-0"
              aria-hidden="true"
            />
            <span className="font-display text-2xl font-medium leading-none tracking-tight text-foreground whitespace-nowrap">
              Pikonik
            </span>
          </button>
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            Client Support Portal
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 md:py-12">
        {submittedReceipt ? (
          <section
            aria-live="polite"
            className="animate-portal-enter mx-auto max-w-2xl rounded-xl border border-border bg-card p-6 sm:p-10 text-center shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
          >
            {/* Prominent Success Icon */}
            <div className="animate-portal-check mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-container ring-8 ring-success/10">
              <Check className="h-8 w-8 text-success" strokeWidth={2.5} aria-hidden="true" />
            </div>

            <h1 className="mt-6 font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-balance">
              {submittedReceipt.kind === "grievance"
                ? "Your Grievance Has Been Submitted!"
                : "Your Request Has Been Submitted!"}
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground">
              {submittedReceipt.kind === "grievance"
                ? "Thank you for reaching out to Pikonik. Your grievance has been successfully submitted to our team. Our team will review your request and get back to you as soon as possible."
                : "Thank you for reaching out to Pikonik. Your onboarding or session request has been successfully submitted to our team. Our team will review your request and get back to you as soon as possible."}
            </p>

            {/* Reference & Status Details separated by clean hairline dividers */}
            <dl className="mt-8 grid grid-cols-1 gap-5 border-y border-border py-5 text-left sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Reference ID
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-foreground tabular-nums">
                  {submittedReceipt.id}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Business
                </dt>
                <dd className="mt-1 truncate text-sm font-medium text-foreground">
                  {submittedReceipt.businessName}
                </dd>
                <dd className="mt-0.5 truncate text-xs text-muted-foreground">
                  {submittedReceipt.category}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Status
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-bold text-success">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submittedReceipt.statusLabel}</span>
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                onClick={handleBackToPortal}
                className="h-11 w-full sm:w-auto rounded-full px-6 text-sm font-bold whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Client Portal
              </Button>
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-bronze">
                Pikonik Customer Support &amp; Onboarding Portal
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-normal tracking-tight text-foreground text-balance">
                How can the Pikonik team help your business today?
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Report a billing, inventory, or printer issue, or request onboarding or an on-site visit.
              </p>

              <div className="mt-5">
                <SegmentedTabs
                  value={tab}
                  onChange={(val) => {
                    setTab(val);
                    setSubmittedReceipt(null);
                  }}
                  options={[
                    { value: "grievance", label: "Submit a Grievance" },
                    { value: "onboarding", label: "Request Onboarding / Visit" },
                  ]}
                />
              </div>
            </div>

            {/* Tab 1: Submit Grievance */}
            {tab === "grievance" ? (
              <form
                onSubmit={handleSubmitGrievance}
                className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
              >
                <div className="border-b border-border pb-3">
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Submit a Customer Grievance
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Our support team reviews every ticket first to resolve remotely or schedule an online/on-site follow-up.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Business Name *
                    </label>
                    <input
                      required
                      className={inputClass}
                      placeholder="e.g. Nagaland Coffee"
                      value={grvForm.businessName}
                      onChange={(e) => setGrvForm({ ...grvForm, businessName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Contact Person *
                    </label>
                    <input
                      required
                      className={inputClass}
                      placeholder="Your name"
                      value={grvForm.contactName}
                      onChange={(e) => setGrvForm({ ...grvForm, contactName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      className={inputClass}
                      placeholder="+91 98450 00000"
                      value={grvForm.contactPhone}
                      onChange={(e) => setGrvForm({ ...grvForm, contactPhone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className={inputClass}
                      placeholder="you@business.in"
                      value={grvForm.contactEmail}
                      onChange={(e) => setGrvForm({ ...grvForm, contactEmail: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Issue Category
                    </label>
                    <select
                      className={inputClass}
                      value={grvForm.category}
                      onChange={(e) => setGrvForm({ ...grvForm, category: e.target.value })}
                    >
                      {ISSUE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Priority
                    </label>
                    <select
                      className={inputClass}
                      value={grvForm.priority}
                      onChange={(e) => setGrvForm({ ...grvForm, priority: e.target.value })}
                    >
                      {PRIORITY_LEVELS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Preferred Assistance
                    </label>
                    <select
                      className={inputClass}
                      value={grvForm.preferredAssistance}
                      onChange={(e) =>
                        setGrvForm({ ...grvForm, preferredAssistance: e.target.value })
                      }
                    >
                      <option value="Remote / Chat">Remote / Chat</option>
                      <option value="Online Call">Online Call</option>
                      <option value="Physical Visit">Physical Visit</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Issue Subject *
                  </label>
                  <input
                    required
                    className={inputClass}
                    placeholder="Short summary of the problem"
                    value={grvForm.subject}
                    onChange={(e) => setGrvForm({ ...grvForm, subject: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Detailed Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    className={inputClass}
                    placeholder="Share invoice numbers, printer model, or what happened before the error..."
                    value={grvForm.description}
                    onChange={(e) => setGrvForm({ ...grvForm, description: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Screenshot or Attachment (optional)
                  </label>
                  <input
                    type="file"
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 py-1.5 file:text-xs file:font-medium file:text-foreground"
                    onChange={(e) =>
                      setGrvForm({ ...grvForm, attachmentName: e.target.files?.[0]?.name || "" })
                    }
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-border">
                  <Button type="submit" className="h-10 rounded-full px-6">
                    Submit Grievance
                  </Button>
                </div>
              </form>
            ) : null}

            {/* Tab 2: Request Onboarding / Online Meeting / Physical Visit */}
            {tab === "onboarding" ? (
              <form
                onSubmit={handleSubmitAppointment}
                className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
              >
                <div className="border-b border-border pb-3">
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Request Onboarding or Assistance Session
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Choose an online Google Meet walkthrough or request a physical on-site engineer visit.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">
                    Assistance Type
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        id: "Online",
                        title: "Online Assistance",
                        desc: "Google Meet or phone call for remote setup, training & demos",
                      },
                      {
                        id: "Physical",
                        title: "Physical / On-site Assistance",
                        desc: "On-site visit for software setup, staff training & printer config",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAptForm({
                            ...aptForm,
                            assistanceType: opt.id,
                            purpose:
                              opt.id === "Physical" ? ONSITE_PURPOSES[0] : ONLINE_PURPOSES[0],
                          })
                        }
                        className={`rounded-lg border p-3.5 text-left transition-colors ${
                          aptForm.assistanceType === opt.id
                            ? "border-brand-gold bg-secondary"
                            : "border-border bg-card hover:bg-secondary/45"
                        }`}
                      >
                        <p className="text-xs font-bold text-foreground">{opt.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Business Name *
                    </label>
                    <input
                      required
                      className={inputClass}
                      value={aptForm.businessName}
                      onChange={(e) => setAptForm({ ...aptForm, businessName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Contact Person *
                    </label>
                    <input
                      required
                      className={inputClass}
                      value={aptForm.contactPerson}
                      onChange={(e) => setAptForm({ ...aptForm, contactPerson: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      className={inputClass}
                      value={aptForm.phone}
                      onChange={(e) => setAptForm({ ...aptForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Purpose of Meeting
                    </label>
                    <select
                      className={inputClass}
                      value={aptForm.purpose}
                      onChange={(e) => setAptForm({ ...aptForm, purpose: e.target.value })}
                    >
                      {(aptForm.assistanceType === "Physical"
                        ? ONSITE_PURPOSES
                        : ONLINE_PURPOSES
                      ).map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Business Address *
                  </label>
                  <input
                    required
                    className={inputClass}
                    placeholder="Shop number, street, area, city"
                    value={aptForm.address}
                    onChange={(e) => setAptForm({ ...aptForm, address: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Session Category
                    </label>
                    <select
                      className={inputClass}
                      value={aptForm.sessionCategory}
                      onChange={(e) =>
                        setAptForm({ ...aptForm, sessionCategory: e.target.value })
                      }
                    >
                      <option value="Onboarding">New Business Onboarding</option>
                      <option value="Training">Staff Training</option>
                      <option value="Follow-up">Follow-up Consultation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      className={inputClass}
                      value={aptForm.date}
                      onChange={(e) => setAptForm({ ...aptForm, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Preferred Time *
                    </label>
                    <input
                      type="time"
                      required
                      className={inputClass}
                      value={aptForm.time}
                      onChange={(e) => setAptForm({ ...aptForm, time: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Additional Message
                  </label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    placeholder="Tell us how many terminals or staff members will participate..."
                    value={aptForm.notes}
                    onChange={(e) => setAptForm({ ...aptForm, notes: e.target.value })}
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-border">
                  <Button type="submit" className="h-10 rounded-full px-6">
                    Submit Assistance Request
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
