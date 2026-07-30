import React from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { LogOut, User as UserIcon, ShieldCheck, Mail, Key } from "lucide-react"

export const DashboardPage: React.FC = () => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-[#42A5F5] text-white flex items-center justify-center font-bold">
              EC
            </div>
            <div>
              <h1 className="font-semibold text-lg leading-tight">
                EcoChain Web Governance
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Administration Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="gap-2 text-slate-700 dark:text-slate-200"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400">
            Welcome to the EcoChain Governance Portal.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* User Profile Card */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-[#42A5F5]" />
                Authenticated Session Details
              </CardTitle>
              <CardDescription>
                Verified session metadata retrieved from Better-Auth
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60">
                <UserIcon className="h-5 w-5 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Name
                  </div>
                  <div className="text-sm font-semibold">{user?.name || "N/A"}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60">
                <Mail className="h-5 w-5 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Email
                  </div>
                  <div className="text-sm font-semibold">{user?.email || "N/A"}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60">
                <ShieldCheck className="h-5 w-5 text-[#42A5F5] shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Platform Role
                  </div>
                  <div className="text-sm font-semibold capitalize inline-flex items-center px-2 py-0.5 rounded bg-[#42A5F5]/10 text-[#42A5F5]">
                    {user?.role || "N/A"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60">
                <Key className="h-5 w-5 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    User ID
                  </div>
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    {user?.id || "N/A"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Status Placeholder Card */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#5FA8D3]" />
                Governance Portal Status
              </CardTitle>
              <CardDescription>
                System status and quick statistics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm">
                <strong>Authentication Active:</strong> Cookie-based web session established successfully.
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Moderation queues and system governance modules will be accessible once integrated in future updates.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
