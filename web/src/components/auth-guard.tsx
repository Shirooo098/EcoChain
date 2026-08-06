import React from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuthContext } from "@/context/auth-context"

interface AuthGuardProps {
  requireAuth?: boolean
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ requireAuth = true }) => {
  const { isAuthenticated, isLoading } = useAuthContext()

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

  return <Outlet />
}
