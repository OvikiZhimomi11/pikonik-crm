import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useCRM } from "@/context/CRMContext";
import { PageHeader } from "@/components/crm/SharedUI";
import { Button } from "@/components/ui/button";

export function SettingsPage() {
  const { state, updateSettings, resetSampleData } = useCRM();
  const [form, setForm] = useState(state.settings);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        subtitle="Configure workspace defaults and manage sample data."
      />

      {/* Workspace Settings */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-[0_1px_2px_rgba(33,26,24,0.04)]"
      >
        <div className="border-b border-border pb-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Workspace Operations Profile
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Workspace Name
            </label>
            <input
              className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              value={form.workspaceName}
              onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Support Inbox Email
            </label>
            <input
              className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Operating Timezone
            </label>
            <input
              className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Support Hours
            </label>
            <input
              className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground focus:border-brand-gold focus:outline-none"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" className="h-9 rounded-full px-5 text-xs">
            Save workspace settings
          </Button>
        </div>
      </form>

      {/* Reset Sample Data */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(33,26,24,0.04)]">
        <div>
          <h2 className="font-display text-lg text-foreground">
            Sample Dataset
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Restore all sample clients, grievances, onboarding pipelines, appointments, and tasks.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 rounded-full px-4 text-xs"
          onClick={resetSampleData}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset sample data
        </Button>
      </section>
    </div>
  );
}
