import { db } from '@/database/db'
import type { AppNotification } from '@/types/domain'
import { newId, todayISO } from '@/utils/format'

/**
 * Generates deduplicated operational notifications from live IndexedDB data.
 * Safe to invoke on startup and after major record changes.
 */
export async function runAutomationChecks(): Promise<number> {
  const existing = await db.notifications.toArray()
  const existingKeys = new Set(existing.map((n) => n.dedupeKey))
  const toAdd: AppNotification[] = []
  const now = new Date().toISOString()
  const today = todayISO()

  const addNotif = (
    dedupeKey: string,
    category: string,
    title: string,
    description: string,
    priority: AppNotification['priority'],
    targetRoute: string
  ) => {
    if (existingKeys.has(dedupeKey)) return
    existingKeys.add(dedupeKey)
    toAdd.push({
      id: newId(),
      code: `NTF-${String(existing.length + toAdd.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Automation Engine',
      updatedBy: 'Automation Engine',
      archived: false,
      category,
      title,
      description,
      priority,
      read: false,
      dismissed: false,
      targetRoute,
      dedupeKey,
    })
  }

  // Low stock alerts
  const items = await db.inventoryItems.toArray()
  const lowStock = items.filter((i) => !i.archived && i.currentStock - i.reservedStock <= i.minimumStock)
  if (lowStock.length > 0) {
    addNotif(
      `low-stock-${today}-${lowStock.length}`,
      'Inventory Alert',
      `${lowStock.length} Low Stock Ingredients`,
      `Ingredients below reorder level include: ${lowStock.slice(0, 3).map((i) => i.name).join(', ')}.`,
      'High',
      '/inventory/raw-materials'
    )
  }

  // Overdue invoices
  const invoices = await db.invoices.toArray()
  const overdue = invoices.filter((inv) => !inv.archived && inv.outstandingBalance > 0 && inv.dueDate < today && inv.status !== 'Cancelled')
  if (overdue.length > 0) {
    addNotif(
      `overdue-inv-${today}-${overdue.length}`,
      'Finance',
      `${overdue.length} Overdue Invoices`,
      `Follow up on pending customer balances totaling overdue accounts.`,
      'High',
      '/finance/outstanding'
    )
  }

  // Pending quotations
  const quotations = await db.quotations.toArray()
  const pendingQ = quotations.filter((q) => !q.archived && (q.status === 'Submitted Record' || q.status === 'Negotiation'))
  if (pendingQ.length > 0) {
    addNotif(
      `pending-quotes-${today}-${pendingQ.length}`,
      'Sales',
      `${pendingQ.length} Quotations Awaiting Approval`,
      `Active quotations require follow-up or conversion to bookings.`,
      'Medium',
      '/sales/quotations'
    )
  }

  // Upcoming events within 3 days
  const events = await db.events.toArray()
  const upcoming = events.filter((e) => {
    if (e.archived || e.status === 'Cancelled' || e.status === 'Completed') return false
    const diffDays = (new Date(e.startDate).getTime() - Date.now()) / 86400000
    return diffDays >= -0.5 && diffDays <= 3
  })
  for (const ev of upcoming.slice(0, 4)) {
    addNotif(
      `upcoming-ev-${ev.id}`,
      'Event Reminder',
      `Upcoming: ${ev.title}`,
      `${ev.confirmedGuests || ev.expectedGuests} guests at ${ev.venueName} on ${ev.startDate}.`,
      'Medium',
      '/events'
    )
  }

  // Compliance renewals
  const comp = await db.compliance.toArray()
  const dueComp = comp.filter((c) => !c.archived && (c.status === 'Expiring Soon' || c.status === 'Renewal Due' || c.status === 'Expired'))
  if (dueComp.length > 0) {
    addNotif(
      `compliance-due-${today}-${dueComp.length}`,
      'Compliance',
      `${dueComp.length} Compliance Records Due`,
      `Review scheduled renewal records in Administration > Compliance.`,
      'Medium',
      '/admin/compliance'
    )
  }

  // Open complaints
  const complaints = await db.complaints.toArray()
  const openComp = complaints.filter((c) => !c.archived && (c.status === 'Open' || c.status === 'Investigating'))
  if (openComp.length > 0) {
    addNotif(
      `complaints-open-${today}-${openComp.length}`,
      'Customer Experience',
      `${openComp.length} Open Customer Complaints`,
      `Review pending resolution actions to maintain service quality.`,
      'High',
      '/experience/complaints'
    )
  }

  if (toAdd.length > 0) {
    await db.notifications.bulkAdd(toAdd)
  }
  return toAdd.length
}
