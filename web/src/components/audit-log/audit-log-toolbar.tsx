import React from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Download, Filter } from "lucide-react"

export interface AuditLogToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  onFilterClick?: () => void
  onExportClick?: () => void
}

export const AuditLogToolbar: React.FC<AuditLogToolbarProps> = ({
  query,
  onQueryChange,
  onFilterClick,
  onExportClick,
}) => {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by user, action, or target..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="pl-9"
        />
      </div>
      <Button variant="outline" size="sm" onClick={onFilterClick} className="gap-2">
        <Filter className="h-4 w-4" />
        Filter
      </Button>
      <Button variant="outline" size="sm" onClick={onExportClick} className="gap-2">
        <Download className="h-4 w-4" />
        Export
      </Button>
    </div>
  )
}