import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import NotFound from "./pages/NotFound";
import CitizenDashboard from "./pages/citizen/CitizenDashboard";
import RaiseComplaint from "./pages/citizen/RaiseComplaint";
import MyComplaints from "./pages/citizen/MyComplaints";
import ComplaintDetail from "./pages/citizen/ComplaintDetail";
import FeedbackForm from "./pages/citizen/FeedbackForm";
import AuthorityDashboard from "./pages/authority/AuthorityDashboard";
import FeedbackReceived from "./pages/authority/FeedbackReceived";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AIInsights from "./pages/admin/AIInsights";
import UserManagement from "./pages/admin/UserManagement";
import AnalyticsDashboard from "./pages/admin/AnalyticsDashboard";
import HeatmapView from "./pages/admin/HeatmapView";
import AuthorityApprovals from "./pages/admin/AuthorityApprovals";
import AuthorityPerformance from "./pages/admin/AuthorityPerformance";
import Landing from "./pages/Landing";
import Chatbot from "./components/shared/Chatbot";
import ProfileSettings from "./components/shared/ProfileSettings";
import NotificationsPage from "./pages/Notifications";
import { NotificationProvider } from "@/contexts/NotificationContext";

const queryClient = new QueryClient();

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Citizen routes */}
        <Route path="/citizen" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><CitizenDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/citizen/new" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><RaiseComplaint /></DashboardLayout></ProtectedRoute>} />
        <Route path="/citizen/complaints" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><MyComplaints /></DashboardLayout></ProtectedRoute>} />
        <Route path="/citizen/complaints/:id" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><ComplaintDetail /></DashboardLayout></ProtectedRoute>} />
        <Route path="/citizen/complaints/:id/feedback" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><FeedbackForm /></DashboardLayout></ProtectedRoute>} />
        <Route path="/citizen/profile" element={<ProtectedRoute roles={["citizen"]}><DashboardLayout><ProfileSettings /></DashboardLayout></ProtectedRoute>} />

        {/* Authority routes */}
        <Route path="/authority" element={<ProtectedRoute roles={["authority"]}><DashboardLayout><AuthorityDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/authority/assigned" element={<ProtectedRoute roles={["authority"]}><DashboardLayout><AuthorityDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/authority/feedback" element={<ProtectedRoute roles={["authority"]}><DashboardLayout><FeedbackReceived /></DashboardLayout></ProtectedRoute>} />
        <Route path="/authority/profile" element={<ProtectedRoute roles={["authority"]}><DashboardLayout><ProfileSettings /></DashboardLayout></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><AnalyticsDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/ai-insights" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><AIInsights /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><UserManagement /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/heatmap" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><HeatmapView /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/authority-approvals" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><AuthorityApprovals /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/performance" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><AuthorityPerformance /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute roles={["admin"]}><DashboardLayout><ProfileSettings /></DashboardLayout></ProtectedRoute>} />

        <Route path="/notifications" element={<ProtectedRoute><DashboardLayout><NotificationsPage /></DashboardLayout></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      {isAuthenticated && <Chatbot />}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <NotificationProvider>
              <AppRoutes />
            </NotificationProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
