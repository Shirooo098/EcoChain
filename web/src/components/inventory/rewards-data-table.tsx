"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconGripVertical,
  IconLayoutColumns,
  IconLoader,
  IconPencil,
  IconPhoto,
} from "@tabler/icons-react"
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type Row,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import {
  REWARD_CATEGORY_SUGGESTIONS,
  STOCK_STATUSES,
  type Reward,
  type RewardStatus,
  type StockStatus,
} from "@/types/reward"

// ---------------------------------------------------------------------------
// Drag handle
// ---------------------------------------------------------------------------

function DragHandle({ id }: { id: string }) {
  const { attributes, listeners } = useSortable({ id })

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="size-7 text-muted-foreground hover:bg-transparent"
    >
      <IconGripVertical className="size-3 text-muted-foreground" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  )
}

// ---------------------------------------------------------------------------
// Stock badge helper
// ---------------------------------------------------------------------------

function stockBadgeClass(stockStatus: StockStatus) {
  switch (stockStatus) {
    case "In Stock":
      return "border-emerald-200 bg-emerald-100 text-emerald-700"
    case "Limited Stock":
      return "border-amber-200 bg-amber-100 text-amber-700"
    case "Out of Stock":
      return "border-red-200 bg-red-100 text-red-700"
  }
}

// ---------------------------------------------------------------------------
// Inline-editable description cell (click to edit, right in the table)
// ---------------------------------------------------------------------------

interface DescriptionCellProps {
  reward: Reward
  onSave: (id: string, updates: Partial<Omit<Reward, "id">>) => void
}

function DescriptionCell({ reward, onSave }: DescriptionCellProps) {
  const [editing, setEditing] = React.useState(false)
  const [value, setValue] = React.useState(reward.description)

  React.useEffect(() => {
    if (!editing) setValue(reward.description)
  }, [reward.description, editing])

  function commit() {
    setEditing(false)
    const trimmed = value.trim()
    if (trimmed !== reward.description) {
      onSave(reward.id, { description: trimmed })
    }
  }

  function cancel() {
    setValue(reward.description)
    setEditing(false)
  }

  if (editing) {
    return (
      <Textarea
        autoFocus
        rows={2}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel()
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) commit()
        }}
        className="min-w-56 resize-none text-sm"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="line-clamp-2 max-w-64 text-left text-sm text-muted-foreground hover:text-foreground"
    >
      {reward.description || <span className="italic">Click to add description...</span>}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Row-level edit drawer — opened via the reward name OR the pencil button
// ---------------------------------------------------------------------------

interface RewardDrawerProps {
  reward: Reward
  onSave: (id: string, updates: Partial<Omit<Reward, "id">>) => void
}

