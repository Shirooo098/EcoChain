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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  getStockStatus,
  type Reward,
  type RewardInput,
  type RewardStatus,
  type StockStatus,
} from "@/types/reward"
import { rewardImageSchema } from "@/lib/rewards"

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
      return "border-success/30 bg-success/10 text-success"
    case "Limited Stock":
      return "border-warning/30 bg-warning/10 text-warning"
    case "Out of Stock":
      return "border-destructive/30 bg-destructive/10 text-destructive"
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
        className="text-sm resize-none w-full min-w-40"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="text-sm text-left line-clamp-2 w-full min-w-40 max-w-72 text-muted-foreground hover:text-foreground"
    >
      {reward.description || (
        <>
          Add description<span className="sr-only"> for {reward.title}</span>
        </>
      )}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Edit reward — centered modal, no Cancel button (close via the X in the
// corner, same as Add Reward). Stock status is shown read-only, computed
// live from the quantity field.
// ---------------------------------------------------------------------------

type UpdateRewardFn = (
  id: string,
  updates: Partial<RewardInput>,
  imageFile?: File | null,
  removeImage?: boolean
) => Promise<void>

interface EditRewardDialogProps {
  reward: Reward
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: UpdateRewardFn
}

function EditRewardDialog({ reward, open, onOpenChange, onSave }: EditRewardDialogProps) {
  const [title, setTitle] = React.useState(reward.title)
  const [category, setCategory] = React.useState(reward.category)
  const [points, setPoints] = React.useState(String(reward.points))
  const [quantity, setQuantity] = React.useState(String(reward.quantity))
  const [status, setStatus] = React.useState<RewardStatus>(reward.status)
  const [description, setDescription] = React.useState(reward.description)
  const [imagePreview, setImagePreview] = React.useState(reward.image)
  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (open) {
      setTitle(reward.title)
      setCategory(reward.category)
      setPoints(String(reward.points))
      setQuantity(String(reward.quantity))
      setStatus(reward.status)
      setDescription(reward.description)
      setImagePreview(reward.image)
      setImageFile(null)
      setError(null)
    }
  }, [open, reward])

  const quantityNum = Number(quantity)
  const previewStock = Number.isFinite(quantityNum) ? getStockStatus(quantityNum) : reward.stockStatus

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]

    if (!file) return

    if (!rewardImageSchema.safeParse(file).success) {
      setError("Image must be JPEG, PNG, or WebP and no larger than 5MB.")

      return
    }

    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  function handleRemoveImage() {
    setImagePreview("")
    setImageFile(null)

    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleSave() {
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

    const removeImage = !imagePreview && !imageFile && !!reward.image

    setError(null)
    setSaving(true)

    try {
      await onSave(
        reward.id,
        {
          title: title.trim(),
          category: category.trim(),
          points: numericPoints,
          quantity: numericQuantity,
          status,
          description: description.trim(),
        },
        imageFile,
        removeImage
      )
      toast.success(`Saved ${title.trim()}`)
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save reward.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit reward</DialogTitle>
        </DialogHeader>

        <div className="grid max-h-[70vh] gap-4 overflow-y-auto py-2 pr-1 text-sm">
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
              <div className="flex items-center justify-center overflow-hidden border rounded-lg size-20 bg-muted">
                {imagePreview ? (
                  <img src={imagePreview} alt={title} className="object-cover size-full" />
                ) : (
                  <IconPhoto className="size-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  {imagePreview ? "Replace" : "Upload"}
                </Button>
                {imagePreview && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleRemoveImage}>
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="edit-title">Reward name</Label>
            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-3">
              <Label htmlFor="edit-category">Category</Label>
              <Input
                id="edit-category"
                list="edit-category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <datalist id="edit-category-suggestions">
                {REWARD_CATEGORY_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as RewardStatus)}>
                <SelectTrigger id="edit-status" className="w-full">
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
              <Label htmlFor="edit-points">Points required</Label>
              <Input
                id="edit-points"
                type="number"
                min={1}
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="edit-quantity">Quantity in stock</Label>
              <Input
                id="edit-quantity"
                type="number"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Stock status</Label>
            <div>
              <Badge variant="outline" className={`px-1.5 ${stockBadgeClass(previewStock)}`}>
                {previewStock}
              </Badge>
              <span className="ml-2 text-xs text-muted-foreground">Set automatically from quantity</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Row actions — 3-dot menu drives Edit / Mark Active / Delete
// ---------------------------------------------------------------------------

interface RowActionsProps {
  reward: Reward
  onSave: UpdateRewardFn
  onDelete: (id: string) => void
}

function RowActions({ reward, onSave, onDelete }: RowActionsProps) {
  const [editOpen, setEditOpen] = React.useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button
            variant="ghost"
            className="flex size-8 text-muted-foreground data-[state=open]:bg-muted"
            size="icon"
          />}>
            <IconDotsVertical />
            <span className="sr-only">Open menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={() => setEditOpen(true)}>Edit</DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              onSave(reward.id, {
                status: reward.status === "Active" ? "Draft" : "Active",
              })
            }
          >
            {reward.status === "Active" ? "Move to Draft" : "Mark Active"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(reward.id)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditRewardDialog reward={reward} open={editOpen} onOpenChange={setEditOpen} onSave={onSave} />
    </>
  )
}

// ---------------------------------------------------------------------------
// Column definitions
// ---------------------------------------------------------------------------

function buildColumns(
  onSave: UpdateRewardFn,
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
      header: () => <div className="w-48">Reward</div>,
      cell: ({ row }) => (
        <div className="flex items-center w-48 gap-3">
          <div className="flex items-center justify-center overflow-hidden border rounded-md size-12 shrink-0 bg-muted">
            {row.original.image ? (
              <img
                src={row.original.image}
                alt={row.original.title}
                className="object-cover size-full"
              />
            ) : (
              <IconPhoto className="size-5 text-muted-foreground" />
            )}
          </div>
          <span className="font-medium truncate text-foreground">{row.original.title}</span>
        </div>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "category",
      header: () => <div className="w-24">Category</div>,
      cell: ({ row }) => (
        <div className="w-24">
          <Badge variant="outline" title={row.original.category} className="max-w-full px-1.5 text-muted-foreground">
            <span className="truncate">{row.original.category}</span>
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: () => <div className="min-w-40">Description</div>,
      cell: ({ row }) => <DescriptionCell reward={row.original} onSave={onSave} />,
    },
    {
      accessorKey: "points",
      header: () => <div className="w-24 pr-4 text-right">Points</div>,
      cell: ({ row }) => (
        <div className="w-24 pr-4 font-medium text-right text-success">
          {row.original.points} pts
        </div>
      ),
    },
    {
      accessorKey: "quantity",
      header: () => <div className="w-24 pr-4 text-right">Quantity</div>,
      cell: ({ row }) => (
        <div className="w-24 pr-4 font-medium text-right text-foreground">
          {row.original.quantity}
        </div>
      ),
    },
    {
      accessorKey: "stockStatus",
      header: () => <div className="w-28 pl-2">Stock</div>,
      cell: ({ row }) => {
        const computed = getStockStatus(row.original.quantity)

        return (
          <div className="w-28 pl-2">
            <Badge variant="outline" className={`px-1.5 ${stockBadgeClass(computed)}`}>
              {computed}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: () => <div className="w-28">Status</div>,
      cell: ({ row }) => (
        <div className="w-28">
          <Badge
            variant="outline"
            className={
              row.original.status === "Active"
                ? "gap-1 border-emerald-200 bg-emerald-100 px-1.5 text-emerald-700"
                : "gap-1 px-1.5 text-muted-foreground"
            }
          >
            {row.original.status === "Active" ? (
              <IconCircleCheckFilled className="size-3.5 fill-success" />
            ) : (
              <IconLoader className="size-3.5" />
            )}
            {row.original.status}
          </Badge>
        </div>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => <RowActions reward={row.original} onSave={onSave} onDelete={onDelete} />,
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
  onUpdateReward: UpdateRewardFn
  onDeleteReward: (id: string) => void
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
    <div className="flex flex-col w-full gap-4">
      <div className="flex items-center justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              <IconLayoutColumns />
              <span className="hidden lg:inline">Customize Columns</span>
              <span className="lg:hidden">Columns</span>
              <IconChevronDown />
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

      <div className="overflow-hidden border rounded-lg">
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
        <div className="flex-1 hidden text-sm text-muted-foreground lg:flex">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex items-center w-full gap-8 lg:w-fit">
          <div className="items-center hidden gap-2 lg:flex">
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
          <div className="flex items-center justify-center text-sm font-medium w-fit">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
          </div>
          <div className="flex items-center gap-2 ml-auto lg:ml-0">
            <Button
              variant="outline"
              className="hidden w-8 h-8 p-0 lg:flex"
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
