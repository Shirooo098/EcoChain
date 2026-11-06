import React, { useState } from "react"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pencil, Search, Trash2 } from "lucide-react"
import type { Kiosk } from "@/types/kiosk"

export interface KioskTableProps {
  kiosks: Kiosk[]
  /** Omitted for read-only viewers, which also removes the actions column. */
  actions?: {
    onEdit: (kiosk: Kiosk) => void
    onDelete: (kiosk: Kiosk) => void
  }
}

export const KioskTable: React.FC<KioskTableProps> = ({ kiosks, actions }) => {
  const [query, setQuery] = useState("")

  const filteredKiosks = kiosks.filter((kiosk) =>
    `${kiosk.name} ${kiosk.address}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search kiosks"
            placeholder="Search kiosks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Address</th>
                <th className="pb-2 font-medium whitespace-nowrap">Hours</th>
                {actions && <th className="pb-2 font-medium text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredKiosks.map((kiosk) => (
                <tr key={kiosk.id} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4 font-semibold">{kiosk.name}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{kiosk.address}</td>
                  <td className="py-3 pr-4 whitespace-nowrap tabular-nums">
                    {kiosk.openTime} – {kiosk.closeTime}
                  </td>
                  {actions && (
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${kiosk.name}`}
                          onClick={() => actions.onEdit(kiosk)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${kiosk.name}`}
                          onClick={() => actions.onDelete(kiosk)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filteredKiosks.length === 0 && (
                <tr>
                  <td colSpan={actions ? 4 : 3} className="py-6 text-center text-muted-foreground ui-label">
                    {kiosks.length === 0 ? "No kiosks yet." : "No kiosks match your search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