function RewardDrawer({ reward, onSave }: RewardDrawerProps) {
  const [open, setOpen] = React.useState(false)
  const [title, setTitle] = React.useState(reward.title)
  const [category, setCategory] = React.useState(reward.category)
  const [points, setPoints] = React.useState(String(reward.points))
  const [quantity, setQuantity] = React.useState(String(reward.quantity))
  const [status, setStatus] = React.useState<RewardStatus>(reward.status)
  const [stockStatus, setStockStatus] = React.useState<StockStatus>(reward.stockStatus)
  const [description, setDescription] = React.useState(reward.description)
  const [image, setImage] = React.useState(reward.image)
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Reset the form to the latest row data whenever the drawer is (re)opened.
  React.useEffect(() => {
    if (open) {
      setTitle(reward.title)
      setCategory(reward.category)
      setPoints(String(reward.points))
      setQuantity(String(reward.quantity))
      setStatus(reward.status)
      setStockStatus(reward.stockStatus)
      setDescription(reward.description)
      setImage(reward.image)
      setError(null)
    }
  }, [open, reward])

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => setImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  function handleSave() {
    if (!title.trim()) {
      setError("Reward name is required.")
      return
    }
    if (!category.trim()) {
      setError("Category is required.")
      return
    }
    const numericPoints = Number(points)
    if (!Number.isFinite(numericPoints) || numericPoints <= 0) {
      setError("Points must be a positive number.")
      return
    }
    const numericQuantity = Number(quantity)
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0 || !Number.isInteger(numericQuantity)) {
      setError("Quantity must be a whole number, 0 or more.")
      return
    }

    onSave(reward.id, {
      title: title.trim(),
      category: category.trim(),
      points: numericPoints,
      quantity: numericQuantity,
      status,
      stockStatus,
      description: description.trim(),
      image,
    })
    toast.success(`Saved ${title.trim()}`)
    setOpen(false)
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-fit truncate text-left font-medium text-foreground hover:underline"
        >
          {reward.title}
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label={`Edit ${reward.title}`}
        >
          <IconPencil className="size-3.5" />
        </button>
      </div>

      <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
        <DrawerContent>
          <DrawerHeader className="gap-1">
            <DrawerTitle>Edit reward</DrawerTitle>
            <DrawerDescription>Update this reward's details.</DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
            <div className="flex flex-col gap-3">
              <Label>Image</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <div className="flex items-center gap-3">
                <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                  {image ? (
                    <img src={image} alt={title} className="size-full object-cover" />
                  ) : (
                    <IconPhoto className="size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    {image ? "Replace" : "Upload"}
                  </Button>
                  {image && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setImage("")}>
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="drawer-title">Reward name</Label>
              <Input id="drawer-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="drawer-category">Category</Label>
                <Input
                  id="drawer-category"
                  list="drawer-category-suggestions"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
                <datalist id="drawer-category-suggestions">
                  {REWARD_CATEGORY_SUGGESTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="drawer-status">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as RewardStatus)}>
                  <SelectTrigger id="drawer-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="drawer-points">Points required</Label>
                <Input
                  id="drawer-points"
                  type="number"
                  min={1}
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="drawer-quantity">Quantity in stock</Label>
                <Input
                  id="drawer-quantity"
                  type="number"
                  min={0}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="drawer-stock">Stock status</Label>
              <Select value={stockStatus} onValueChange={(v) => setStockStatus(v as StockStatus)}>
                <SelectTrigger id="drawer-stock" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STOCK_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="drawer-description">Description</Label>
              <Textarea
                id="drawer-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DrawerFooter>
            <Button onClick={handleSave}>Save changes</Button>
            <DrawerClose>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

// ---------------------------------------------------------------------------
// Column definitions
// ---------------------------------------------------------------------------

function buildColumns(
  onSave: (id: string, updates: Partial<Omit<Reward, "id">>) => void,
  onDelete: (id: string) => void
): ColumnDef<Reward>[] {
  return [
    {
      id: "drag",
      header: () => null,
      cell: ({ row }) => <DragHandle id={row.original.id} />,
    },
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "title",
      header: "Reward",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
            {row.original.image ? (
              <img
                src={row.original.image}
                alt={row.original.title}
                className="size-full object-cover"
              />
            ) : (
              <IconPhoto className="size-4 text-muted-foreground" />
            )}
          </div>
          <RewardDrawer reward={row.original} onSave={onSave} />
        </div>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => (
        <Badge variant="outline" className="px-1.5 text-muted-foreground">
          {row.original.category}
        </Badge>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => <DescriptionCell reward={row.original} onSave={onSave} />,
    },
    {
      accessorKey: "points",
      header: () => <div className="w-full pr-6 text-right">Points</div>,
      cell: ({ row }) => (
        <div className="pr-6 text-right font-medium text-emerald-600">
          {row.original.points} pts
        </div>
      ),
    },
    {
      accessorKey: "quantity",
      header: () => <div className="w-full pl-2 pr-6 text-right">Quantity</div>,
      cell: ({ row }) => (
        <div className="pl-2 pr-6 text-right font-medium text-foreground">
          {row.original.quantity}
        </div>
      ),
    },
    {
      accessorKey: "stockStatus",
      header: () => <div className="pl-2">Stock</div>,
      cell: ({ row }) => (
        <div className="pl-2">
          <Badge variant="outline" className={`px-1.5 ${stockBadgeClass(row.original.stockStatus)}`}>
            {row.original.stockStatus}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={
            row.original.status === "Active"
              ? "gap-1 border-emerald-200 bg-emerald-100 px-1.5 text-emerald-700"
              : "gap-1 px-1.5 text-muted-foreground"
          }
        >
          {row.original.status === "Active" ? (
            <IconCircleCheckFilled className="size-3.5 fill-emerald-500" />
          ) : (
            <IconLoader className="size-3.5" />
          )}
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button
              variant="ghost"
              className="flex size-8 text-muted-foreground data-[state=open]:bg-muted"
              size="icon"
            >
              <IconDotsVertical />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              onClick={() =>
                onSave(row.original.id, {
                  status: row.original.status === "Active" ? "Draft" : "Active",
                })
              }
            >
              {row.original.status === "Active" ? "Move to Draft" : "Mark Active"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(row.original.id)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

// ---------------------------------------------------------------------------
// Draggable row wrapper
// ---------------------------------------------------------------------------

function DraggableRow({ row }: { row: Row<Reward> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  })

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}

// ---------------------------------------------------------------------------
// Main table
// ---------------------------------------------------------------------------

interface RewardsDataTableProps {
  data: Reward[]
  onUpdateReward: (id: string, updates: Partial<Omit<Reward, "id">>) => void
  onDeleteReward: (id: string) => void
  /** Optional: bubble the drag-reordered list back up to the parent's source of truth. */
  onReorder?: (data: Reward[]) => void
}

export function RewardsDataTable({
  data: incomingData,
  onUpdateReward,
  onDeleteReward,
  onReorder,
}: RewardsDataTableProps) {
  const [data, setData] = React.useState(() => incomingData)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const sortableId = React.useId()

  React.useEffect(() => {
    setData(incomingData)
  }, [incomingData])

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  const dataIds = React.useMemo<UniqueIdentifier[]>(() => data.map(({ id }) => id), [data])

  const columns = React.useMemo(
    () => buildColumns(onUpdateReward, onDeleteReward),
    [onUpdateReward, onDeleteReward]
  )

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    getRowId: (row) => row.id,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setData((prev) => {
        const oldIndex = dataIds.indexOf(active.id)
        const newIndex = dataIds.indexOf(over.id)
        const next = arrayMove(prev, oldIndex, newIndex)
        onReorder?.(next)
        return next
      })
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm">
              <IconLayoutColumns />
              <span className="hidden lg:inline">Customize Columns</span>
              <span className="lg:hidden">Columns</span>
              <IconChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {table
              .getAllColumns()
              .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
          id={sortableId}
        >
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="**:data-[slot=table-cell]:first:w-8">
              {table.getRowModel().rows?.length ? (
                <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                  {table.getRowModel().rows.map((row) => (
                    <DraggableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No rewards found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      <div className="flex items-center justify-between px-1">
        <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex w-full items-center gap-8 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Rows per page
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-fit items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <IconChevronsLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <IconChevronLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <IconChevronRight />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 lg:flex"
              size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              <IconChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}