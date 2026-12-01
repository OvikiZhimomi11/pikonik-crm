import { useEffect } from "react";
import { X } from "lucide-react";
import { CRMProvider, useCRM } from "@/context/CRMContext";
import { MainLayout } from "@/components/crm/MainLayout";
import { ActionModals } from "@/components/crm/ActionModals";
import { DashboardPage } from "@/pages/DashboardPage";
import { ClientsPage } from "@/pages/ClientsPage";
import { GrievancesPage } from "@/pages/GrievancesPage";
import { CalendarPage } from "@/pages/CalendarPage";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { SessionsPage } from "@/pages/SessionsPage";
import { TeamPage } from "@/pages/TeamPage";
import { TasksPage } from "@/pages/TasksPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { CustomerPortalPage } from "@/pages/CustomerPortalPage";

function ToastStack() {
  const { toasts, dismissToast } = useCRM();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center justify-between gap-3 rounded-lg border border-border bg-primary px-4 py-2.5 text-xs font-medium text-background shadow-lg"
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-brand-gold hover:opacity-80"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function CRMShell() {
  const { isPortal, activeNav } = useCRM();

  useEffect(() => {
    document.title = isPortal
      ? "Pikonik — Client Support & Onboarding Portal"
      : "Pikonik — Client CRM";
  }, [isPortal]);

  if (isPortal) {
    return <CustomerPortalPage />;
  }

  const renderPage = () => {
    switch (activeNav) {
      case "dashboard":
        return <DashboardPage />;
      case "clients":
        return <ClientsPage />;
      case "grievances":
        return <GrievancesPage />;
      case "calendar":
        return <CalendarPage />;
      case "onboarding":
        return <OnboardingPage />;
      case "sessions":
        return <SessionsPage />;
      case "team":
        return <TeamPage />;
      case "tasks":
        return <TasksPage />;
      case "reports":
        return <ReportsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <MainLayout>{renderPage()}</MainLayout>
      <ActionModals />
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <CRMProvider>
      <CRMShell />
    </CRMProvider>
  );
}
