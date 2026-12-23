import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Bell, Calendar, CheckCheck, Download, Trash2 } from 'lucide-react'
import { db } from '@/database/db'
import { exportEventsToIcs } from '@/services/export'
import { formatDate, formatNumber, todayISO } from '@/utils/format'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/common/DataTable'
import { toast } from 'sonner'

export function TodaysOperationsPage() {
  const today = todayISO()
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const production = useLiveQuery(() => db.productionOrders.toArray(), []) ?? []
  const dispatches = useLiveQuery(() => db.dispatches.toArray(), []) ?? []
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? []

  const todayEvents = events.filter((e) => !e.archived && e.startDate === today)
  const todayProd = production.filter((p) => !p.archived && p.productionDate === today)
  const todayDisp = dispatches.filter((d) => !d.archived && d.plannedDispatchTime.startsWith(today))
  const urgentTasks = tasks.filter((t) => !t.archived && t.status !== 'Completed' && t.dueDate <= today)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Today's Operations"
        subtitle={`Live operational board for ${formatDate(today)}`}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Events Today ({todayEvents.length})</h2>
          <div className="space-y-2.5">
            {todayEvents.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No events scheduled today.</p>
            ) : (
              todayEvents.map((ev) => (
                <div key={ev.id} className="rounded-lg border border-[var(--border)] p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{ev.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{ev.venueName} • {formatNumber(ev.confirmedGuests)} guests</p>
                  </div>
                  <StatusBadge status={ev.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Dispatch Queue Today ({todayDisp.length})</h2>
          <div className="space-y-2.5">
            {todayDisp.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No dispatches queued for today.</p>
            ) : (
              todayDisp.map((d) => (
                <div key={d.id} className="rounded-lg border border-[var(--border)] p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{d.eventName}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{d.vehicleReg} • {d.driverName} • {d.totalQuantity} portions</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Production Orders Today ({todayProd.length})</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {todayProd.map((p) => (
              <div key={p.id} className="rounded-lg bg-[var(--surface-elevated)] px-3 py-2 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold">{p.menuItemName} ({p.totalTargetServings} srv)</p>
                  <p className="text-[var(--text-secondary)]">{p.kitchenStation} • {p.assignedChef}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Due / Overdue Tasks ({urgentTasks.length})</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {urgentTasks.map((t) => (
              <div key={t.id} className="rounded-lg bg-[var(--surface-elevated)] px-3 py-2 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-[var(--text-secondary)]">{t.assignedTo} • Due {formatDate(t.dueDate)}</p>
                </div>
                <StatusBadge status={t.priority} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function MyWorkspacePage() {
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? []
  const followUps = useLiveQuery(() => db.enquiries.toArray(), []) ?? []
  const [doneFilter, setDoneFilter] = useState(false)

  const visibleTasks = tasks.filter((t) => !t.archived && (doneFilter || t.status !== 'Completed'))
  const toggleTask = async (id: string, current: string) => {
    await db.tasks.update(id, {
      status: current === 'Completed' ? 'To Do' : 'Completed',
      updatedAt: new Date().toISOString(),
    })
    toast.success('Task status updated')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Workspace"
        subtitle="Personal task queue and upcoming enquiry follow-ups"
        actions={
          <button
            type="button"
            onClick={() => setDoneFilter(!doneFilter)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface-elevated)]"
          >
            {doneFilter ? 'Hide Completed' : 'Show Completed'}
          </button>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable
            data={visibleTasks}
            exportTitle="My Workspace Tasks"
            exportFilename="workspace-tasks"
            columns={[
              { key: 'code', header: 'ID', accessor: (r) => r.code },
              { key: 'title', header: 'Task', accessor: (r) => r.title },
              { key: 'department', header: 'Dept', accessor: (r) => r.department },
              { key: 'dueDate', header: 'Due', accessor: (r) => formatDate(r.dueDate) },
              { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
              { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              {
                key: 'actions',
                header: 'Toggle',
                render: (r) => (
                  <button
                    type="button"
                    onClick={() => toggleTask(r.id, r.status)}
                    className="rounded-md bg-[#44243D] px-2 py-1 text-[11px] font-medium text-[#FAF6EE] hover:bg-[#5C3353]"
                  >
                    {r.status === 'Completed' ? 'Reopen' : 'Complete'}
                  </button>
                ),
              },
            ]}
          />
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">Pending Follow-ups</h2>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {followUps
              .filter((e) => !e.archived && !['Confirmed', 'Lost'].includes(e.status))
              .slice(0, 12)
              .map((e) => (
                <Link
                  key={e.id}
                  to="/leads"
                  className="block rounded-lg border border-[var(--border)] p-2.5 hover:bg-[var(--surface-elevated)] text-xs"
                >
                  <p className="font-semibold">{e.customerName}</p>
                  <p className="text-[var(--text-secondary)]">{e.eventCategory} • Follow-up {formatDate(e.followUpDate)}</p>
                  <div className="mt-1"><StatusBadge status={e.status} /></div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function MasterCalendarPage({ title = 'Master Calendar' }: { title?: string }) {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const tastings = useLiveQuery(() => db.tastings.toArray(), []) ?? []
  const visits = useLiveQuery(() => db.siteVisits.toArray(), []) ?? []
  const [catFilter, setCatFilter] = useState('ALL')

  const combined = [
    ...events.filter((e) => !e.archived).map((e) => ({
      id: e.id,
      code: e.code,
      title: e.title,
      date: e.startDate,
      endDate: e.endDate,
      category: 'Catering Event',
      venueName: e.venueName,
      status: e.status,
      detail: `${formatNumber(e.confirmedGuests)} guests`,
    })),
    ...tastings.filter((t) => !t.archived).map((t) => ({
      id: t.id,
      code: t.code,
      title: `Food Tasting — ${t.customerName}`,
      date: t.tastingDate,
      endDate: t.tastingDate,
      category: 'Food Tasting',
      venueName: t.location,
      status: t.status,
      detail: t.timeSlot,
    })),
    ...visits.filter((v) => !v.archived).map((v) => ({
      id: v.id,
      code: v.code,
      title: `Site Visit — ${v.customerName}`,
      date: v.scheduledDate,
      endDate: v.scheduledDate,
      category: 'Site Visit',
      venueName: v.venueName,
      status: v.status,
      detail: v.coordinator,
    })),
  ]
    .filter((i) => catFilter === 'ALL' || i.category === catFilter)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle="Unified schedule of events, food tastings, and site visits with ICS export"
        actions={
          <button
            type="button"
            onClick={() => {
              exportEventsToIcs(
                events.filter((e) => !e.archived).map((e) => ({
                  code: e.code,
                  title: e.title,
                  startDate: e.startDate,
                  endDate: e.endDate,
                  venueName: e.venueName,
                }))
              )
              toast.success('Exported events to ICS calendar file')
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#44243D] px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#5C3353]"
          >
            <Download className="h-3.5 w-3.5" />
            Export ICS
          </button>
        }
      />

      <DataTable
        data={combined}
        exportTitle={title}
        exportFilename="leo-catering-calendar"
        toolbarExtra={
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">All Categories</option>
            <option value="Catering Event">Catering Events</option>
            <option value="Food Tasting">Food Tastings</option>
            <option value="Site Visit">Site Visits</option>
          </select>
        }
        columns={[
          { key: 'date', header: 'Date', render: (r) => <span className="inline-flex items-center gap-1 font-medium"><Calendar className="h-3 w-3 text-[#C45D28]" />{formatDate(r.date)}</span>, accessor: (r) => r.date },
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'title', header: 'Event / Appointment', accessor: (r) => r.title },
          { key: 'venueName', header: 'Location', accessor: (r) => r.venueName },
          { key: 'detail', header: 'Details', accessor: (r) => r.detail },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function NotificationsPage() {
  const notifications = useLiveQuery(() => db.notifications.reverse().toArray(), []) ?? []
  const visible = notifications.filter((n) => !n.dismissed)

  const markAllRead = async () => {
    const unread = visible.filter((n) => !n.read)
    for (const n of unread) {
      await db.notifications.update(n.id, { read: true })
    }
    toast.success('All notifications marked as read')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications Centre"
        subtitle="Frontend automation alerts generated while the application is open"
        actions={
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#44243D] px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#5C3353]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        }
      />

      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
            <Bell className="mx-auto mb-2 h-8 w-8 opacity-40" />
            All caught up — no active notifications.
          </div>
        ) : (
          visible.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read
                  ? 'border-[var(--border)] bg-[var(--surface)]'
                  : 'border-[#C45D28]/40 bg-[var(--surface-elevated)]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <StatusBadge status={n.priority} />
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">{n.category}</span>
                  <span className="text-[11px] text-[var(--text-secondary)]">{formatDate(n.createdAt)}</span>
                </div>
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{n.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={n.targetRoute}
                  onClick={() => db.notifications.update(n.id, { read: true })}
                  className="rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#AA4E1F]"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => db.notifications.update(n.id, { dismissed: true })}
                  className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-secondary)] hover:text-rose-600"
                  aria-label="Dismiss notification"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
