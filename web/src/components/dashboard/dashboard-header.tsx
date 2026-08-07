import React from "react"

export const DashboardHeader: React.FC = () => {
  return (
    <header className="border-b border-border px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-bold text-white">
            EC
          </div>

          <div>
            <h1 className="ui-label text-lg font-semibold leading-tight">
              EcoChain Web Governance
            </h1>
            <p className="ui-label text-xs text-muted-foreground">
              Administration Portal
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}