import React from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { User as UserIcon, ShieldCheck, Mail, Key } from "lucide-react"

export interface SessionDetailsCardProps {
  user: {
    id?: string
    name?: string | null
    email?: string
    role?: string
  } | null | undefined
}

export const SessionDetailsCard: React.FC<SessionDetailsCardProps> = ({ user }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserIcon className="h-5 w-5 text-primary" />
          Authenticated Session Details
        </CardTitle>
        <CardDescription>
          Verified session metadata retrieved from Better-Auth
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
          <UserIcon className="h-5 w-5 text-muted-foreground shrink-0" />
          <div>
            <div className="text-xs text-muted-foreground font-medium">
              Name
            </div>
            <div className="text-sm font-semibold">{user?.name || "N/A"}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
          <Mail className="h-5 w-5 text-muted-foreground shrink-0" />
          <div>
            <div className="text-xs text-muted-foreground font-medium">
              Email
            </div>
            <div className="text-sm font-semibold">{user?.email || "N/A"}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
          <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
          <div>
            <div className="text-xs text-muted-foreground font-medium">
              Platform Role
            </div>
            <div className="text-sm font-semibold capitalize inline-flex items-center px-2 py-0.5 rounded bg-primary/10 text-primary">
              {user?.role || "N/A"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
          <Key className="h-5 w-5 text-muted-foreground shrink-0" />
          <div>
            <div className="text-xs text-muted-foreground font-medium">
              User ID
            </div>
            <div className="text-xs font-mono text-muted-foreground">
              {user?.id || "N/A"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
