import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ImpersonationBanner } from "@/components/admin/ImpersonationBanner";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget";

// Auth wrappers
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PublicRoute } from "@/components/auth/PublicRoute";

// Public pages
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import RegisterInvite from "@/pages/RegisterInvite";

// Authenticated pages
import Dashboard from "@/pages/Dashboard";
import ProjectOwnerDashboard from "@/pages/ProjectOwnerDashboard";
import ProjectContributorDashboard from "@/pages/ProjectContributorDashboard";
import AccountManagerDashboard from "@/pages/AccountManagerDashboard";
import ProjectMemberDashboard from "@/pages/ProjectMemberDashboard";
import ViewerDashboard from "@/pages/ViewerDashboard";
import SystemAdminDashboard from "@/pages/SystemAdminDashboard";

// External user pages
import ProjectDetail from "@/pages/projects/ProjectDetail";
import ProjectDocumentsPage from "@/pages/projects/ProjectDocuments";
import WorkflowConfig from "@/pages/projects/WorkflowConfig";
import ProjectTasks from "@/pages/projects/ProjectTasks";
import ProjectMessages from "@/pages/projects/ProjectMessages";
import ProjectNew from "@/pages/projects/ProjectNew";

// Internal/Admin pages
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminAudit from "@/pages/admin/AdminAudit";
import AuditLog from "@/pages/admin/AuditLog";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminMessaging from "@/pages/admin/AdminMessaging";

// Settings pages
import NotificationPreferences from "@/pages/settings/NotificationPreferences";

// Service module pages
import WiringPermit from "@/pages/services/WiringPermit";
import PermitDashboard from "@/pages/services/permits/PermitDashboard";
import PermitDetail from "@/pages/services/permits/PermitDetail";
import CableLocate from "@/pages/services/CableLocate";
import LocateDashboard from "@/pages/services/locates/LocateDashboard";
import LocateDetail from "@/pages/services/locates/LocateDetail";
import Inspections from "@/pages/services/Inspections";
import InspectionDashboard from "@/pages/services/inspections/InspectionDashboard";
import BuildingHub from "@/pages/services/BuildingHub";

// 404 page
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ImpersonationBanner />
          <FeedbackWidget />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={
            <PublicRoute>
              <Landing />
            </PublicRoute>
          } />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route
            path="/register/invite/:token"
            element={
              <PublicRoute>
                <RegisterInvite />
              </PublicRoute>
            }
          />

          {/* Protected Routes - All authenticated users */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/project-owner"
            element={
              <ProtectedRoute>
                <ProjectOwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/project-contributor"
            element={
              <ProtectedRoute>
                <ProjectContributorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account-manager"
            element={
              <ProtectedRoute requireInternal={true}>
                <AccountManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/project-member"
            element={
              <ProtectedRoute requireInternal={true}>
                <ProjectMemberDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/viewer"
            element={
              <ProtectedRoute requireInternal={true}>
                <ViewerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/system-admin"
            element={
              <ProtectedRoute requireInternal={true} requireSystemAdmin={true}>
                <SystemAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Project Routes - Available to all authenticated users with project access */}
          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <ProjectDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id/documents"
            element={
              <ProtectedRoute>
                <ProjectDocumentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id/tasks"
            element={
              <ProtectedRoute>
                <ProjectTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id/messages"
            element={
              <ProtectedRoute>
                <ProjectMessages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id/workflow-config"
            element={
              <ProtectedRoute>
                <WorkflowConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/new"
            element={
              <ProtectedRoute>
                <ProjectNew />
              </ProtectedRoute>
            }
          />

          {/* Internal/Admin Routes */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireInternal={true}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute requireInternal={true} requireSystemAdmin={true}>
                <AuditLog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute requireInternal={true}>
                <AdminAnalytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/messaging"
            element={
              <ProtectedRoute requireInternal={true} requireSystemAdmin={true}>
                <AdminMessaging />
              </ProtectedRoute>
            }
          />

          {/* Settings Routes */}
          <Route
            path="/settings/notifications"
            element={
              <ProtectedRoute>
                <NotificationPreferences />
              </ProtectedRoute>
            }
          />

          {/* Service Module Routes - Available to all authenticated users */}
          <Route
            path="/services/wiring-permit"
            element={
              <ProtectedRoute>
                <WiringPermit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/permits"
            element={
              <ProtectedRoute>
                <PermitDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/permits/:id"
            element={
              <ProtectedRoute>
                <PermitDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/cable-locate"
            element={
              <ProtectedRoute>
                <CableLocate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/locates"
            element={
              <ProtectedRoute>
                <LocateDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/locates/:id"
            element={
              <ProtectedRoute>
                <LocateDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/inspections"
            element={
              <ProtectedRoute>
                <Inspections />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/inspections/dashboard"
            element={
              <ProtectedRoute>
                <InspectionDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/services/building-hub"
            element={
              <ProtectedRoute>
                <BuildingHub />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;