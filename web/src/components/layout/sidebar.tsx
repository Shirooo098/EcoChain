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

import { IconQrcode } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const managementItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Kiosk Monitoring", href: "/kiosk-monitoring", icon: MapPin },
  { label: "Inventory", href: "/inventory", icon: Package },
  { label: "Transaction ", href: "/transaction-module", icon: IconQrcode },
  { label: "User Management", href: "/user-management", icon: Users },
  {
    label: "Analytics and Reports",
    href: "/analytics-reports",
    icon: BarChart2,
  },
  { label: "Audit Log", href: "/audit-log", icon: History },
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
  const { user, signOut } = useAuthContext();

  const displayName = user?.name || "Governance User";
  const displayRole = user?.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : "Governance";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isActive = (href: string) => pathname === href;

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg bg-black text-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col bg-black text-gray-300 transition-all duration-200",
          "lg:sticky lg:top-0 lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed ? "lg:w-16" : "lg:w-60",
          "w-60",
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between gap-2 px-5 pt-6 pb-4">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white">
              <Leaf size={18} fill="currentColor" />
            </div>

            {!collapsed && (
              <span className="whitespace-nowrap text-base font-semibold text-white">
                EcoChain
              </span>
            )}
          </div>

          <button
            onClick={closeMobile}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden text-gray-400 hover:text-white lg:block"
          >
            {collapsed ? (
              <ChevronsRight size={16} />
            ) : (
              <ChevronsLeft size={16} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3">
          {!collapsed && (
            <p className="px-2 pb-2 pt-2 text-xs text-gray-500">Management</p>
          )}

          <ul className="space-y-1">
            {managementItems.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  to={href}
                  onClick={closeMobile}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    collapsed && "justify-center",
                    isActive(href)
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                      : "text-gray-400 hover:bg-white/5 hover:text-white",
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
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    collapsed && "justify-center",
                    isActive(href)
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                      : "text-gray-400 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon size={16} />
                  {!collapsed && label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/10 bg-[#111111] px-3 py-4">
          <div
            className={cn(
              "mb-4 flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/5",
              collapsed && "justify-center",
            )}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 font-semibold text-white">
              {initials}
            </div>

            {!collapsed && (
              <div>
                <div className="text-sm font-medium text-white">
                  {displayName}
                </div>
                <div className="text-xs text-gray-400">{displayRole}</div>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Link
              to="/system-settings"
              onClick={closeMobile}
              title={collapsed ? "System Settings" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                collapsed && "justify-center",
                isActive("/system-settings")
                  ? "bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-sm"
                  : "text-gray-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <Settings size={16} />
              {!collapsed && "System Settings"}
            </Link>

            <button
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white",
                collapsed && "justify-center",
              )}
            >
              <LogOut size={16} />
              {!collapsed && "Logout"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
