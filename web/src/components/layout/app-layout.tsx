import { Outlet } from 'react-router-dom';

import { Sidebar } from '@/components/layout/sidebar';

export function AppLayout() {
  return (
    <div className="lg:flex">
      <a
        href="#app-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <Sidebar />
      <div id="app-content" tabIndex={-1} className="flex-1 min-w-0 overflow-y-auto focus:outline-none">
        <Outlet />
      </div>
    </div>
  );
}
