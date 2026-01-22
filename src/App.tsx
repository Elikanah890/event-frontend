import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/auth";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import InvitationCard from "./pages/InvitationCard";
import NotFound from "./pages/NotFound";

// Dashboard
import DashboardLayout from "./components/layout/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import Events from "./pages/dashboard/Events";
import EventForm from "./pages/dashboard/EventForm";
import EventDetail from "./pages/dashboard/EventDetail";
import Guests from "./pages/dashboard/Guests";
import Invitations from "./pages/dashboard/Invitations";
import Scanner from "./pages/dashboard/Scanner";
import Analytics from "./pages/dashboard/Analytics";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      
      {/* Guest invitation (no auth required) */}
      <Route path="/invitation/:token" element={<InvitationCard />} />
      
      {/* Protected dashboard routes */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><DashboardHome /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/events" element={<ProtectedRoute><DashboardLayout><Events /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/events/new" element={<ProtectedRoute><DashboardLayout><EventForm /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/events/:id" element={<ProtectedRoute><DashboardLayout><EventDetail /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/events/:id/edit" element={<ProtectedRoute><DashboardLayout><EventForm /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/guests" element={<ProtectedRoute><DashboardLayout><Guests /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/invitations" element={<ProtectedRoute><DashboardLayout><Invitations /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/scanner" element={<ProtectedRoute><DashboardLayout><Scanner /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/analytics" element={<ProtectedRoute><DashboardLayout><Analytics /></DashboardLayout></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
