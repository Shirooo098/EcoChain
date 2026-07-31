import { Link, useLocation } from 'react-router-dom';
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
} from 'lucide-react';

const managementItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutGrid },
  { label: 'Kiosk Monitoring', href: '/kiosk-monitoring', icon: MapPin },
  { label: 'Inventory', href: '/inventory', icon: Package },
  { label: 'User Management', href: '/user-management', icon: Users },
  { label: 'Analytics and Reports', href: '/analytics-reports', icon: BarChart2 },
];

const otherItems = [
  { label: 'Announcements', href: '/announcements', icon: Megaphone },
  { label: 'Leaderboard', href: '/leaderboard', icon: Crown },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const isActive = (href: string) => pathname === href;

  return (
    <aside className="w-60 h-screen bg-black text-gray-300 flex flex-col shrink-0">
      <div className="px-5 pt-6 pb-4 flex items-center gap-2">
        <div className="w-9 h-9 rounded-xl bg-linear-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white shrink-0">
          <Leaf size={18} strokeWidth={2} fill="currentColor" />
        </div>
        <span className="text-white font-semibold text-base">EcoChain</span>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto">
        <p className="px-2 pt-2 pb-2 text-xs text-gray-500">Management</p>
        <ul className="space-y-1">
          {managementItems.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                to={href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive(href)
                    ? 'bg-linear-to-r from-sky-400 to-blue-500 text-white shadow-sm'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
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
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive(href)
                    ? 'bg-linear-to-r from-sky-400 to-blue-500 text-white shadow-sm'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-3 pb-5 pt-3 bg-[#111111] border-t border-white/10 space-y-1">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
          <Settings size={16} />
          System Settings
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
