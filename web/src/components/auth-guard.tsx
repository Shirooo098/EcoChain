import React from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuthContext } from "@/context/auth-context"

interface AuthGuardProps {
  requireAuth?: boolean
  allowedRoles?: string[]
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ requireAuth = true, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuthContext()

  if (isLoading) {
    return (
      <div role="status" className="flex h-screen w-screen items-center justify-center bg-background text-muted-foreground">
        Loading session...
      </div>
    )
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