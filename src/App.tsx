import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Public
import Home from "./pages/public/Home";
import Catalog from "./pages/public/Catalog";
import Salons from "./pages/public/Salons";
import Masters from "./pages/public/Masters";
import SalonDetails from "./pages/public/SalonDetails";
import WorkspaceDetails from "./pages/public/WorkspaceDetails";
import MasterDetails from "./pages/public/MasterDetails";

// Auth
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Dashboards
import MasterDashboard from "./pages/master/MasterDashboard";
import MasterProfilePage from "./pages/master/MasterProfile";
import MasterReviewsPage from "@/pages/master/MasterReviewsPage";
import SalonReviewsPage from "@/pages/salon/SalonReviewsPage";
import SalonDashboard from "./pages/salon/SalonDashboard";
import SalonProfilePage from "@/pages/salon/SalonProfilePage";
import SalonWorkspaces from "@/pages/salon/SalonWorkspaces";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSalons from "./pages/admin/AdminSalons";
import AdminMasters from "./pages/admin/AdminMasters";
import AdminModeration from "./pages/admin/AdminModeration";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/salons" element={<Salons />} />
          <Route path="/salons/:id" element={<SalonDetails />} />
          <Route path="/salons/:salonId/workspaces/:workspaceId" element={<WorkspaceDetails />} />
          <Route path="/masters" element={<Masters />} />
          <Route path="/masters/:id" element={<MasterDetails />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Master */}
          <Route
            path="/master/dashboard"
            element={
              <ProtectedRoute allowedRoles={["master"]}>
                <MasterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/master/profile"
            element={
              <ProtectedRoute allowedRoles={["master"]}>
                <MasterProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/master/reviews"
            element={
              <ProtectedRoute allowedRoles={["master", "salon"]}>
                <MasterReviewsPage />
              </ProtectedRoute>
            }
          />

          {/* Salon Owner */}
          <Route
            path="/salon/dashboard"
            element={
              <ProtectedRoute allowedRoles={["salon"]}>
                <SalonDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/salon/profile"
            element={
              <ProtectedRoute allowedRoles={["salon"]}>
                <SalonProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/salon/workspaces"
            element={
              <ProtectedRoute allowedRoles={["salon"]}>
                <SalonWorkspaces />
              </ProtectedRoute>
            }
          />

          <Route
            path="/salon/reviews"
            element={
              <ProtectedRoute allowedRoles={["master", "salon"]}>
                <SalonReviewsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/salons"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminSalons />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/masters"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminMasters />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/moderation"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminModeration />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
