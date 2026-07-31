import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/query-client"
import { AuthProvider } from "@/context/auth-context"
import { ThemeProvider } from "@/context/theme-context"
import { AuthGuard } from "@/components/auth-guard"
import { AppLayout } from "@/components/layout/app-layout"
import { LoginPage } from "@/pages/login"
import { DashboardPage } from "@/pages/dashboard"
import { KioskMonitoringPage } from "@/pages/kiosk-monitoring"
import  InventoryPage  from "@/pages/inventory"

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Unauthenticated routes: redirect to /dashboard if logged in */}
              <Route element={<AuthGuard requireAuth={false} />}>
                <Route path="/login" element={<LoginPage />} />
              </Route>

              {/* Authenticated routes: redirect to /login if not logged in */}
              <Route element={<AuthGuard requireAuth={true} />}>

                <Route element={<AppLayout />}>
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/kiosk-monitoring" element={<KioskMonitoringPage />} />
                </Route>
              </Route>

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
