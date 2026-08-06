import { useState } from "react";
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
  History,
  Menu,
  X,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/context/auth-context";

import { ThemeToggle } from "@/components/theme-toggle";
import { IconQrcode } from "@tabler/icons-react";
import { cn } from "@/lib/utils";


const managementItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Kiosk Monitoring", href: "/kiosk-monitoring", icon: MapPin },
  { label: "Inventory", href: "/inventory", icon: Package },
  { label: "User Management", href: "/user-management", icon: Users },
  { label: "Analytics and Reports", href: "/analytics-reports", icon: BarChart2 },
  { label: "Audit Log", href: "/audit-log", icon: History },
  { label: "Transaction Module", href: "/transaction-module", icon: IconQrcode },
];


const otherItems = [
  { label: "Announcements", href: "/announcements", icon: Megaphone },
  { label: "Leaderboard", href: "/leaderboard", icon: Crown },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  
  const navigate = useNavigate();
  const { signOut } = useAuthContext();

  const isActive = (href: string) => pathname === href;
  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };


  return (
    <>
      {/* Mobile hamburger trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg bg-black text-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "flex min-h-screen shrink-0 flex-col bg-black text-gray-300 transition-all duration-200",
          "fixed inset-y-0 left-0 z-50 w-60 lg:static lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between gap-2 px-5 pt-6 pb-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white">
              <Leaf size={18} strokeWidth={2} fill="currentColor" />
            </div>
            {!collapsed && (
              <span className="text-base font-semibold text-white whitespace-nowrap">
                EcoChain
              </span>
            )}
          </div>

          {/* Mobile close button */}
          <button
            onClick={closeMobile}
            className="text-gray-400 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>

          {/* Desktop collapse toggle */}
          <button
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden text-gray-400 hover:text-white lg:block"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3">
          {!collapsed && (
            <p className="px-2 pt-2 pb-2 text-xs text-gray-500 whitespace-nowrap">
              Management
            </p>
          )}

          <ul className="space-y-1">
            {managementItems.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  to={href}
                  onClick={closeMobile}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap",
                    collapsed && "justify-center",
                    isActive(href)
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon size={16} className="shrink-0" />
                  {!collapsed && label}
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
                  onClick={closeMobile}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap",
                    collapsed && "justify-center",
                    isActive(href)
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon size={16} className="shrink-0" />
                  {!collapsed && label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-white/10 bg-[#111111] px-3 py-4">
          <div className={cn("mb-4 flex", collapsed ? "justify-center" : "justify-center")}>
            <ThemeToggle />
          </div>

          <div
            className={cn(
              "mb-4 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/5",
              collapsed && "justify-center"
            )}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
              AU
            </div>

            {!collapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-white whitespace-nowrap">
                  Admin User
                </span>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  CEMO Director
                </span>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <button
              title={collapsed ? "System Settings" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white whitespace-nowrap",
                collapsed && "justify-center"
              )}
            >
              <Settings size={16} className="shrink-0" />
              {!collapsed && "System Settings"}
            </button>

            <button
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white whitespace-nowrap",
                collapsed && "justify-center"
              )}
            >
              <LogOut size={16} className="shrink-0" />
              {!collapsed && "Logout"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}