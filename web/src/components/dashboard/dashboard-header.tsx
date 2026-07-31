import React from "react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { LogOut } from "lucide-react"

export interface DashboardHeaderProps {
  onSignOut: () => void | Promise<void>
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onSignOut }) => {
  return (
    <header className="border-b border-border bg-card px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary text-white flex items-center justify-center font-bold">
            EC
          </div>
          <div>
            <h1 className="font-semibold text-lg leading-tight ui-label">
              EcoChain Web Governance
            </h1>
            <p className="text-xs text-muted-foreground ui-label">
              Administration Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button
            variant="outline"
            size="sm"
            onClick={onSignOut}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  )
}
