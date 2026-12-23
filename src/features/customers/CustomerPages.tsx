import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Copy, Plus, UserCheck } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import type { Customer, Enquiry, LeadStatus } from '@/types/domain'
import { formatCurrency, formatDate, formatNumber, newId, todayISO } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function CustomersPage({ corporateOnly = false }: { corporateOnly?: boolean }) {
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? []
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? []
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [form, setForm] = useState({
    name: '',
    type: corporateOnly ? 'Corporate' : 'Family',
    contactPerson: '',
    mobile: '',
    email: '',
    city: 'Gobichettipalayam',
    address: '',
    foodPreference: 'Vegetarian',
    gstin: '',
  })

  const filtered = useMemo(() => {
    return customers.filter(
      (c) => !c.archived && (!corporateOnly || c.type === 'Corporate')
    )
  }, [customers, corporateOnly])

  const openAdd = () => {
    setEditing(null)
    setForm({
      name: '',
      type: corporateOnly ? 'Corporate' : 'Family',
      contactPerson: '',
      mobile: '',
      email: '',
      city: 'Gobichettipalayam',
      address: '',
      foodPreference: 'Vegetarian',
      gstin: '',
    })
    setModalOpen(true)
  }

  const openEdit = (c: Customer) => {
    setEditing(c)
    setForm({
      name: c.name,
      type: c.type,
      contactPerson: c.contactPerson,
      mobile: c.mobile,
      email: c.email,
      city: c.city,
      address: c.address,
      foodPreference: c.foodPreference,
      gstin: c.gstin ?? '',
    })
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.mobile.trim()) {
      toast.error('Customer name and mobile number are required.')
      return
    }
    if (!editing) {
      const dup = customers.find((c) => !c.archived && c.mobile.replace(/\s+/g, '') === form.mobile.replace(/\s+/g, ''))
      if (dup) {
        toast.error(`Duplicate mobile detected for existing customer: ${dup.name}`)
        return
      }
    }
    const now = new Date().toISOString()
    if (editing) {
      await db.customers.update(editing.id, {
        ...form,
        type: form.type as Customer['type'],
        foodPreference: form.foodPreference as Customer['foodPreference'],
        updatedAt: now,
      })
      toast.success('Customer updated')
    } else {
      const code = `CUS-${String(customers.length + 1).padStart(4, '0')}`
      await db.customers.add({
        id: newId(),
        code,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        name: form.name.trim(),
        organizationName: form.type === 'Corporate' ? form.name.trim() : undefined,
        type: form.type as Customer['type'],
        contactPerson: form.contactPerson.trim() || form.name.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        district: form.city.trim(),
        state: 'Tamil Nadu',
        pinCode: '638452',
        gstin: form.gstin.trim() || undefined,
        foodPreference: form.foodPreference as Customer['foodPreference'],
        communicationPreference: 'Phone',
        source: 'Direct Entry',
        assignedExecutive: 'Aravind S',
        status: 'Active',
        branchId: branches[0]?.id ?? '',
      })
      await db.activityLogs.add({
        id: newId(),
        code: `ACT-${Date.now().toString().slice(-5)}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        actor: 'Admin Demo',
        role: 'Super Administrator',
        action: 'CREATED',
        entityType: 'Customer',
        entityName: form.name.trim(),
        details: `Registered new ${form.type} customer ${code}`,
        timestamp: now,
      })
      toast.success(`Customer ${code} created`)
    }
    setModalOpen(false)
  }

  const archiveCustomer = async (c: Customer) => {
    await db.customers.update(c.id, { archived: true, updatedAt: new Date().toISOString() })
    toast.success(`${c.name} moved to Recycle Bin`)
  }

  const statsMap = useMemo(() => {
    const map = new Map<string, { bookings: number; billed: number; outstanding: number }>()
    for (const o of orders) {
      if (o.archived) continue
      const cur = map.get(o.customerId) ?? { bookings: 0, billed: 0, outstanding: 0 }
      cur.bookings += 1
      map.set(o.customerId, cur)
    }
    for (const inv of invoices) {
      if (inv.archived || inv.status === 'Cancelled') continue
      const cur = map.get(inv.customerId) ?? { bookings: 0, billed: 0, outstanding: 0 }
      cur.billed += inv.totalAmount
      cur.outstanding += inv.outstandingBalance
      map.set(inv.customerId, cur)
    }
    return map
  }, [orders, invoices])

  return (
    <div className="space-y-4">
      <PageHeader
        title={corporateOnly ? 'Corporate Clients' : 'All Customers'}
        subtitle={`${filtered.length} active customer records in directory`}
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AA4E1F]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Customer
          </button>
        }
      />

      <DataTable
        data={filtered}
        exportTitle={corporateOnly ? 'Corporate Clients' : 'Customers Directory'}
        exportFilename="customers"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Customer Name', accessor: (r) => r.name },
          { key: 'type', header: 'Type', accessor: (r) => r.type },
          { key: 'mobile', header: 'Mobile', accessor: (r) => r.mobile },
          { key: 'city', header: 'City', accessor: (r) => r.city },
          {
            key: 'bookings',
            header: 'Bookings',
            align: 'right',
            accessor: (r) => statsMap.get(r.id)?.bookings ?? 0,
          },
          {
            key: 'billed',
            header: 'Total Billed',
            align: 'right',
            accessor: (r) => statsMap.get(r.id)?.billed ?? 0,
            render: (r) => formatCurrency(statsMap.get(r.id)?.billed ?? 0),
          },
          {
            key: 'outstanding',
            header: 'Outstanding',
            align: 'right',
            accessor: (r) => statsMap.get(r.id)?.outstanding ?? 0,
            render: (r) => (
              <span className={(statsMap.get(r.id)?.outstanding ?? 0) > 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''}>
                {formatCurrency(statsMap.get(r.id)?.outstanding ?? 0)}
              </span>
            ),
          },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => archiveCustomer(r)}
                  className="rounded border border-rose-200 px-2 py-0.5 text-[11px] text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                >
                  Archive
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Register New Customer'}
        subtitle="Fictional demo data only — saved persistently in IndexedDB"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name / Organization *</label>
              <input className={INPUT_CLS} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Customer Type</label>
              <select className={INPUT_CLS} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Family</option>
                <option>Individual</option>
                <option>Corporate</option>
                <option>Educational Institution</option>
                <option>Hospital</option>
                <option>Industrial Canteen</option>
                <option>Wedding Planner</option>
                <option>Religious Organization</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Contact Person</label>
              <input className={INPUT_CLS} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Mobile *</label>
              <input className={INPUT_CLS} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input type="email" className={INPUT_CLS} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">City</label>
              <input className={INPUT_CLS} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Food Preference</label>
              <select className={INPUT_CLS} value={form.foodPreference} onChange={(e) => setForm({ ...form, foodPreference: e.target.value })}>
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Both</option>
                <option>Jain</option>
                <option>Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">GSTIN (Demo)</label>
              <input className={INPUT_CLS} value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Address</label>
            <input className={INPUT_CLS} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs font-medium">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#AA4E1F]">
              {editing ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const KANBAN_STAGES: LeadStatus[] = [
  'New Enquiry',
  'Contacted',
  'Site Visit Scheduled',
  'Quotation Submitted',
  'Negotiation',
  'Confirmed',
]

export function LeadsPage({ followUpsOnly = false }: { followUpsOnly?: boolean }) {
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? []
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? []
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? []

  const [view, setView] = useState<'list' | 'kanban'>(followUpsOnly ? 'list' : 'kanban')
  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({
    customerName: '',
    mobile: '',
    eventCategory: 'Wedding',
    eventDate: todayISO(),
    venueName: '',
    estimatedGuests: 300,
    estimatedBudget: 120000,
    foodPreference: 'Vegetarian',
  })

  const visible = useMemo(
    () =>
      enquiries.filter(
        (e) =>
          !e.archived &&
          (!followUpsOnly || !['Confirmed', 'Lost'].includes(e.status))
      ),
    [enquiries, followUpsOnly]
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    await db.enquiries.add({
      id: newId(),
      code: `ENQ-${String(enquiries.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      customerName: form.customerName,
      mobile: form.mobile,
      email: '',
      source: 'Phone Enquiry',
      eventCategory: form.eventCategory,
      eventDate: form.eventDate,
      venueName: form.venueName || 'TBD',
      estimatedGuests: Number(form.estimatedGuests),
      mealSessions: ['Lunch'],
      foodPreference: form.foodPreference as Enquiry['foodPreference'],
      estimatedBudget: Number(form.estimatedBudget),
      requiredServices: ['Food Catering'],
      assignedExecutive: 'Aravind S',
      followUpDate: todayISO(),
      status: 'New Enquiry',
      branchId: branches[0]?.id ?? '',
    })
    toast.success('Enquiry created')
    setOpenAdd(false)
  }

  const convertToCustomer = async (enq: Enquiry) => {
    if (enq.customerId) {
      toast.info('Already linked to an existing customer.')
      return
    }
    const existing = customers.find((c) => !c.archived && c.mobile === enq.mobile)
    if (existing) {
      await db.enquiries.update(enq.id, { customerId: existing.id, status: 'Confirmed' })
      toast.success(`Linked to existing customer ${existing.name} (duplicate prevented)`)
      return
    }
    const now = new Date().toISOString()
    const id = newId()
    await db.customers.add({
      id,
      code: `CUS-${String(customers.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      name: enq.customerName,
      type: 'Family',
      contactPerson: enq.customerName,
      mobile: enq.mobile,
      email: enq.email,
      address: '',
      city: 'Gobichettipalayam',
      district: 'Erode',
      state: 'Tamil Nadu',
      pinCode: '638452',
      foodPreference: enq.foodPreference,
      communicationPreference: 'Phone',
      source: enq.source,
      assignedExecutive: enq.assignedExecutive,
      status: 'Active',
      branchId: enq.branchId,
    })
    await db.enquiries.update(enq.id, { customerId: id, status: 'Confirmed' })
    toast.success(`Converted ${enq.customerName} to customer`)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={followUpsOnly ? 'Pending Follow-ups' : 'Leads & Enquiries'}
        subtitle="Enquiry-to-booking pipeline with duplicate customer prevention"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
              <button type="button" onClick={() => setView('kanban')} className={`rounded-md px-2.5 py-1 ${view === 'kanban' ? 'bg-[#44243D] text-white' : ''}`}>Kanban</button>
              <button type="button" onClick={() => setView('list')} className={`rounded-md px-2.5 py-1 ${view === 'list' ? 'bg-[#44243D] text-white' : ''}`}>List</button>
            </div>
            <button type="button" onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> New Enquiry
            </button>
          </div>
        }
      />

      {view === 'kanban' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
          {KANBAN_STAGES.map((stage) => {
            const items = visible.filter((e) => e.status === stage)
            return (
              <div key={stage} className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5 min-h-[260px]">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-secondary)] truncate">{stage}</span>
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold tabular-nums">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((enq) => (
                    <div key={enq.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs shadow-xs">
                      <p className="font-semibold">{enq.customerName}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{enq.eventCategory} • {formatNumber(enq.estimatedGuests)} pax</p>
                      <p className="text-[11px] font-medium text-[#C45D28] mt-1 tabular-nums">{formatCurrency(enq.estimatedBudget)}</p>
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <span className="text-[10px] text-[var(--text-secondary)]">{formatDate(enq.eventDate, 'dd MMM')}</span>
                        <button
                          type="button"
                          onClick={() => convertToCustomer(enq)}
                          className="inline-flex items-center gap-1 rounded bg-[#657747]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#4E5E34] dark:text-[#C8DBA6]"
                          title="Convert to customer"
                        >
                          <UserCheck className="h-3 w-3" /> Convert
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <DataTable
          data={visible}
          exportTitle="Leads & Enquiries"
          exportFilename="enquiries"
          columns={[
            { key: 'code', header: 'ID', accessor: (r) => r.code },
            { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
            { key: 'eventCategory', header: 'Category', accessor: (r) => r.eventCategory },
            { key: 'eventDate', header: 'Event Date', accessor: (r) => formatDate(r.eventDate) },
            { key: 'estimatedGuests', header: 'Guests', align: 'right', accessor: (r) => r.estimatedGuests },
            { key: 'estimatedBudget', header: 'Budget', align: 'right', accessor: (r) => r.estimatedBudget, render: (r) => formatCurrency(r.estimatedBudget) },
            { key: 'followUpDate', header: 'Follow-up', accessor: (r) => formatDate(r.followUpDate) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <button type="button" onClick={() => convertToCustomer(r)} className="rounded bg-[#44243D] px-2 py-1 text-[11px] font-medium text-white">
                  Convert
                </button>
              ),
            },
          ]}
        />
      )}

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Create Catering Enquiry">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1">Customer Name *</label><input className={INPUT_CLS} required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className="block text-xs font-medium mb-1">Mobile *</label><input className={INPUT_CLS} required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
            <div><label className="block text-xs font-medium mb-1">Event Category</label><select className={INPUT_CLS} value={form.eventCategory} onChange={(e) => setForm({ ...form, eventCategory: e.target.value })}><option>Wedding</option><option>Wedding Reception</option><option>Corporate Conference</option><option>Birthday Party</option><option>Engagement</option><option>Housewarming</option></select></div>
            <div><label className="block text-xs font-medium mb-1">Event Date</label><input type="date" className={INPUT_CLS} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
            <div><label className="block text-xs font-medium mb-1">Estimated Guests</label><input type="number" className={INPUT_CLS} value={form.estimatedGuests} onChange={(e) => setForm({ ...form, estimatedGuests: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Estimated Budget (INR)</label><input type="number" className={INPUT_CLS} value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: Number(e.target.value) })} /></div>
          </div>
          <div><label className="block text-xs font-medium mb-1">Venue Name</label><input className={INPUT_CLS} value={form.venueName} onChange={(e) => setForm({ ...form, venueName: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Save Enquiry</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function SiteVisitsPage() {
  const visits = useLiveQuery(() => db.siteVisits.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Site Visits" subtitle="Venue inspection checklists (operational demo records, not official safety certification)" />
      <DataTable
        data={visits.filter((v) => !v.archived)}
        exportTitle="Site Visits"
        exportFilename="site-visits"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'venueName', header: 'Venue', accessor: (r) => r.venueName },
          { key: 'scheduledDate', header: 'Date', accessor: (r) => formatDate(r.scheduledDate) },
          { key: 'coordinator', header: 'Coordinator', accessor: (r) => r.coordinator },
          { key: 'diningCapacity', header: 'Dining Cap.', align: 'right', accessor: (r) => r.diningCapacity },
          { key: 'kitchenAvailable', header: 'Kitchen', accessor: (r) => (r.kitchenAvailable ? 'Yes' : 'No') },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function TastingsPage() {
  const tastings = useLiveQuery(() => db.tastings.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Food Tasting Appointments" subtitle="Schedule menu tastings, assign chefs, and capture customer feedback" />
      <DataTable
        data={tastings.filter((t) => !t.archived)}
        exportTitle="Food Tasting Appointments"
        exportFilename="food-tastings"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'tastingDate', header: 'Date', accessor: (r) => formatDate(r.tastingDate) },
          { key: 'timeSlot', header: 'Time Slot', accessor: (r) => r.timeSlot },
          { key: 'assignedChef', header: 'Chef', accessor: (r) => r.assignedChef },
          { key: 'participants', header: 'Guests', align: 'right', accessor: (r) => r.participants },
          { key: 'estimatedCost', header: 'Est. Cost', align: 'right', accessor: (r) => r.estimatedCost, render: (r) => formatCurrency(r.estimatedCost) },
          { key: 'rating', header: 'Rating', accessor: (r) => (r.rating ? `${r.rating} / 5` : 'Pending') },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function CommunicationsPage() {
  const comms = useLiveQuery(() => db.communications.toArray(), []) ?? []
  const copyMsg = (msg: string) => {
    navigator.clipboard?.writeText(msg)
    toast.success('Draft message copied (no external message was sent)')
  }
  return (
    <div className="space-y-4">
      <PageHeader
        title="Customer Communication"
        subtitle="English & Tamil draft templates — messages are NOT actually sent externally"
      />
      <DataTable
        data={comms.filter((c) => !c.archived)}
        exportTitle="Communication Log"
        exportFilename="communications"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'channel', header: 'Channel', accessor: (r) => r.channel },
          { key: 'language', header: 'Lang', accessor: (r) => (r.language === 'ta' ? 'தமிழ்' : 'English') },
          { key: 'messageBody', header: 'Draft Preview', accessor: (r) => r.messageBody },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Copy',
            render: (r) => (
              <button
                type="button"
                onClick={() => copyMsg(r.messageBody)}
                className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
            ),
          },
        ]}
      />
    </div>
  )
}
