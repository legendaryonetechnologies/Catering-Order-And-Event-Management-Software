import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertTriangle,
  CalendarCheck,
  ChefHat,
  CreditCard,
  FileText,
  Package,
  Plus,
  Receipt,
  Scale,
  ShoppingCart,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { db } from '@/database/db'
import { t } from '@/i18n/translations'
import { useAppStore } from '@/stores/appStore'
import { formatCurrency, formatDate, formatNumber, todayISO } from '@/utils/format'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const PIE_COLORS = ['#44243D', '#C45D28', '#657747', '#D69A33', '#303039', '#8B5E83']

export function DashboardPage() {
  const language = useAppStore((s) => s.language)
  const branchId = useAppStore((s) => s.activeBranchId)
  const today = todayISO()

  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? []
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? []
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  const production = useLiveQuery(() => db.productionOrders.toArray(), []) ?? []
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? []
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? []
  const inventory = useLiveQuery(() => db.inventoryItems.toArray(), []) ?? []
  const purchaseReq = useLiveQuery(() => db.purchaseRequests.toArray(), []) ?? []
  const staff = useLiveQuery(() => db.employees.toArray(), []) ?? []
  const eqReservations = useLiveQuery(() => db.equipmentReservations.toArray(), []) ?? []
  const activities = useLiveQuery(() => db.activityLogs.reverse().limit(8).toArray(), []) ?? []

  const filteredEvents = useMemo(
    () => events.filter((e) => !e.archived && (branchId === 'ALL' || e.branchId === branchId)),
    [events, branchId]
  )
  const filteredEnquiries = useMemo(
    () => enquiries.filter((e) => !e.archived && (branchId === 'ALL' || e.branchId === branchId)),
    [enquiries, branchId]
  )
  const filteredQuotes = useMemo(
    () => quotations.filter((q) => !q.archived && (branchId === 'ALL' || q.branchId === branchId)),
    [quotations, branchId]
  )
  const filteredOrders = useMemo(
    () => orders.filter((o) => !o.archived && (branchId === 'ALL' || o.branchId === branchId)),
    [orders, branchId]
  )
  const filteredInvoices = useMemo(
    () => invoices.filter((i) => !i.archived && (branchId === 'ALL' || i.branchId === branchId)),
    [invoices, branchId]
  )
  const filteredExpenses = useMemo(
    () => expenses.filter((e) => !e.archived && e.status === 'Posted' && (branchId === 'ALL' || e.branchId === branchId)),
    [expenses, branchId]
  )

  const kpis = useMemo(() => {
    const todaysEvents = filteredEvents.filter((e) => e.startDate === today && e.status !== 'Cancelled')
    const upcomingEvents = filteredEvents.filter(
      (e) => e.startDate > today && e.status !== 'Cancelled' && e.status !== 'Completed'
    )
    const pendingEnquiries = filteredEnquiries.filter(
      (e) => !['Confirmed', 'Lost'].includes(e.status)
    )
    const awaitingQuotes = filteredQuotes.filter(
      (q) => q.status === 'Submitted Record' || q.status === 'Negotiation' || q.status === 'Draft'
    )
    const confirmedOrders = filteredOrders.filter(
      (o) => !['Cancelled', 'Completed'].includes(o.status)
    )
    const todaysGuests = todaysEvents.reduce((s, e) => s + (e.confirmedGuests || e.expectedGuests), 0)
    const activeProduction = production.filter(
      (p) => !p.archived && !['Completed', 'Cancelled'].includes(p.status)
    )
    const totalInvoiced = filteredInvoices
      .filter((i) => i.status !== 'Cancelled')
      .reduce((s, i) => s + i.totalAmount, 0)
    const totalCollected = payments
      .filter((p) => !p.archived && !p.reversed)
      .reduce((s, p) => s + p.amount, 0)
    const outstanding = filteredInvoices
      .filter((i) => i.status !== 'Cancelled')
      .reduce((s, i) => s + i.outstandingBalance, 0)
    const lowStock = inventory.filter(
      (i) => !i.archived && i.currentStock - i.reservedStock <= i.minimumStock
    )
    const pendingPR = purchaseReq.filter((p) => !p.archived && p.status === 'Pending')
    const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0)
    const contribution = totalInvoiced - totalExpenses

    return {
      todaysEvents,
      upcomingEvents,
      pendingEnquiries: pendingEnquiries.length,
      awaitingQuotes: awaitingQuotes.length,
      confirmedOrders: confirmedOrders.length,
      todaysGuests,
      activeProduction: activeProduction.length,
      totalInvoiced,
      totalCollected,
      outstanding,
      lowStock,
      pendingPR: pendingPR.length,
      totalExpenses,
      contribution,
    }
  }, [
    filteredEvents,
    filteredEnquiries,
    filteredQuotes,
    filteredOrders,
    production,
    filteredInvoices,
    payments,
    inventory,
    purchaseReq,
    filteredExpenses,
    today,
  ])

  const eventCategoryData = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of filteredEvents) {
      map.set(e.category, (map.get(e.category) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).slice(0, 6)
  }, [filteredEvents])

  const pipelineData = useMemo(() => {
    const stages = [
      'New Enquiry',
      'Contacted',
      'Site Visit Scheduled',
      'Quotation Submitted',
      'Negotiation',
      'Confirmed',
    ]
    return stages.map((stage) => ({
      stage: stage.replace('Scheduled', 'Sched.').replace('Submitted', 'Sub.'),
      count: filteredEnquiries.filter((e) => e.status === stage).length,
    }))
  }, [filteredEnquiries])

  const revVsExpData = useMemo(() => {
    return [
      { period: 'Week 1', Revenue: Math.round(kpis.totalInvoiced * 0.22), Expenses: Math.round(kpis.totalExpenses * 0.24) },
      { period: 'Week 2', Revenue: Math.round(kpis.totalInvoiced * 0.28), Expenses: Math.round(kpis.totalExpenses * 0.26) },
      { period: 'Week 3', Revenue: Math.round(kpis.totalInvoiced * 0.21), Expenses: Math.round(kpis.totalExpenses * 0.22) },
      { period: 'Week 4', Revenue: Math.round(kpis.totalInvoiced * 0.29), Expenses: Math.round(kpis.totalExpenses * 0.28) },
    ]
  }, [kpis.totalInvoiced, kpis.totalExpenses])

  const kitchenSummary = useMemo(() => {
    const groups = [
      { label: 'Planned / Pending', statuses: ['Planned', 'Ingredients Reserved', 'Preparation Pending'], color: 'bg-slate-400' },
      { label: 'In Preparation / Cooking', statuses: ['In Preparation', 'Cooking', 'Quality Review'], color: 'bg-[#C45D28]' },
      { label: 'Ready / Dispatched', statuses: ['Ready', 'Dispatched'], color: 'bg-[#D69A33]' },
      { label: 'Completed', statuses: ['Completed'], color: 'bg-[#657747]' },
    ]
    return groups.map((g) => ({
      ...g,
      count: production.filter((p) => !p.archived && g.statuses.includes(p.status)).length,
    }))
  }, [production])

  const availableStaff = staff.filter((s) => !s.archived && s.availability === 'Available').length

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('dashboard.title', language)}
        subtitle={t('dashboard.subtitle', language)}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/sales/quotations"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AA4E1F]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Quotation
            </Link>
            <Link
              to="/kitchen/ingredients"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#44243D] px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#5C3353]"
            >
              <Scale className="h-3.5 w-3.5" />
              Ingredient Calculator
            </Link>
          </div>
        }
      />

      {/* Quick Actions Strip */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'Add Customer', to: '/customers', icon: UserPlus },
          { label: 'Book Event', to: '/events', icon: CalendarCheck },
          { label: 'Build Menu', to: '/menus/builder', icon: FileText },
          { label: 'Schedule Production', to: '/kitchen/production', icon: ChefHat },
          { label: 'Assign Staff', to: '/hr/scheduling', icon: Users },
          { label: 'Record Payment', to: '/finance/payments', icon: CreditCard },
          { label: 'Create Invoice', to: '/finance/invoices', icon: Receipt },
        ].map((qa) => {
          const Icon = qa.icon
          return (
            <Link
              key={qa.label}
              to={qa.to}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#C45D28]/50 hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <Icon className="h-3.5 w-3.5 text-[#C45D28]" />
              {qa.label}
            </Link>
          )
        })}
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        <KpiCard title="Today's Events" value={kpis.todaysEvents.length} subtitle={`${formatNumber(kpis.todaysGuests)} guests`} icon={CalendarCheck} to="/today" accent="aubergine" />
        <KpiCard title="Upcoming Events" value={kpis.upcomingEvents.length} subtitle="Scheduled" icon={FileText} to="/events" accent="orange" />
        <KpiCard title="Pending Enquiries" value={kpis.pendingEnquiries} subtitle="Active leads" icon={Users} to="/leads" accent="amber" />
        <KpiCard title="Awaiting Quotes" value={kpis.awaitingQuotes} subtitle="Open proposals" icon={Receipt} to="/sales/quotations" accent="aubergine" />
        <KpiCard title="Active Orders" value={kpis.confirmedOrders} subtitle="Confirmed" icon={ShoppingCart} to="/sales/orders" accent="olive" />
        <KpiCard title="Kitchen Orders" value={kpis.activeProduction} subtitle="In pipeline" icon={ChefHat} to="/kitchen" accent="orange" />
        <KpiCard title="Low Stock Items" value={kpis.lowStock.length} subtitle={`${kpis.pendingPR} pending PR`} icon={AlertTriangle} to="/inventory/raw-materials" accent="rose" />
      </div>

      {/* Financial KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard title="Invoiced Revenue" value={formatCurrency(kpis.totalInvoiced)} subtitle="Across active invoices" icon={TrendingUp} to="/finance/invoices" accent="aubergine" />
        <KpiCard title="Payments Collected" value={formatCurrency(kpis.totalCollected)} subtitle="Demo receipts logged" icon={CreditCard} to="/finance/payments" accent="olive" />
        <KpiCard title="Outstanding Balance" value={formatCurrency(kpis.outstanding)} subtitle="Customer receivables" icon={Wallet} to="/finance/outstanding" accent="rose" />
        <KpiCard title="Est. Event Contribution" value={formatCurrency(kpis.contribution)} subtitle="Invoiced minus posted expenses" icon={Package} to="/finance/profitability" accent="amber" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Revenue &amp; Posted Expense Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revVsExpData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatCurrency(Number(val))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Revenue" fill="#44243D" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="#C45D28" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Event Type Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={eventCategoryData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {eventCategoryData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Today's Schedule & Kitchen Overview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">Today&apos;s Event Schedule</h2>
            <Link to="/today" className="text-xs font-medium text-[#C45D28] hover:underline">
              View all
            </Link>
          </div>
          {kpis.todaysEvents.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-secondary)]">No events scheduled for today.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left text-[11px] uppercase text-[var(--text-secondary)]">
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">Venue</th>
                    <th className="py-2 pr-3 text-right">Guests</th>
                    <th className="py-2 pr-3">Manager</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {kpis.todaysEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold">{ev.title}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{ev.code} • {ev.customerName}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{ev.venueName}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums font-medium">{formatNumber(ev.confirmedGuests)}</td>
                      <td className="py-2.5 pr-3">{ev.eventManager}</td>
                      <td className="py-2.5"><StatusBadge status={ev.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">Kitchen Production Overview</h2>
            <Link to="/kitchen" className="text-xs font-medium text-[#C45D28] hover:underline">
              Open Kitchen
            </Link>
          </div>
          <div className="space-y-3">
            {kitchenSummary.map((g) => {
              const total = Math.max(1, production.length)
              const pct = Math.round((g.count / total) * 100)
              return (
                <div key={g.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-secondary)]">{g.label}</span>
                    <span className="font-semibold tabular-nums">{g.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                    <div className={`h-full rounded-full ${g.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-[var(--surface-elevated)] p-2.5">
              <p className="text-[var(--text-secondary)]">Available Staff</p>
              <p className="font-bold text-base tabular-nums">{availableStaff} / {staff.length}</p>
            </div>
            <div className="rounded-lg bg-[var(--surface-elevated)] p-2.5">
              <p className="text-[var(--text-secondary)]">Eq. Reservations</p>
              <p className="font-bold text-base tabular-nums">{eqReservations.filter((r) => r.status === 'Reserved').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Sales Pipeline, Low Stock Alerts, Recent Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Sales Pipeline</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="stage" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#657747" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">Ingredient Stock Alerts</h2>
            <Link to="/inventory/raw-materials" className="text-xs font-medium text-[#C45D28] hover:underline">
              Inventory
            </Link>
          </div>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {kpis.lowStock.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-4 text-center">All items above minimum level.</p>
            ) : (
              kpis.lowStock.slice(0, 8).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">Min: {item.minimumStock} {item.baseUnit}</p>
                  </div>
                  <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums shrink-0 ml-2">
                    {Math.max(0, Math.round(item.currentStock - item.reservedStock))} {item.baseUnit}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">Recent Activity</h2>
            <Link to="/admin/activity" className="text-xs font-medium text-[#C45D28] hover:underline">
              History
            </Link>
          </div>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {activities.map((a) => (
              <div key={a.id} className="rounded-lg bg-[var(--surface-elevated)] px-3 py-2 text-xs">
                <p className="font-medium text-[var(--text-primary)]">{a.action} — {a.entityName}</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{a.actor} • {formatDate(a.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
