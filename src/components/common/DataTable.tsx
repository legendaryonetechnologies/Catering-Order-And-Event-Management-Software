import { useMemo, useState, type ReactNode } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
  ArrowUpDown,
} from 'lucide-react'
import { exportTableToPdf, exportToCsv, exportToExcel } from '@/services/export'
import { useAppStore } from '@/stores/appStore'
import { cn } from '@/utils/format'

export interface ColumnDef<T> {
  key: string
  header: string
  accessor?: (row: T) => string | number | undefined | null
  render?: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  className?: string
}

interface DataTableProps<T extends { id: string }> {
  data: T[]
  columns: ColumnDef<T>[]
  searchPlaceholder?: string
  exportTitle?: string
  exportFilename?: string
  pageSizeOptions?: number[]
  defaultPageSize?: number
  toolbarExtra?: ReactNode
  emptyMessage?: string
  onRowClick?: (row: T) => void
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  exportTitle = 'Report',
  exportFilename = 'leo-catering-export',
  pageSizeOptions = [10, 25, 50],
  defaultPageSize = 10,
  toolbarExtra,
  emptyMessage = 'No matching records found.',
  onRowClick,
}: DataTableProps<T>) {
  const tableDensity = useAppStore((s) => s.tableDensity)
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<string>('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data
    return data.filter((row) =>
      columns.some((col) => {
        const val = col.accessor
          ? col.accessor(row)
          : (row as Record<string, unknown>)[col.key]
        return String(val ?? '').toLowerCase().includes(q)
      })
    )
  }, [data, query, columns])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const col = columns.find((c) => c.key === sortKey)
    if (!col) return filtered
    return [...filtered].sort((a, b) => {
      const av = col.accessor ? col.accessor(a) : (a as Record<string, unknown>)[col.key]
      const bv = col.accessor ? col.accessor(b) : (b as Record<string, unknown>)[col.key]
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      const as = String(av ?? '').toLowerCase()
      const bs = String(bv ?? '').toLowerCase()
      return sortDir === 'asc' ? as.localeCompare(bs) : bs.localeCompare(as)
    })
  }, [filtered, sortKey, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize)

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const getExportData = () => {
    const exportCols = columns.filter((c) => c.key !== 'actions')
    const headers = exportCols.map((c) => c.header)
    const rows = sorted.map((row) =>
      exportCols.map((col) => {
        const v = col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key]
        return v === null || v === undefined ? '' : typeof v === 'number' ? v : String(v)
      })
    )
    return { headers, rows }
  }

  const cellPad = tableDensity === 'compact' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-[13px]'

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div className="flex flex-col gap-2.5 border-b border-[var(--border)] p-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder={searchPlaceholder}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#C45D28] focus:outline-none"
            />
          </div>
          {toolbarExtra}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const { headers, rows } = getExportData()
              exportToCsv(exportFilename, headers, rows)
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            title="Export CSV"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => {
              const { headers, rows } = getExportData()
              exportToExcel(exportFilename, exportTitle, headers, rows)
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            title="Export Excel"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Excel
          </button>
          <button
            type="button"
            onClick={() => {
              const { headers, rows } = getExportData()
              exportTableToPdf(exportFilename, exportTitle, headers, rows)
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            title="Export PDF"
          >
            <FileText className="h-3.5 w-3.5" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
            title="Print"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-[var(--surface-elevated)] border-b border-[var(--border)]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    cellPad,
                    'font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)] whitespace-nowrap',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.className
                  )}
                >
                  {col.sortable !== false && col.key !== 'actions' ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={cn(
                        'inline-flex items-center gap-1 hover:text-[var(--text-primary)]',
                        col.align === 'right' && 'ml-auto'
                      )}
                    >
                      {col.header}
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-sm text-[var(--text-secondary)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    'transition-colors hover:bg-[var(--surface-elevated)]/60',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        cellPad,
                        'text-[var(--text-primary)] align-middle',
                        col.align === 'right' && 'text-right tabular-nums',
                        col.align === 'center' && 'text-center',
                        col.className
                      )}
                    >
                      {col.render
                        ? col.render(row)
                        : String(
                            (col.accessor
                              ? col.accessor(row)
                              : (row as Record<string, unknown>)[col.key]) ?? '—'
                          )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 border-t border-[var(--border)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-[var(--text-primary)]">{sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1}</strong>–
            <strong className="text-[var(--text-primary)]">{Math.min(safePage * pageSize, sorted.length)}</strong> of{' '}
            <strong className="text-[var(--text-primary)]">{sorted.length}</strong>
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
            aria-label="Rows per page"
            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-xs text-[var(--text-primary)]"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center rounded-md border border-[var(--border)] px-2 py-1 disabled:opacity-40 hover:bg-[var(--surface-elevated)]"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 tabular-nums">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center rounded-md border border-[var(--border)] px-2 py-1 disabled:opacity-40 hover:bg-[var(--surface-elevated)]"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
