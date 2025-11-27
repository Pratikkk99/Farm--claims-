import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from '@/context/LanguageContext';
import Navbar from "@/components/layout/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginForm from "@/components/forms/LoginForm";
import RegisterForm from "@/components/forms/RegisterForm";
import Dashboard from "./pages/Dashboard";
import Claims from "./pages/Claims";
import Policies from "./pages/Policies";
import Admin from "./pages/Admin";
import FarmCheck from "./pages/FarmCheck";
import FarmerPolicies from "./pages/FarmerPolicies";
import NotFound from "./pages/NotFound";
import { FarmerChatbot } from "@/components/FarmerChatbot";
import LandingPage from "./pages/LandingPage";

const queryClient = new QueryClient();

// Layout component to conditionally render Navbar
const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const hideNavbarRoutes = ['/login', '/register'];
  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen bg-background">
      {shouldShowNavbar && <Navbar />}
      {children}
      {shouldShowNavbar && <FarmerChatbot />}
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginForm />} />
              <Route path="/register" element={<RegisterForm />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farm-check"
                element={
                  <ProtectedRoute>
                    <FarmCheck />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farmer/policies"
                element={
                  <ProtectedRoute>
                    <FarmerPolicies />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/claims"
                element={
                  <ProtectedRoute>
                    <Claims />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/policies"
                element={
                  <ProtectedRoute>
                    <Policies />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                }
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes >
          </Layout >
        </BrowserRouter >
        </TooltipProvider >
      </LanguageProvider>
    </AuthProvider >
  </QueryClientProvider >
);

export default App;
