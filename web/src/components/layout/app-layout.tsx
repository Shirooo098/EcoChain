import { Outlet } from 'react-router-dom';

import { Sidebar } from '@/components/layout/sidebar';

export function AppLayout() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
