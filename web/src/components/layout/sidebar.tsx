import { Link, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  MapPin,
  Package,
  Users,
  BarChart2,
  Megaphone,
  Crown,
  Settings,
  LogOut,
  Leaf,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";

const managementItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Kiosk Monitoring", href: "/kiosk-monitoring", icon: MapPin },
  { label: "Inventory", href: "/inventory", icon: Package },
  { label: "User Management", href: "/user-management", icon: Users },
  { label: "Analytics and Reports", href: "/analytics-reports", icon: BarChart2 },
  { label: "Audit Log", href: "/audit-log", icon: BarChart2 },
];

const otherItems = [
  { label: "Announcements", href: "/announcements", icon: Megaphone },
  { label: "Leaderboard", href: "/leaderboard", icon: Crown },
];

export function Sidebar() {
  const { pathname } = useLocation();

  const isActive = (href: string) => pathname === href;

  return (
    <aside className="flex min-h-screen w-60 shrink-0 flex-col bg-black text-gray-300">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 pt-6 pb-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white">
          <Leaf size={18} strokeWidth={2} fill="currentColor" />
        </div>

        <span className="text-base font-semibold text-white">
          EcoChain
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3">
        <p className="px-2 pt-2 pb-2 text-xs text-gray-500">
          Management
        </p>

        <ul className="space-y-1">
          {managementItems.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                to={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive(href)
                    ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="my-4 border-t border-white/10" />

        <ul className="space-y-1">
          {otherItems.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                to={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive(href)
                    ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-white/10 bg-[#111111] px-3 py-4">
        {/* Theme Toggle */}
        <div className="mb-4 flex justify-center">
          <ThemeToggle />
        </div>

        {/* User Info */}
        <div className="mb-4 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
            AU
          </div>

          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">
              Admin User
            </span>

            <span className="text-xs text-gray-400">
              CEMO Director
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="space-y-1">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white">
            <Settings size={16} />
            System Settings
          </button>

          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}