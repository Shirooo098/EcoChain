import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  // narrow suits single-column forms such as settings
  width?: "default" | "narrow";
  children: ReactNode;
}

export function PageShell({
  title,
  description,
  badge,
  actions,
  width = "default",
  children,
}: PageShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <main
        className={cn(
          "mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6",
          width === "narrow" ? "max-w-3xl" : "max-w-7xl",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="ui-label text-2xl font-bold tracking-tight">{title}</h1>
              {badge}
            </div>
            {description && (
              <p className="ui-label text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && (
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>
          )}
        </div>

        {children}
      </main>
    </div>
  );
}
