import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Components
import { AppSidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

// Pages
import NotFound from "@/pages/not-found";
import { LandingPage } from "@/pages/LandingPage";
import { Dashboard } from "@/pages/Dashboard";
import { Leads } from "@/pages/Leads";
import { LeadDetail } from "@/pages/LeadDetail";
import { Appointments } from "@/pages/Appointments";
import { AiAssistant } from "@/pages/AiAssistant";
import { AuditLogs } from "@/pages/AuditLogs";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/leads" component={Leads}/>
      <Route path="/leads/:id" component={LeadDetail}/>
      <Route path="/appointments" component={Appointments}/>
      <Route path="/ai" component={AiAssistant}/>
      <Route path="/audit" component={AuditLogs}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Toaster />
        <LandingPage />
      </>
    );
  }

  return (
    <>
      <TooltipProvider>
        <SidebarProvider style={{ "--sidebar-width": "17rem" } as React.CSSProperties}>
          <div className="flex h-screen w-full bg-background overflow-hidden">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              <Header />
              <main className="flex-1 overflow-y-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
