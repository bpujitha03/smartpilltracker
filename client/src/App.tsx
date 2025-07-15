import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { getAuthState, type AuthState } from "./lib/auth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Patients from "@/pages/patients";
import Prescriptions from "@/pages/prescriptions";
import Monitoring from "@/pages/monitoring";
import Dispensing from "@/pages/dispensing";
import Reports from "@/pages/reports";
import Navigation from "@/components/navigation";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(getAuthState());

  useEffect(() => {
    const checkAuth = () => {
      setAuthState(getAuthState());
    };
    
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  if (!authState.isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={authState.user} />
      <div className="flex">
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

function Router() {
  const [authState, setAuthState] = useState<AuthState>(getAuthState());

  useEffect(() => {
    const checkAuth = () => {
      setAuthState(getAuthState());
    };
    
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  if (!authState.isAuthenticated) {
    return <Login />;
  }

  return (
    <Switch>
      <Route path="/" component={() => <ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/patients" component={() => <ProtectedRoute><Patients /></ProtectedRoute>} />
      <Route path="/prescriptions" component={() => <ProtectedRoute><Prescriptions /></ProtectedRoute>} />
      <Route path="/monitoring" component={() => <ProtectedRoute><Monitoring /></ProtectedRoute>} />
      <Route path="/dispensing" component={() => <ProtectedRoute><Dispensing /></ProtectedRoute>} />
      <Route path="/reports" component={() => <ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
