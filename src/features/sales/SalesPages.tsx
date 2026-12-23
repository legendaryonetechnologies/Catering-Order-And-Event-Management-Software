import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowRightCircle, FileDown, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { calculateQuotationTotals, validateRefundLimit } from '@/services/domain'
import { exportDocumentPdf } from '@/services/export'
import type { Quotation } from '@/types/domain'
import { formatCurrency, formatDate, formatNumber, newId, todayISO } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function QuotationsPage() {
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? []
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? []
  const packages = useLiveQuery(() => db.packages.toArray(), []) ?? []
  const kitchens = useLiveQuery(() => db.kitchens.toArray(), []) ?? []
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? []

  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({
    customerId: '',
    packageId: '',
    eventName: '',
    eventDate: todayISO(),
    venueName: 'Sri Lakshmi Thirumana Mandapam',
    guestCount: 300,
    discount: 0,
    taxRate: 5,
  })

  const selectedPkg = packages.find((p) => p.id === form.packageId) ?? packages[0]
  const lineAmount = (selectedPkg?.standardPrice ?? 300) * Number(form.guestCount || 0)
  const preview = calculateQuotationTotals([lineAmount], Number(form.discount || 0), Number(form.taxRate || 0), 30)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const cust = customers.find((c) => c.id === form.customerId) ?? customers[0]
    if (!cust || !selectedPkg) {
      toast.error('Please select a customer and package.')
      return
    }
    const now = new Date().toISOString()
    const code = `QTN-${String(quotations.length + 1).padStart(4, '0')}`
    await db.quotations.add({
      id: newId(),
      code,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      customerId: cust.id,
      customerName: cust.name,
      eventName: form.eventName || `${cust.name.split(' ')[0]} ${selectedPkg.category}`,
      eventCategory: selectedPkg.category,
      eventDate: form.eventDate,
      venueName: form.venueName,
      guestCount: Number(form.guestCount),
      sessions: [{ id: newId(), name: 'Main Session', guestCount: Number(form.guestCount), startTime: '12:00', menuItemIds: selectedPkg.menuItemIds }],
      packageId: selectedPkg.id,
      packageName: selectedPkg.name,
      lines: [
        {
          id: newId(),
          description: `${selectedPkg.name} (${form.guestCount} guests)`,
          quantity: Number(form.guestCount),
          unit: 'Plate',
          unitPrice: selectedPkg.standardPrice,
          unitCost: selectedPkg.estimatedCost,
          amount: lineAmount,
        },
      ],
      subtotal: preview.subtotal,
      discount: preview.discount,
      taxRate: Number(form.taxRate),
      taxAmount: preview.taxAmount,
      grandTotal: preview.grandTotal,
      estimatedCost: selectedPkg.estimatedCost * Number(form.guestCount),
      advanceRequired: preview.advanceRequired,
      validUntil: todayISO(),
      salesExecutive: 'Aravind S',
      terms: '30% advance required upon confirmation. Demonstration quotation only.',
      status: 'Submitted Record',
      branchId: branches[0]?.id ?? '',
    })
    toast.success(`Quotation ${code} created`)
    setOpenAdd(false)
  }

  const convertToBooking = async (q: Quotation) => {
    if (q.status === 'Converted' || q.convertedOrderId) {
      toast.info(`Quotation ${q.code} is already converted to an order.`)
      return
    }
    const now = new Date().toISOString()
    const orderId = newId()
    const eventId = newId()
    const orderCount = await db.orders.count()
    const eventCount = await db.events.count()

    await db.transaction('rw', [db.quotations, db.orders, db.events, db.activityLogs], async () => {
      await db.orders.add({
        id: orderId,
        code: `ORD-${String(orderCount + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        customerId: q.customerId,
        customerName: q.customerName,
        quotationId: q.id,
        eventId,
        eventName: q.eventName,
        venueName: q.venueName,
        eventDate: q.eventDate,
        sessions: q.sessions,
        plannedGuests: q.guestCount,
        confirmedGuests: q.guestCount,
        serviceType: 'Buffet',
        orderValue: q.grandTotal,
        advanceReceived: 0,
        outstandingAmount: q.grandTotal,
        kitchenId: kitchens[0]?.id ?? '',
        assignedChef: 'Chef Palanisamy',
        eventManager: 'Aravind S',
        status: 'Confirmed',
        branchId: q.branchId,
      })

      await db.events.add({
        id: eventId,
        code: `EVN-${String(eventCount + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        title: q.eventName,
        customerId: q.customerId,
        customerName: q.customerName,
        orderId,
        category: q.eventCategory,
        startDate: q.eventDate,
        endDate: q.eventDate,
        venueName: q.venueName,
        expectedGuests: q.guestCount,
        confirmedGuests: q.guestCount,
        sessions: q.sessions,
        eventManager: 'Aravind S',
        budget: q.estimatedCost,
        actualCost: 0,
        revenue: q.grandTotal,
        progressPercent: 25,
        status: 'Confirmed',
        branchId: q.branchId,
      })

      await db.quotations.update(q.id, {
        status: 'Converted',
        convertedOrderId: orderId,
        convertedEventId: eventId,
        updatedAt: now,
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
        action: 'CONVERTED',
        entityType: 'Quotation',
        entityName: q.code,
        details: `Converted ${q.code} into Catering Order & Event Booking`,
        timestamp: now,
      })
    })
    toast.success(`Converted ${q.code} into confirmed Event Booking & Order!`)
  }

  const downloadPdf = (q: Quotation) => {
    exportDocumentPdf({
      filename: `${q.code}-quotation.pdf`,
      docTitle: 'CATERING QUOTATION',
      docCode: q.code,
      companyName: 'Annapoorna Heritage Caterers',
      customerName: q.customerName,
      metaPairs: [
        ['Event', q.eventName],
        ['Event Date', formatDate(q.eventDate)],
        ['Venue', q.venueName],
        ['Guest Count', String(q.guestCount)],
        ['Valid Until', formatDate(q.validUntil)],
        ['Status', q.status],
      ],
      lineHeaders: ['Description', 'Qty', 'Unit', 'Rate', 'Amount'],
      lineRows: q.lines.map((l) => [l.description, l.quantity, l.unit, l.unitPrice, l.amount]),
      totals: [
        ['Subtotal', formatCurrency(q.subtotal)],
        ['Discount', formatCurrency(q.discount)],
        [`Tax (${q.taxRate}%)`, formatCurrency(q.taxAmount)],
        ['Grand Total', formatCurrency(q.grandTotal)],
      ],
      footerNote: q.terms,
    })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Quotations"
        subtitle="Create catering quotations, export PDFs, and convert accepted quotes to bookings"
        actions={
          <button type="button" onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Create Quotation
          </button>
        }
      />

      <DataTable
        data={quotations.filter((q) => !q.archived)}
        exportTitle="Catering Quotations"
        exportFilename="quotations"
        columns={[
          { key: 'code', header: 'Quote #', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'eventDate', header: 'Event Date', accessor: (r) => formatDate(r.eventDate) },
          { key: 'guestCount', header: 'Guests', align: 'right', accessor: (r) => r.guestCount },
          { key: 'grandTotal', header: 'Total', align: 'right', accessor: (r) => r.grandTotal, render: (r) => formatCurrency(r.grandTotal) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => downloadPdf(r)} className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]">
                  <FileDown className="h-3 w-3" /> PDF
                </button>
                {r.status !== 'Converted' && (
                  <button type="button" onClick={() => convertToBooking(r)} className="inline-flex items-center gap-1 rounded bg-[#44243D] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#5C3353]">
                    <ArrowRightCircle className="h-3 w-3" /> Book
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Create Catering Quotation">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Customer</label>
              <select className={INPUT_CLS} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                <option value="">Select customer...</option>
                {customers.filter((c) => !c.archived).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Package</label>
              <select className={INPUT_CLS} value={form.packageId} onChange={(e) => setForm({ ...form, packageId: e.target.value })}>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (₹{p.standardPrice}/pax)</option>
                ))}
              </select>
            </div>
            <div><label className="block text-xs font-medium mb-1">Event Name</label><input className={INPUT_CLS} value={form.eventName} onChange={(e) => setForm({ ...form, eventName: e.target.value })} placeholder="e.g., Subramanian Wedding" /></div>
            <div><label className="block text-xs font-medium mb-1">Event Date</label><input type="date" className={INPUT_CLS} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
            <div><label className="block text-xs font-medium mb-1">Guest Count</label><input type="number" min={1} className={INPUT_CLS} value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Discount (INR)</label><input type="number" min={0} className={INPUT_CLS} value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Tax Rate (%)</label><input type="number" min={0} max={28} className={INPUT_CLS} value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Venue</label><input className={INPUT_CLS} value={form.venueName} onChange={(e) => setForm({ ...form, venueName: e.target.value })} /></div>
          </div>
          <div className="rounded-lg bg-[var(--surface-elevated)] p-3 text-xs grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><p className="text-[var(--text-secondary)]">Subtotal</p><p className="font-bold tabular-nums">{formatCurrency(preview.subtotal)}</p></div>
            <div><p className="text-[var(--text-secondary)]">Tax</p><p className="font-bold tabular-nums">{formatCurrency(preview.taxAmount)}</p></div>
            <div><p className="text-[var(--text-secondary)]">Grand Total</p><p className="font-bold text-[#C45D28] tabular-nums">{formatCurrency(preview.grandTotal)}</p></div>
            <div><p className="text-[var(--text-secondary)]">30% Advance</p><p className="font-bold tabular-nums">{formatCurrency(preview.advanceRequired)}</p></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Save Quotation</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function OrdersPage({ title = 'Catering Orders' }: { title?: string }) {
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle="Confirmed catering orders linked to events, kitchens, and billing" />
      <DataTable
        data={orders.filter((o) => !o.archived)}
        exportTitle={title}
        exportFilename="catering-orders"
        columns={[
          { key: 'code', header: 'Order ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'eventDate', header: 'Date', accessor: (r) => formatDate(r.eventDate) },
          { key: 'confirmedGuests', header: 'Guests', align: 'right', accessor: (r) => r.confirmedGuests, render: (r) => formatNumber(r.confirmedGuests) },
          { key: 'orderValue', header: 'Value', align: 'right', accessor: (r) => r.orderValue, render: (r) => formatCurrency(r.orderValue) },
          { key: 'outstandingAmount', header: 'Balance', align: 'right', accessor: (r) => r.outstandingAmount, render: (r) => formatCurrency(r.outstandingAmount) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function ContractsPage() {
  const contracts = useLiveQuery(() => db.contracts.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Catering Contracts" subtitle="Demonstration service agreements — not legally binding digital signatures" />
      <DataTable
        data={contracts.filter((c) => !c.archived)}
        exportTitle="Catering Contracts"
        exportFilename="contracts"
        columns={[
          { key: 'code', header: 'Contract #', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'title', header: 'Agreement Title', accessor: (r) => r.title },
          { key: 'guestCount', header: 'Guests', align: 'right', accessor: (r) => r.guestCount },
          { key: 'agreedAmount', header: 'Agreed Amount', align: 'right', accessor: (r) => r.agreedAmount, render: (r) => formatCurrency(r.agreedAmount) },
          { key: 'internalApproval', header: 'Approval', render: (r) => <StatusBadge status={r.internalApproval} /> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function RefundsPage() {
  const refunds = useLiveQuery(() => db.refunds.toArray(), []) ?? []
  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({ customerName: '', amountReceived: 50000, cancellationCharge: 5000, refundAmount: 45000, reason: '' })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const check = validateRefundLimit(Number(form.amountReceived), Number(form.cancellationCharge), Number(form.refundAmount))
    if (!check.ok) {
      toast.error(check.error)
      return
    }
    const now = new Date().toISOString()
    await db.refunds.add({
      id: newId(),
      code: `REF-${String(refunds.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      customerId: '',
      customerName: form.customerName || 'Demo Customer',
      cancellationDate: todayISO(),
      reason: form.reason || 'Customer cancellation request',
      originalAmount: Number(form.amountReceived) * 3,
      amountReceived: Number(form.amountReceived),
      cancellationCharge: Number(form.cancellationCharge),
      refundAmount: Number(form.refundAmount),
      approver: 'Business Owner',
      type: 'Refund',
      status: 'Approved',
    })
    toast.success('Refund record saved')
    setOpenAdd(false)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Cancellations & Refunds"
        subtitle="Controlled cancellation register enforcing eligible refund limits"
        actions={
          <button type="button" onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Record Refund
          </button>
        }
      />
      <DataTable
        data={refunds.filter((r) => !r.archived)}
        exportTitle="Cancellations & Refunds"
        exportFilename="refunds"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'type', header: 'Type', accessor: (r) => r.type },
          { key: 'cancellationDate', header: 'Date', accessor: (r) => formatDate(r.cancellationDate) },
          { key: 'amountReceived', header: 'Received', align: 'right', accessor: (r) => r.amountReceived, render: (r) => formatCurrency(r.amountReceived) },
          { key: 'cancellationCharge', header: 'Charge', align: 'right', accessor: (r) => r.cancellationCharge, render: (r) => formatCurrency(r.cancellationCharge) },
          { key: 'refundAmount', header: 'Refund', align: 'right', accessor: (r) => r.refundAmount, render: (r) => formatCurrency(r.refundAmount) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Record Cancellation / Refund">
        <form onSubmit={handleSave} className="space-y-3">
          <div><label className="block text-xs font-medium mb-1">Customer Name</label><input className={INPUT_CLS} required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="block text-xs font-medium mb-1">Amount Received</label><input type="number" className={INPUT_CLS} value={form.amountReceived} onChange={(e) => setForm({ ...form, amountReceived: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Cancel Charge</label><input type="number" className={INPUT_CLS} value={form.cancellationCharge} onChange={(e) => setForm({ ...form, cancellationCharge: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Refund Amount</label><input type="number" className={INPUT_CLS} value={form.refundAmount} onChange={(e) => setForm({ ...form, refundAmount: Number(e.target.value) })} /></div>
          </div>
          <div><label className="block text-xs font-medium mb-1">Reason</label><input className={INPUT_CLS} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
