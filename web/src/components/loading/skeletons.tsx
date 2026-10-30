import { useEffect, useState, type ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const SHOW_DELAY_MS = 150

// Skeletons mount only while loading, so mount time is when loading started.
function useDelay(ms = SHOW_DELAY_MS) {
  const [elapsed, setElapsed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), ms)

    return () => clearTimeout(timer)
  }, [ms])

  return elapsed
}

interface LoadingRegionProps {
  label: string
  className?: string
  children: ReactNode
}

// Fast responses never flash a skeleton; screen readers get the label right away.
export function LoadingRegion({ label, className, children }: LoadingRegionProps) {
  const visible = useDelay()

  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {visible && <div aria-hidden="true">{children}</div>}
    </div>
  )
}

interface TableSkeletonProps {
  label: string
  columns: string[]
  rows?: number
}

export function TableSkeleton({ label, columns, rows = 6 }: TableSkeletonProps) {
  return (
    <LoadingRegion label={label} className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={column} className="px-4 py-3 text-muted-foreground">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, row) => (
            <TableRow key={row} className="hover:bg-transparent">
              {columns.map((column, index) => (
                <TableCell key={column} className="px-4 py-4">
                  <Skeleton className={index === 0 ? "h-4 w-32" : "h-4 w-20"} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </LoadingRegion>
  )
}

interface ListSkeletonProps {
  label: string
  rows?: number
}

export function ListSkeleton({ label, rows = 6 }: ListSkeletonProps) {
  return (
    <LoadingRegion label={label}>
      <ul className="space-y-4">
        {Array.from({ length: rows }, (_, row) => (
          <li key={row} className="space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-4/5" />
          </li>
        ))}
      </ul>
    </LoadingRegion>
  )
}

// Mirrors AppLayout + Sidebar + PageShell so the real app replaces it without a jump.
export function AppShellSkeleton() {
  return (
    <LoadingRegion label="Loading session" className="min-h-screen bg-background">
      <div className="lg:flex">
        <div className="h-14 border-b border-sidebar-foreground/10 bg-sidebar lg:hidden" />
        <div className="hidden min-h-screen w-60 shrink-0 flex-col gap-6 bg-sidebar px-5 pt-6 lg:flex">
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 rounded-xl bg-sidebar-foreground/10" />
            <Skeleton className="h-4 w-24 bg-sidebar-foreground/10" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 8 }, (_, item) => (
              <Skeleton key={item} className="h-8 bg-sidebar-foreground/10" />
            ))}
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl space-y-3 px-4 py-6 sm:px-6">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
    </LoadingRegion>
  )
}
