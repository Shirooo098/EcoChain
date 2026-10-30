import React from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuthContext } from "@/context/auth-context"
import { AppShellSkeleton, LoadingRegion } from "@/components/loading/skeletons"

interface AuthGuardProps {
  requireAuth?: boolean
  allowedRoles?: string[]
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ requireAuth = true, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuthContext()

  if (isLoading) {
    // public routes (login) don't render the app frame, so don't preview it there
    return requireAuth
      ? <AppShellSkeleton />
      : <LoadingRegion label="Loading session" className="min-h-screen bg-background">{null}</LoadingRegion>
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  if (requireAuth && allowedRoles && user && !allowedRoles.includes(user.role || "user")) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}