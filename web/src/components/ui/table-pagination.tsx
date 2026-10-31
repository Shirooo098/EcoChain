import { useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export interface TablePaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export function TablePagination({ page, pageSize, total, onPageChange }: TablePaginationProps) {
  const prevRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const pressed = useRef<"prev" | "next" | null>(null)
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  // Reaching an edge disables the pressed button, which would drop focus; hand it to the other one.
  useEffect(() => {
    const [from, to] = pressed.current === "next" ? [nextRef, prevRef] : [prevRef, nextRef]

    if (pressed.current && from.current?.disabled) to.current?.focus()
    pressed.current = null
  }, [page])

  if (total <= pageSize) return null

  const go = (direction: "prev" | "next") => {
    pressed.current = direction
    onPageChange(direction === "next" ? page + 1 : page - 1)
  }

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm">
      <p className="text-muted-foreground" aria-live="polite">
        Showing {first.toLocaleString()}–{last.toLocaleString()} of {total.toLocaleString()}
      </p>
      <div className="flex items-center gap-2">
        <Button ref={prevRef} variant="outline" size="icon" className="size-8" aria-label="Previous page" disabled={page <= 1} onClick={() => go("prev")}>
          <ChevronLeft />
        </Button>
        <span className="whitespace-nowrap font-medium">Page {page} of {pageCount}</span>
        <Button ref={nextRef} variant="outline" size="icon" className="size-8" aria-label="Next page" disabled={page >= pageCount} onClick={() => go("next")}>
          <ChevronRight />
        </Button>
      </div>
    </nav>
  )
}
