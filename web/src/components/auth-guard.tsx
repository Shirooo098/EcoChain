import React from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"

interface AuthGuardProps {
  requireAuth?: boolean
  allowedRoles?: string[]
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ requireAuth = true, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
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