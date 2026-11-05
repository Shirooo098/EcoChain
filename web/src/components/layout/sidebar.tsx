
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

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
  Headset,
} from "lucide-react";

import { useAuthContext } from "@/context/auth-context";
import { IconQrcode } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

// ==========================================
// MANAGEMENT NAVIGATION
// ==========================================

const managementItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutGrid,
  },
  {
    label: "Kiosk Monitoring",
    href: "/kiosk-monitoring",
    icon: MapPin,
  },
  {
    label: "Inventory",
    href: "/inventory",
    icon: Package,
  },
  {
    label: "Transactions",
    href: "/transaction-module",
    icon: IconQrcode,
  },
  {
    label: "User Management",
    href: "/user-management",
    icon: Users,
  },
  {
    label: "Analytics and Reports",
    href: "/analytics-reports",
    icon: BarChart2,
  },
  {
    label: "Audit Log",
    href: "/audit-log",
    icon: History,
  },
];

// ==========================================
// OTHER NAVIGATION
// ==========================================

const otherItems = [
  {
    label: "Announcements",
    href: "/announcements",
    icon: Megaphone,
  },
  {
    label: "Support Center",
    href: "/support-center",
    icon: Headset,
  },
  {
    label: "Leaderboard",
    href: "/leaderboard",
    icon: Crown,
  },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const { user, signOut } = useAuthContext();

  // ==========================================
  // USER INFORMATION
  // ==========================================

  const displayName = user?.name || "Governance User";

  const displayRole = user?.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : "Governance";

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "EC";

  // ==========================================
  // HELPERS
  // ==========================================

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const closeMobile = () => {
    setMobileOpen(false);
  };

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Move focus into the drawer on open and back to the trigger on close; Escape closes.
  useEffect(() => {
    // While the drawer is open, everything behind it is inert so Tab and screen readers stay inside.
    const content = document.getElementById("app-content");

    if (mobileOpen) {
      if (content) content.inert = true;

      closeButtonRef.current?.focus();

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMobileOpen(false);
      };

      document.addEventListener("keydown", onKeyDown);

      // The drawer only exists below lg; widening the window must not leave the page inert.
      const desktop = window.matchMedia("(min-width: 1024px)");

      const onDesktop = () => {
        if (desktop.matches) setMobileOpen(false);
      };

      desktop.addEventListener("change", onDesktop);
      wasOpen.current = true;

      return () => {
        document.removeEventListener("keydown", onKeyDown);
        desktop.removeEventListener("change", onDesktop);

        if (content) content.inert = false;
      };
    }

    if (wasOpen.current) {
      wasOpen.current = false;
      menuButtonRef.current?.focus();
    }
  }, [mobileOpen]);

  const navLinkClass = (href: string) =>
    cn(
      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-foreground lg:py-2",
      collapsed && "lg:justify-center",
      isActive(href)
        ? "bg-primary/25 font-medium text-sidebar-foreground [&_svg]:text-primary"
        : "text-sidebar-muted-foreground hover:bg-sidebar-foreground/5 hover:text-sidebar-foreground"
    );

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      {/* =====================================
          MOBILE TOP BAR
      ===================================== */}

      <div
        inert={mobileOpen}
        className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-sidebar-foreground/10 bg-sidebar px-3 text-sidebar-foreground lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-sidebar-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-foreground"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
        >
          <Menu size={20} />
        </button>
        <span className="text-base font-semibold">EcoLekta</span>
      </div>

      {/* =====================================
          MOBILE BACKDROP
      ===================================== */}

      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col bg-sidebar text-sidebar-text transition-[transform,width] duration-200",
          "lg:sticky lg:top-0 lg:z-auto",
          // invisible keeps the closed drawer out of the tab order; visibility only animates on close
          // so the drawer is focusable the instant it opens
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full max-lg:invisible max-lg:transition-[transform,width,visibility] lg:translate-x-0",
          collapsed ? "lg:w-16" : "lg:w-60",
          "w-60"
        )}
      >
        {/* =====================================
            LOGO SECTION
        ===================================== */}

        <div className="flex items-center justify-between gap-2 px-5 pb-4 pt-6">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Leaf size={18} fill="currentColor" />
            </div>

            {!collapsed && (
              <span className="whitespace-nowrap text-base font-semibold text-sidebar-foreground">
                EcoLekta
              </span>
            )}
          </div>

          {/* Mobile Close */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeMobile}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-sidebar-muted-foreground hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-foreground lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>

          {/* Desktop Collapse */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden h-8 w-8 items-center justify-center rounded-md text-sidebar-muted-foreground hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-foreground lg:flex"
            aria-label={
              collapsed ? "Expand sidebar" : "Collapse sidebar"
            }
          >
            {collapsed ? (
              <ChevronsRight size={16} />
            ) : (
              <ChevronsLeft size={16} />
            )}
          </button>
        </div>

        {/* =====================================
            NAVIGATION
        ===================================== */}

        <nav aria-label="Portal sections" className="flex-1 overflow-y-auto overflow-x-hidden px-3">
          {/* Management Label */}
          {!collapsed && (
            <p className="px-2 pb-2 pt-2 text-xs text-sidebar-muted-foreground">
              Management
            </p>
          )}

          {/* =====================================
              MANAGEMENT ITEMS
          ===================================== */}

          <ul className="space-y-1">
            {managementItems.map(
              ({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    to={href}
                    onClick={closeMobile}
                    title={collapsed ? label : undefined}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={navLinkClass(href)}
                  >
                    <Icon
                      size={16}
                      className="shrink-0"
                    />

                    <span
                      className={cn(
                        "whitespace-nowrap",
                        collapsed && "lg:hidden"
                      )}
                    >
                      {label}
                    </span>
                  </Link>
                </li>
              )
            )}
          </ul>

          {/* =====================================
              DIVIDER
          ===================================== */}

          <div className="my-4 border-t border-sidebar-foreground/10" />

          {/* =====================================
              ANNOUNCEMENTS, SUPPORT, LEADERBOARD
          ===================================== */}

          <ul className="space-y-1">
            {otherItems.map(
              ({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    to={href}
                    onClick={closeMobile}
                    title={collapsed ? label : undefined}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={navLinkClass(href)}
                  >
                    <Icon
                      size={16}
                      className="shrink-0"
                    />

                    <span
                      className={cn(
                        "whitespace-nowrap",
                        collapsed && "lg:hidden"
                      )}
                    >
                      {label}
                    </span>
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>

        {/* =====================================
            BOTTOM SECTION
        ===================================== */}

        <div className="border-t border-sidebar-foreground/10 bg-sidebar-raised px-3 py-4">
          {/* User Profile */}
          <div
            className={cn(
              "mb-4 flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-sidebar-foreground/5",
              collapsed && "lg:justify-center"
            )}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sidebar-avatar font-semibold text-sidebar-foreground">
              {initials}
            </div>

            <div
              className={cn(
                "min-w-0",
                collapsed && "lg:hidden"
              )}
            >
              <div className="truncate text-sm font-medium text-sidebar-foreground">
                {displayName}
              </div>

              <div className="text-xs text-sidebar-muted-foreground">
                {displayRole}
              </div>
            </div>
          </div>

          {/* =====================================
              SYSTEM SETTINGS AND LOGOUT
          ===================================== */}

          <div className="space-y-1">
            <Link
              to="/system-settings"
              onClick={closeMobile}
              title={
                collapsed ? "System Settings" : undefined
              }
              aria-current={isActive("/system-settings") ? "page" : undefined}
              className={navLinkClass("/system-settings")}
            >
              <Settings
                size={16}
                className="shrink-0"
              />

              <span
                className={cn(
                  collapsed && "lg:hidden"
                )}
              >
                System Settings
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-muted-foreground transition-colors hover:bg-sidebar-foreground/5 hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-foreground lg:py-2",
                collapsed && "lg:justify-center"
              )}
            >
              <LogOut
                size={16}
                className="shrink-0"
              />

              <span
                className={cn(
                  collapsed && "lg:hidden"
                )}
              >
                Logout
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
