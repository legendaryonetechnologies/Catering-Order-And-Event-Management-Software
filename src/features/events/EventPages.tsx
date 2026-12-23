import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/database/db'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export function EventsPage({ categoryFilter, title = 'All Events' }: { categoryFilter?: string; title?: string }) {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (e.archived) return false
      if (!categoryFilter) return true
      if (categoryFilter === 'Wedding') return e.category.toLowerCase().includes('wedding') || e.category.toLowerCase().includes('reception')
      if (categoryFilter === 'Corporate') return e.category.toLowerCase().includes('corporate')
      if (categoryFilter === 'Private') return ['Private Party', 'Birthday Party', 'Engagement', 'Religious'].some((c) => e.category.includes(c))
      return true
    })
  }, [events, categoryFilter])

  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle={`${filtered.length} scheduled catering events with progress & financial snapshots`} />
      <DataTable
        data={filtered}
        exportTitle={title}
        exportFilename="events"
        columns={[
          { key: 'code', header: 'Event ID', accessor: (r) => r.code },
          { key: 'title', header: 'Event Title', accessor: (r) => r.title },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'startDate', header: 'Date', accessor: (r) => formatDate(r.startDate) },
          { key: 'venueName', header: 'Venue', accessor: (r) => r.venueName },
          { key: 'confirmedGuests', header: 'Guests', align: 'right', accessor: (r) => r.confirmedGuests, render: (r) => formatNumber(r.confirmedGuests) },
          { key: 'revenue', header: 'Revenue', align: 'right', accessor: (r) => r.revenue, render: (r) => formatCurrency(r.revenue) },
          {
            key: 'progressPercent',
            header: 'Progress',
            render: (r) => (
              <div className="w-20">
                <div className="h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <div className="h-full bg-[#C45D28]" style={{ width: `${r.progressPercent}%` }} />
                </div>
                <span className="text-[10px] text-[var(--text-secondary)] tabular-nums">{r.progressPercent}%</span>
              </div>
            ),
            accessor: (r) => r.progressPercent,
          },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function VenuesPage() {
  const venues = useLiveQuery(() => db.venues.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Venue Management" subtitle="Directory of marriage halls, convention centres, and outdoor venues across Tamil Nadu" />
      <DataTable
        data={venues.filter((v) => !v.archived)}
        exportTitle="Venues Directory"
        exportFilename="venues"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Venue Name', accessor: (r) => r.name },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'city', header: 'City', accessor: (r) => r.city },
          { key: 'guestCapacity', header: 'Guest Cap.', align: 'right', accessor: (r) => r.guestCapacity, render: (r) => formatNumber(r.guestCapacity) },
          { key: 'diningCapacity', header: 'Dining Cap.', align: 'right', accessor: (r) => r.diningCapacity, render: (r) => formatNumber(r.diningCapacity) },
          { key: 'kitchenAvailable', header: 'Kitchen', accessor: (r) => (r.kitchenAvailable ? 'Available' : 'No Kitchen') },
          { key: 'mobile', header: 'Contact', accessor: (r) => r.mobile },
        ]}
      />
    </div>
  )
}
