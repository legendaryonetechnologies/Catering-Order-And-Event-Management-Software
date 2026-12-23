import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Star } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { useAppStore } from '@/stores/appStore'
import { formatCurrency, formatDate } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export function FeedbackPage() {
  const rows = useLiveQuery(() => db.feedback.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Customer Feedback" subtitle="Clearly fictional demonstration feedback records" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Customer Feedback"
        exportFilename="feedback"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'feedbackDate', header: 'Date', accessor: (r) => formatDate(r.feedbackDate) },
          { key: 'overallRating', header: 'Rating', align: 'center', accessor: (r) => r.overallRating, render: (r) => <span className="inline-flex items-center gap-1 font-bold text-[#D69A33]"><Star className="h-3.5 w-3.5 fill-current" />{r.overallRating}</span> },
          { key: 'comments', header: 'Comments', accessor: (r) => r.comments },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function ComplaintsPage() {
  const rows = useLiveQuery(() => db.complaints.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Complaints & Service Recovery" subtitle="Track customer issues, priority levels, and resolution actions" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Complaints"
        exportFilename="complaints"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
          { key: 'assignedManager', header: 'Owner', accessor: (r) => r.assignedManager },
          { key: 'targetDate', header: 'Target', accessor: (r) => formatDate(r.targetDate) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function CustomerPortalPage() {
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? []
  const quotes = useLiveQuery(() => db.quotations.toArray(), []) ?? []
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []
  const portalCustomerId = useAppStore((s) => s.portalCustomerId)
  const setPortalCustomerId = useAppStore((s) => s.setPortalCustomerId)

  const activeCustomer = customers.find((c) => c.id === portalCustomerId) ?? customers[0]
  const myQuotes = quotes.filter((q) => q.customerId === activeCustomer?.id)
  const myEvents = events.filter((e) => e.customerId === activeCustomer?.id)
  const myInvoices = invoices.filter((i) => i.customerId === activeCustomer?.id)

  const recordAcceptance = async (id: string) => {
    await db.quotations.update(id, { status: 'Accepted', updatedAt: new Date().toISOString() })
    toast.success('Simulated quotation acceptance recorded (Demo Mode)')
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#44243D] text-[#FAF6EE] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="font-display font-bold text-base">Customer Portal — Demo Mode</p>
          <p className="text-xs text-white/80">Simulated customer view sharing the local IndexedDB database. Not for multi-user production access.</p>
        </div>
        <select
          value={activeCustomer?.id ?? ''}
          onChange={(e) => setPortalCustomerId(e.target.value)}
          className="rounded-lg bg-white/15 border border-white/25 px-3 py-1.5 text-xs text-white focus:outline-none"
        >
          {customers.slice(0, 25).map((c) => (
            <option key={c.id} value={c.id} className="text-black">{c.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="text-sm font-bold font-display mb-2">My Events ({myEvents.length})</h3>
          <div className="space-y-2 text-xs">
            {myEvents.length === 0 ? <p className="text-[var(--text-secondary)]">No events yet.</p> : myEvents.map((e) => (
              <div key={e.id} className="rounded-lg bg-[var(--surface-elevated)] p-2.5">
                <p className="font-semibold">{e.title}</p>
                <p className="text-[var(--text-secondary)]">{formatDate(e.startDate)} • {e.confirmedGuests} guests</p>
                <div className="mt-1"><StatusBadge status={e.status} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="text-sm font-bold font-display mb-2">My Quotations ({myQuotes.length})</h3>
          <div className="space-y-2 text-xs">
            {myQuotes.length === 0 ? <p className="text-[var(--text-secondary)]">No quotations yet.</p> : myQuotes.map((q) => (
              <div key={q.id} className="rounded-lg bg-[var(--surface-elevated)] p-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{q.code} — {formatCurrency(q.grandTotal)}</p>
                  <p className="text-[var(--text-secondary)]">{q.packageName}</p>
                </div>
                {q.status === 'Submitted Record' ? (
                  <button type="button" onClick={() => recordAcceptance(q.id)} className="rounded bg-[#C45D28] px-2 py-1 text-[10px] font-semibold text-white">Accept</button>
                ) : (
                  <StatusBadge status={q.status} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="text-sm font-bold font-display mb-2">My Invoices ({myInvoices.length})</h3>
          <div className="space-y-2 text-xs">
            {myInvoices.length === 0 ? <p className="text-[var(--text-secondary)]">No invoices yet.</p> : myInvoices.map((i) => (
              <div key={i.id} className="rounded-lg bg-[var(--surface-elevated)] p-2.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{i.code}</p>
                  <p className="text-[var(--text-secondary)]">Total: {formatCurrency(i.totalAmount)} • Bal: {formatCurrency(i.outstandingBalance)}</p>
                </div>
                <StatusBadge status={i.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AnalyticsPage({ domain = 'overview' }: { domain?: string }) {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? []
  const inventory = useLiveQuery(() => db.inventoryItems.toArray(), []) ?? []
  const [selectedReport, setSelectedReport] = useState(domain)

  const chartData = useMemo(() => {
    if (selectedReport === 'inventory') {
      const map = new Map<string, number>()
      for (const i of inventory) {
        map.set(i.category, (map.get(i.category) ?? 0) + i.currentStock * i.avgUnitCost)
      }
      return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value) }))
    }
    if (selectedReport === 'finance') {
      const map = new Map<string, number>()
      for (const e of expenses.filter((x) => x.status === 'Posted')) {
        map.set(e.category, (map.get(e.category) ?? 0) + e.amount)
      }
      return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value) }))
    }
    const map = new Map<string, number>()
    for (const e of events) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.revenue)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value) }))
  }, [selectedReport, events, expenses, inventory])

  const titles: Record<string, string> = {
    overview: 'Reports & Analytics Centre',
    sales: 'Sales Analytics',
    events: 'Event Analytics',
    kitchen: 'Kitchen Analytics',
    inventory: 'Inventory Valuation Analytics',
    finance: 'Financial Expense Analytics',
  }

  return (
    <div className="space-y-4">
      <PageHeader title={titles[selectedReport] ?? 'Analytics'} subtitle="All charts derive dynamically from stored IndexedDB records" />
      <div className="flex flex-wrap gap-1.5">
        {[
          ['overview', 'All Revenue'],
          ['events', 'By Event Type'],
          ['inventory', 'Inventory Valuation'],
          ['finance', 'Expenses by Category'],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSelectedReport(k)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${selectedReport === k ? 'bg-[#44243D] text-white border-[#44243D]' : 'bg-[var(--surface)] border-[var(--border)]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val) => formatCurrency(Number(val))} />
              <Bar dataKey="value" fill="#C45D28" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <DataTable
        data={invoices.filter((i) => !i.archived)}
        exportTitle={titles[selectedReport] ?? 'Financial Report'}
        exportFilename={`report-${selectedReport}`}
        columns={[
          { key: 'code', header: 'Invoice #', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'invoiceDate', header: 'Date', accessor: (r) => formatDate(r.invoiceDate) },
          { key: 'totalAmount', header: 'Total', align: 'right', accessor: (r) => r.totalAmount, render: (r) => formatCurrency(r.totalAmount) },
          { key: 'outstandingBalance', header: 'Outstanding', align: 'right', accessor: (r) => r.outstandingBalance, render: (r) => formatCurrency(r.outstandingBalance) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}
