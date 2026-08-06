import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/query-client"
import { AuthProvider } from "@/context/auth-context"
import { ThemeProvider } from "@/context/theme-context"
import { AuthGuard } from "@/components/auth-guard"
import { AppLayout } from "@/components/layout/app-layout"
import { LoginPage } from "@/pages/login"
import { DashboardPage } from "@/pages/dashboard"
import { InventoryPage } from "@/pages/inventory"
import { AnalyticsReportPage } from "@/pages/analytics-report"
import { AnnouncementsPage } from "@/pages/announcements"
import { KioskMonitoringPage } from "./pages/kiosk-monitoring"
import { LeaderboardPage } from "./pages/leaderboard"
import { UserManagementPage } from "./pages/user-management"
import { AuditLogPage } from "./pages/audit-log"
import {TransactionModulePage} from "./pages/transaction-module"
import { UnauthorizedPage } from "./pages/unauthorized"
import { SystemSettingsPage } from "./pages/system-settings"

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
              <Route element={<AuthGuard requireAuth={true} allowedRoles={["admin", "moderator"]} />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/kiosk-monitoring" element={<KioskMonitoringPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/analytics-reports" element={<AnalyticsReportPage />} />
                  <Route path="/user-management" element={<UserManagementPage />} />
                  <Route path="/audit-log" element={<AuditLogPage />} />
                  <Route path="/transaction-module" element={<TransactionModulePage />} />
                  <Route path="/announcements" element={<AnnouncementsPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/system-settings" element={<SystemSettingsPage />} />
                </Route>
              </Route>

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
