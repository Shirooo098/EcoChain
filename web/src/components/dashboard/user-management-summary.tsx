import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, ShieldCheck, Ban } from "lucide-react"
import { Link } from "react-router-dom"

export interface UserManagementSummaryProps {
  totalUsers: number
  activeUsers: number
  bannedUsers: number
  adminCount: number
  moderatorCount: number
}

export const UserManagementSummary: React.FC<UserManagementSummaryProps> = ({
  totalUsers,
  activeUsers,
  bannedUsers,
  adminCount,
  moderatorCount,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="ui-label text-base font-semibold">
          User Management
        </CardTitle>
        <Link
          to="/user-management"
          className="text-xs text-primary hover:underline ui-label"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-2xl font-bold">{totalUsers}</span>
          <span className="text-sm text-muted-foreground ui-label">total users</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1">
            <ShieldCheck className="h-3 w-3" />
            {activeUsers} active
          </Badge>
          {bannedUsers > 0 && (
            <Badge variant="destructive" className="gap-1">
              <Ban className="h-3 w-3" />
              {bannedUsers} banned
            </Badge>
          )}
          <Badge variant="outline">{adminCount} admin</Badge>
          <Badge variant="outline">{moderatorCount} moderator</Badge>
        </div>
      </CardContent>
    </Card>
  )
}