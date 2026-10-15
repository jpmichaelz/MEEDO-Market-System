"use client"

import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { motion, AnimatePresence } from "framer-motion"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { PhantomLoader } from "@/components/ui/loading/phantom-loader"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  onSelectionChange?: (selectedRows: TData[]) => void
  onRowClick?: (row: TData) => void
  bulkActions?: (selectedRows: TData[], onClearSelection: () => void) => React.ReactNode
  enableRowSelection?: boolean
  loading?: boolean
  emptyMessage?: string
  getRowClassName?: (row: TData) => string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onSelectionChange,
  onRowClick,
  bulkActions: BulkActions,
  enableRowSelection = true,
  loading = false,
  emptyMessage = "No results found.",
  getRowClassName,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  React.useEffect(() => {
    if (onSelectionChange) {
      const selectedRows = table.getFilteredSelectedRowModel().rows.map(row => row.original)
      onSelectionChange(selectedRows)
    }
  }, [rowSelection, onSelectionChange, table])

  const selectedRowCount = table.getFilteredSelectedRowModel().rows.length
  const hasSelection = selectedRowCount > 0

  const enhancedColumns = React.useMemo(() => {
    if (!enableRowSelection) return columns

    return [
      {
        id: "select",
        header: ({ table }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && "indeterminate")
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all"
              className="w-3.5 h-3.5"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Select row"
              className="w-3.5 h-3.5"
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      ...columns,
    ] as ColumnDef<TData, TValue>[]
  }, [columns, enableRowSelection])

  return (
    <div className="w-full space-y-2 md:space-y-3">
      <AnimatePresence>
        {hasSelection && BulkActions && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="sticky top-2 z-30 mb-2"
          >
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl text-slate-900 dark:text-slate-100 px-3 py-1.5 rounded-lg shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2 transition-all">
              {/* Left side: selection count tag */}
              <div className="flex items-center gap-2">
                <span className="flex h-4.5 min-w-4.5 px-1.5 items-center justify-center rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-xs">
                  {selectedRowCount}
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {selectedRowCount} {selectedRowCount === 1 ? "item" : "items"} selected
                </span>
              </div>

              {/* Right side: compact bulk action buttons */}
              <div className="flex items-center gap-2">
                {BulkActions(
                  table.getFilteredSelectedRowModel().rows.map((row: { original: TData }) => row.original),
                  () => table.resetRowSelection()
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <PhantomLoader isLoading={loading} animation="shimmer" duration={1.5}>
        <div className="border border-blue-200/80 sm:border-slate-200/90 dark:border-blue-900/50 dark:sm:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
          {/* Responsive table container with single clean horizontal scroll if needed */}
          <div className="overflow-x-auto">
            <Table>
            <TableHeader className="sticky top-0 z-20 bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-2xs border-b border-slate-200/80 dark:border-zinc-700/80">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="border-b border-slate-200/80 dark:border-zinc-700/80 hover:bg-transparent hover:shadow-none">
                  {headerGroup.headers.map((header) => {
                      const headerText = typeof header.column.columnDef.header === 'string' 
                        ? header.column.columnDef.header 
                        : header.column.columnDef.header?.toString?.() || '';
                      const isVendorColumn = headerText === 'Vendor' || headerText === 'Applicant';
                      
                      const columnMeta = header.column.columnDef.meta as { className?: string };
                      return (
                        <TableHead 
                          key={header.id} 
                          className={`h-8.5 md:h-9.5 px-2 md:px-3 py-1.5 md:py-2 text-[11px] md:text-xs font-bold text-slate-700 dark:text-zinc-300 ${
                            isVendorColumn ? 'text-left' : 'text-center'
                          } ${columnMeta?.className || ''}`}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      );
                    })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <TableRow key={`skeleton-row-${rowIndex}`} className="border-b border-slate-100 dark:border-zinc-800 hover:shadow-none">
                    {enhancedColumns.map((_, colIndex) => (
                      <TableCell key={`skeleton-cell-${rowIndex}-${colIndex}`} className="p-2.5">
                        <div className="h-3.5 bg-slate-200/60 dark:bg-zinc-700/60 rounded-md w-2/3 mx-auto animate-pulse" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => {
                  const statusRowClass = getRowClassName?.(row.original) ?? ''

                  return (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    onClick={(e) => {
                      const target = e.target as HTMLElement;
                      if (target.closest('button') || target.closest('[role="checkbox"]') || target.closest('input') || target.closest('a')) {
                        return;
                      }
                      onRowClick?.(row.original);
                    }}
                    className={row.getIsSelected() 
                      ? "bg-blue-100 dark:bg-blue-950/60 border-l-4 border-l-blue-600 shadow-2xs hover:bg-blue-150 dark:hover:bg-blue-900/60 cursor-pointer transition-colors duration-150 border-b border-blue-300 dark:border-blue-800"
                      : statusRowClass
                        ? `group transition-colors duration-150 border-b border-blue-200/60 sm:border-slate-100 dark:border-blue-900/40 dark:sm:border-zinc-800/80 cursor-pointer ${statusRowClass}`
                        : "hover:bg-blue-100/80 dark:hover:bg-blue-950/60 cursor-pointer transition-colors duration-150 border-b border-blue-200/70 sm:border-slate-100 dark:border-blue-900/40 dark:sm:border-zinc-800/80"
                    }
                  >
                    {row.getVisibleCells().map((cell) => {
                      const headerText = typeof cell.column.columnDef.header === 'string' 
                        ? cell.column.columnDef.header 
                        : cell.column.columnDef.header?.toString?.() || '';
                      const isVendorColumn = headerText === 'Vendor' || headerText === 'Applicant';
                      const alignmentClass = isVendorColumn ? 'text-left' : 'text-center';
                      const columnMeta = cell.column.columnDef.meta as { className?: string };
                      
                      return (
                        <TableCell 
                          key={cell.id}
                          className={`px-2 md:px-3 py-1.5 md:py-2 text-[11px] md:text-xs ${row.getIsSelected() 
                            ? "text-slate-800 dark:text-slate-200 font-medium"
                            : "text-slate-700 dark:text-slate-300"
                          } ${alignmentClass} ${columnMeta?.className || ''}`}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={enhancedColumns.length} className="h-20 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <div className="text-xl mb-1.5">{'\ud83d\udccb'}</div>
                      <p className="text-xs">{emptyMessage}</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>
        </div>
      </PhantomLoader>

      {/* Pagination Footer - Shows page controls and row selection info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-2 py-2 text-xs">
        {/* Selection info */}
        <div className="text-xs text-muted-foreground text-center sm:text-left">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        
        {/* Pagination controls */}
        <div className="flex items-center justify-center sm:justify-end gap-3 sm:gap-4">
          {/* Rows per page selector */}
          <div className="flex items-center space-x-1.5">
            <p className="text-xs font-medium whitespace-nowrap">Rows per page</p>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value))
              }}
              aria-label="Rows per page"
              className="h-7 w-[65px] rounded border border-input bg-background px-2 py-0.5 text-xs focus:ring-1 focus:ring-ring"
            >
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>
          
          {/* Page info */}
          <div className="flex min-w-[70px] items-center justify-center text-xs font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          
          {/* Navigation buttons */}
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              aria-label="Go to previous page"
              className="h-7 px-2 text-xs"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-label="Go to next page"
              className="h-7 px-2 text-xs"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
