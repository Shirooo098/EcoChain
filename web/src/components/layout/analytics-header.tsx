import { Bell, Search } from "lucide-react";

import { Input } from "@/components/ui/input";

interface PageHeaderProps {
  title: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
}

export function PageHeader({
  title,
  searchPlaceholder = "Search kiosks, users...",
  showSearch = true,
}: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-6 border-b px-6 py-4">
      <h1 className="whitespace-nowrap text-lg font-semibold text-foreground">
        {title}
      </h1>

      {showSearch && (
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
      )}

      <button
        type="button"
        className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        aria-label="Notifications"
      >
        <Bell className="size-5" />
        <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
      </button>
    </header>
  );
}