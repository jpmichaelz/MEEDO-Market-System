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
  bulkActions?: React.ComponentType<{ selectedRows: TData[]; onClearSelection: () => void }>
  enableRowSelection?: boolean
  loading?: boolean
  emptyMessage?: string
  getRowClassName?: (row: TData) => string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onSelectionChange,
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
      ...columns,
    ] as ColumnDef<TData, TValue>[]
  }, [columns, enableRowSelection])

  return (
    <div className="w-full space-y-4">
      {hasSelection && BulkActions && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 sm:p-4 border border-blue-200/50 dark:border-blue-700/30 shadow-sm">
          {/* Mobile: Column layout, Desktop: Row layout */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            {/* Selection count - always first */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white text-sm font-semibold flex-shrink-0">
                {selectedRowCount}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {selectedRowCount} {selectedRowCount === 1 ? "item" : "items"} selected
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400 sm:hidden">
                  of {table.getFilteredRowModel().rows.length} total
                </span>
              </div>
            </div>
            
            {/* Mobile: Bulk actions below, Desktop: on the right */}
            <div className="flex-1 sm:hidden" />
            <div className="w-full sm:w-auto sm:flex-1" />
            
            <div className="w-full sm:w-auto">
              <BulkActions
                selectedRows={table.getFilteredSelectedRowModel().rows.map(row => row.original)}
                onClearSelection={() => table.resetRowSelection()}
              />
            </div>
          </div>
        </div>
      )}

      <PhantomLoader isLoading={loading} animation="shimmer" duration={1.5}>
        <div className="border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
          {/* Responsive table container with horizontal scroll */}
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  {headerGroup.headers.map((header) => {
                      const headerText = typeof header.column.columnDef.header === 'string' 
                        ? header.column.columnDef.header 
                        : header.column.columnDef.header?.toString?.() || '';
                      const isVendorColumn = headerText === 'Vendor';
                      
                      const columnMeta = header.column.columnDef.meta as { className?: string };
                      return (
                        <TableHead 
                          key={header.id} 
                          className={`font-semibold text-slate-700 dark:text-slate-300 ${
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
                  <TableRow key={`skeleton-row-${rowIndex}`} className="border-b border-slate-100 dark:border-slate-800">
                    {enhancedColumns.map((_, colIndex) => (
                      <TableCell key={`skeleton-cell-${rowIndex}-${colIndex}`} className="p-4">
                        <div className="h-4 bg-slate-200/50 dark:bg-slate-700/50 rounded w-2/3 mx-auto" />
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
                    className={row.getIsSelected() 
                      ? "bg-gradient-to-r from-blue-50 via-blue-50/80 to-indigo-50 dark:from-blue-900/30 dark:via-blue-900/20 dark:to-indigo-900/30 border-l-4 border-l-blue-500 shadow-[inset_0_0_0_1px_rgb(59_130_246_0.1)] dark:shadow-[inset_0_0_0_1px_rgb(59_130_246_0.2)] hover:from-blue-100 hover:via-blue-100/80 hover:to-indigo-100 dark:hover:from-blue-900/40 dark:hover:via-blue-900/30 dark:hover:to-indigo-900/40"
                      : statusRowClass
                        ? `group transition-colors duration-200 border-b ${statusRowClass}`
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800"
                    }
                  >
                    {row.getVisibleCells().map((cell) => {
                      const headerText = typeof cell.column.columnDef.header === 'string' 
                        ? cell.column.columnDef.header 
                        : cell.column.columnDef.header?.toString?.() || '';
                      const isVendorColumn = headerText === 'Vendor';
                      const alignmentClass = isVendorColumn ? 'text-left' : 'text-center';
                      const columnMeta = cell.column.columnDef.meta as { className?: string };
                      
                      return (
                        <TableCell 
                          key={cell.id}
                          className={`${row.getIsSelected() 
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
                  <TableCell colSpan={enhancedColumns.length} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <div className="text-2xl mb-2">{'\ud83d\udccb'}</div>
                      <p className="text-sm">{emptyMessage}</p>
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-2 py-4">
        {/* Selection info - Mobile: top, Desktop: left */}
        <div className="text-sm text-muted-foreground text-center sm:text-left">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        
        {/* Pagination controls - Mobile: centered column, Desktop: right row */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-8">
          {/* Rows per page selector */}
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium whitespace-nowrap">Rows per page</p>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value))
              }}
              className="h-8 w-[70px] rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>
          
          {/* Page info */}
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          
          {/* Navigation buttons */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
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
