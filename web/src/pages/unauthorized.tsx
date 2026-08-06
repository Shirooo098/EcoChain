import React, { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthContext } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { ShieldAlert } from "lucide-react"
import { api } from "@/lib/api"

export const UnauthorizedPage: React.FC = () => {
  const { user, signOut } = useAuthContext()
  const navigate = useNavigate()
  const hasLogged = useRef(false)

  useEffect(() => {
    if (hasLogged.current) return
    hasLogged.current = true

    api
      .logAuditEvent({
        actionType: "access_denied",
        action: `attempted to access restricted portal with role "${user?.role}"`,
        target: "Governance Portal",
      })
      .catch(() => {})
  }, [])

  const handleBackToLogin = async () => {
    await signOut()
    navigate("/login", { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground px-6 text-center">
      <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
        <ShieldAlert className="h-6 w-6 text-red-500" />
      </div>
      <h1 className="text-xl font-bold">You don't have access to this portal</h1>
      <p className="text-muted-foreground max-w-sm">
        Your account role doesn't include admin or moderator access.
        Contact your CEMO Director if you believe this is a mistake.
      </p>
      <Button variant="outline" onClick={handleBackToLogin}>
        Back to login
      </Button>
    </div>
  )
}