import React from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { ShieldCheck } from "lucide-react"

export const PortalStatusCard: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-secondary" />
          Governance Portal Status
        </CardTitle>
        <CardDescription>
          System status and quick statistics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm">
          <strong>Authentication Active:</strong> Cookie-based web session established successfully.
        </div>
        <p className="text-sm text-muted-foreground">
          Moderation queues and system governance modules will be accessible once integrated in future updates.
        </p>
      </CardContent>
    </Card>
  )
}
