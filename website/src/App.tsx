import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Careers from "./pages/Careers";
import CareersApplications from "./pages/CareersApplications";
import Contact from "./pages/Contact";
import AdminLayout from "./pages/AdminLayout";
import AdminPanel from "./pages/AdminPanel";
import AdminLogin from "./pages/AdminLogin";
import AdminServicesEditor from "./pages/AdminServicesEditor";
import AdminHomeEditor from "./pages/AdminHomeEditor";
import AdminContactEditor from "./pages/AdminContactEditor";
import AdminCareersEditor from "./pages/AdminCareersEditor";
import AdminNavigationEditor from "./pages/AdminNavigationEditor";
import NotFound from "./pages/NotFound";
import { usePageTracking } from "./hooks/usePageTracking";

const queryClient = new QueryClient();

// Component to handle page tracking
const AppWithTracking = () => {
  usePageTracking();
  
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="careers" element={<Careers />} />
        <Route path="careers/applications" element={<CareersApplications />} />
      </Route>
      
      {/* Admin Login Route - Not Protected */}
      <Route path="admin/login" element={<AdminLogin />} />
      
      {/* Protected Admin Routes */}
      <Route path="admin" element={
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={
          <ProtectedRoute requiredPermission="dashboard">
            <AdminPanel />
          </ProtectedRoute>
        } />
        <Route path="home" element={
          <ProtectedRoute requiredPermission="edit">
            <AdminHomeEditor />
          </ProtectedRoute>
        } />
        <Route path="services" element={
          <ProtectedRoute requiredPermission="edit">
            <AdminServicesEditor />
          </ProtectedRoute>
        } />
        <Route path="contact" element={
          <ProtectedRoute requiredPermission="edit">
            <AdminContactEditor />
          </ProtectedRoute>
        } />
        <Route path="careers" element={
          <ProtectedRoute requiredPermission="edit">
            <AdminCareersEditor />
          </ProtectedRoute>
        } />
        <Route path="navigation" element={
          <ProtectedRoute requiredPermission="edit">
            <AdminNavigationEditor />
          </ProtectedRoute>
        } />
        <Route path="applications" element={
          <ProtectedRoute requiredPermission="applications">
            <CareersApplications />
          </ProtectedRoute>
        } />
      </Route>
      
      {/* Catch-all route for 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ErrorBoundary>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppWithTracking />
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
