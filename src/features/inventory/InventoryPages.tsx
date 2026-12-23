import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { validateStockConsumption } from '@/services/domain'
import type { InventoryItem, PurchaseOrder, PurchaseRequest } from '@/types/domain'
import { formatCurrency, formatDate, newId, round2, todayISO } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function RawMaterialsPage({ title = 'Raw Materials Inventory' }: { title?: string }) {
  const items = useLiveQuery(() => db.inventoryItems.toArray(), []) ?? []
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null)
  const [adjustType, setAdjustType] = useState<'Receipt' | 'Consumption'>('Receipt')
  const [adjustQty, setAdjustQty] = useState(10)

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustItem) return
    const qty = Number(adjustQty)
    if (adjustType === 'Consumption') {
      const check = validateStockConsumption(adjustItem.currentStock, qty)
      if (!check.ok) {
        toast.error(check.error)
        return
      }
      await db.inventoryItems.update(adjustItem.id, { currentStock: check.remainingStock, updatedAt: new Date().toISOString() })
    } else {
      await db.inventoryItems.update(adjustItem.id, { currentStock: round2(adjustItem.currentStock + qty), updatedAt: new Date().toISOString() })
    }
    const now = new Date().toISOString()
    await db.stockMovements.add({
      id: newId(),
      code: `SMV-${Date.now().toString().slice(-5)}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      inventoryItemId: adjustItem.id,
      itemName: adjustItem.name,
      warehouseId: adjustItem.warehouseId,
      movementType: adjustType,
      quantity: qty,
      unit: adjustItem.baseUnit,
      unitCost: adjustItem.avgUnitCost,
      movementDate: todayISO(),
      notes: `Manual ${adjustType.toLowerCase()} adjustment`,
    })
    toast.success(`${adjustType} of ${qty} ${adjustItem.baseUnit} recorded for ${adjustItem.name}`)
    setAdjustItem(null)
  }

  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle="Tracks current, reserved, and eligible available stock with negative-stock prevention" />
      <DataTable
        data={items.filter((i) => !i.archived)}
        exportTitle={title}
        exportFilename="inventory-raw-materials"
        columns={[
          { key: 'code', header: 'Code', accessor: (r) => r.code },
          { key: 'name', header: 'Item Name', accessor: (r) => r.name },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'currentStock', header: 'Current', align: 'right', accessor: (r) => r.currentStock, render: (r) => `${r.currentStock} ${r.baseUnit}` },
          { key: 'reservedStock', header: 'Reserved', align: 'right', accessor: (r) => r.reservedStock, render: (r) => `${r.reservedStock} ${r.baseUnit}` },
          {
            key: 'available',
            header: 'Available',
            align: 'right',
            accessor: (r) => round2(Math.max(0, r.currentStock - r.reservedStock)),
            render: (r) => {
              const avail = round2(Math.max(0, r.currentStock - r.reservedStock))
              const low = avail <= r.minimumStock
              return <span className={low ? 'font-bold text-rose-600 dark:text-rose-400' : 'font-medium'}>{avail} {r.baseUnit}</span>
            },
          },
          { key: 'avgUnitCost', header: 'Unit Cost', align: 'right', accessor: (r) => r.avgUnitCost, render: (r) => formatCurrency(r.avgUnitCost) },
          { key: 'expiryDate', header: 'Expiry', accessor: (r) => formatDate(r.expiryDate) },
          {
            key: 'actions',
            header: 'Adjust',
            render: (r) => (
              <button type="button" onClick={() => { setAdjustItem(r); setAdjustQty(10) }} className="rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]">
                Move Stock
              </button>
            ),
          },
        ]}
      />
      <Modal open={Boolean(adjustItem)} onClose={() => setAdjustItem(null)} title={`Stock Movement — ${adjustItem?.name ?? ''}`} size="md">
        <form onSubmit={handleAdjust} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">Movement Type</label>
            <select className={INPUT_CLS} value={adjustType} onChange={(e) => setAdjustType(e.target.value as 'Receipt' | 'Consumption')}>
              <option value="Receipt">Receipt (+ Stock)</option>
              <option value="Consumption">Consumption (− Stock)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Quantity ({adjustItem?.baseUnit})</label>
            <input type="number" min={0.1} step={0.1} className={INPUT_CLS} value={adjustQty} onChange={(e) => setAdjustQty(Number(e.target.value))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAdjustItem(null)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Post Movement</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function WarehousesPage() {
  const warehouses = useLiveQuery(() => db.warehouses.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Warehouses & Storage Locations" subtitle="Multi-store inventory register across branches" />
      <DataTable
        data={warehouses.filter((w) => !w.archived)}
        exportTitle="Warehouses"
        exportFilename="warehouses"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Store Name', accessor: (r) => r.name },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'locationDescription', header: 'Location', accessor: (r) => r.locationDescription },
          { key: 'managerName', header: 'Manager', accessor: (r) => r.managerName },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function StockMovementsPage() {
  const moves = useLiveQuery(() => db.stockMovements.reverse().toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Stock Movements Ledger" subtitle="Immutable trail of receipts, reservations, issues, and consumptions" />
      <DataTable
        data={moves.filter((m) => !m.archived)}
        exportTitle="Stock Movements"
        exportFilename="stock-movements"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'movementDate', header: 'Date', accessor: (r) => formatDate(r.movementDate) },
          { key: 'itemName', header: 'Item', accessor: (r) => r.itemName },
          { key: 'movementType', header: 'Type', render: (r) => <StatusBadge status={r.movementType} /> },
          { key: 'quantity', header: 'Qty', align: 'right', accessor: (r) => `${r.quantity} ${r.unit}` },
          { key: 'unitCost', header: 'Unit Cost', align: 'right', accessor: (r) => r.unitCost, render: (r) => formatCurrency(r.unitCost) },
          { key: 'notes', header: 'Notes', accessor: (r) => r.notes },
        ]}
      />
    </div>
  )
}

export function PurchaseRequestsPage() {
  const requests = useLiveQuery(() => db.purchaseRequests.toArray(), []) ?? []
  const vendors = useLiveQuery(() => db.vendors.toArray(), []) ?? []
  const pos = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? []

  const convertToPo = async (pr: PurchaseRequest) => {
    if (pr.status === 'Converted to PO') return
    const vendor = vendors[0]
    if (!vendor) return
    const now = new Date().toISOString()
    const unitPrice = pr.shortageQty > 0 ? round2(pr.estimatedCost / pr.shortageQty) : 50
    const subtotal = round2(pr.shortageQty * unitPrice)
    const tax = round2(subtotal * 0.05)
    await db.transaction('rw', [db.purchaseRequests, db.purchaseOrders], async () => {
      await db.purchaseOrders.add({
        id: newId(),
        code: `PO-${String(pos.length + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        vendorId: vendor.id,
        vendorName: vendor.name,
        orderDate: todayISO(),
        expectedDeliveryDate: pr.requiredDate,
        lines: [{ id: newId(), inventoryItemId: pr.inventoryItemId, itemName: pr.itemName, quantity: pr.shortageQty, receivedQty: 0, unit: pr.unit, unitPrice, discount: 0, taxRate: 5, total: round2(subtotal + tax) }],
        subtotal,
        discount: 0,
        taxAmount: tax,
        totalAmount: round2(subtotal + tax),
        paymentTerms: vendor.paymentTerms,
        status: 'Issued',
      })
      await db.purchaseRequests.update(pr.id, { status: 'Converted to PO', updatedAt: now })
    })
    toast.success(`Converted ${pr.code} to Purchase Order`)
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase Requests" subtitle="Generated from ingredient shortages — approve & convert directly to Purchase Orders" />
      <DataTable
        data={requests.filter((r) => !r.archived)}
        exportTitle="Purchase Requests"
        exportFilename="purchase-requests"
        columns={[
          { key: 'code', header: 'PR #', accessor: (r) => r.code },
          { key: 'itemName', header: 'Ingredient', accessor: (r) => r.itemName },
          { key: 'shortageQty', header: 'Shortage', align: 'right', accessor: (r) => `${r.shortageQty} ${r.unit}` },
          { key: 'requiredDate', header: 'Req. Date', accessor: (r) => formatDate(r.requiredDate) },
          { key: 'estimatedCost', header: 'Est. Cost', align: 'right', accessor: (r) => r.estimatedCost, render: (r) => formatCurrency(r.estimatedCost) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Action',
            render: (r) =>
              r.status !== 'Converted to PO' ? (
                <button type="button" onClick={() => convertToPo(r)} className="inline-flex items-center gap-1 rounded bg-[#44243D] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#5C3353]">
                  <Plus className="h-3 w-3" /> Create PO
                </button>
              ) : (
                <span className="text-[11px] text-emerald-600">Ordered</span>
              ),
          },
        ]}
      />
    </div>
  )
}

export function PurchaseOrdersPage() {
  const orders = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? []
  const grns = useLiveQuery(() => db.goodsReceipts.toArray(), []) ?? []
  const warehouses = useLiveQuery(() => db.warehouses.toArray(), []) ?? []

  const receiveGoods = async (po: PurchaseOrder) => {
    if (po.status === 'Received') return
    const now = new Date().toISOString()
    await db.transaction('rw', [db.purchaseOrders, db.goodsReceipts, db.inventoryItems, db.stockMovements], async () => {
      for (const line of po.lines) {
        const inv = await db.inventoryItems.get(line.inventoryItemId)
        if (inv) {
          await db.inventoryItems.update(inv.id, { currentStock: round2(inv.currentStock + line.quantity), updatedAt: now })
          await db.stockMovements.add({
            id: newId(),
            code: `SMV-${Date.now().toString().slice(-5)}`,
            createdAt: now,
            updatedAt: now,
            createdBy: 'Admin Demo',
            updatedBy: 'Admin Demo',
            archived: false,
            inventoryItemId: inv.id,
            itemName: inv.name,
            warehouseId: inv.warehouseId,
            movementType: 'Receipt',
            quantity: line.quantity,
            unit: line.unit,
            unitCost: line.unitPrice,
            referenceType: 'PO',
            referenceId: po.code,
            movementDate: todayISO(),
            notes: `Goods received against ${po.code}`,
          })
        }
      }
      await db.goodsReceipts.add({
        id: newId(),
        code: `GRN-${String(grns.length + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        purchaseOrderId: po.id,
        purchaseOrderCode: po.code,
        vendorId: po.vendorId,
        vendorName: po.vendorName,
        receivedDate: todayISO(),
        warehouseId: warehouses[0]?.id ?? '',
        itemsSummary: po.lines.map((l) => `${l.itemName} (${l.quantity} ${l.unit})`).join(', '),
        acceptedQty: po.lines.reduce((s, l) => s + l.quantity, 0),
        rejectedQty: 0,
        qualityStatus: 'Accepted Internally',
        receivedBy: 'Storekeeper',
      })
      await db.purchaseOrders.update(po.id, { status: 'Received', updatedAt: now })
    })
    toast.success(`Goods received for ${po.code} — inventory stock updated!`)
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase Orders" subtitle="Stock increases only upon confirmed Goods Receipt" />
      <DataTable
        data={orders.filter((o) => !o.archived)}
        exportTitle="Purchase Orders"
        exportFilename="purchase-orders"
        columns={[
          { key: 'code', header: 'PO #', accessor: (r) => r.code },
          { key: 'vendorName', header: 'Vendor', accessor: (r) => r.vendorName },
          { key: 'orderDate', header: 'Order Date', accessor: (r) => formatDate(r.orderDate) },
          { key: 'expectedDeliveryDate', header: 'Expected', accessor: (r) => formatDate(r.expectedDeliveryDate) },
          { key: 'totalAmount', header: 'Total', align: 'right', accessor: (r) => r.totalAmount, render: (r) => formatCurrency(r.totalAmount) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Receipt',
            render: (r) =>
              r.status !== 'Received' ? (
                <button type="button" onClick={() => receiveGoods(r)} className="inline-flex items-center gap-1 rounded bg-[#657747] px-2 py-0.5 text-[11px] font-medium text-white">
                  <CheckCircle2 className="h-3 w-3" /> Receive GRN
                </button>
              ) : (
                <span className="text-[11px] text-emerald-600">Received</span>
              ),
          },
        ]}
      />
    </div>
  )
}

export function GoodsReceiptsPage() {
  const grns = useLiveQuery(() => db.goodsReceipts.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Goods Receipts (GRN)" subtitle="Confirmed deliveries added to eligible warehouse inventory" />
      <DataTable
        data={grns.filter((g) => !g.archived)}
        exportTitle="Goods Receipts"
        exportFilename="goods-receipts"
        columns={[
          { key: 'code', header: 'GRN #', accessor: (r) => r.code },
          { key: 'purchaseOrderCode', header: 'PO Ref', accessor: (r) => r.purchaseOrderCode },
          { key: 'vendorName', header: 'Vendor', accessor: (r) => r.vendorName },
          { key: 'receivedDate', header: 'Received', accessor: (r) => formatDate(r.receivedDate) },
          { key: 'itemsSummary', header: 'Items', accessor: (r) => r.itemsSummary },
          { key: 'acceptedQty', header: 'Accepted', align: 'right', accessor: (r) => r.acceptedQty },
          { key: 'qualityStatus', header: 'Review', render: (r) => <StatusBadge status={r.qualityStatus} /> },
        ]}
      />
    </div>
  )
}

export function VendorsPage() {
  const vendors = useLiveQuery(() => db.vendors.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Vendors Directory" subtitle="Suppliers, payment terms, credit limits, and outstanding balances" />
      <DataTable
        data={vendors.filter((v) => !v.archived)}
        exportTitle="Vendors"
        exportFilename="vendors"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Vendor Name', accessor: (r) => r.name },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'city', header: 'City', accessor: (r) => r.city },
          { key: 'paymentTerms', header: 'Terms', accessor: (r) => r.paymentTerms },
          { key: 'outstandingBalance', header: 'Outstanding', align: 'right', accessor: (r) => r.outstandingBalance, render: (r) => formatCurrency(r.outstandingBalance) },
          { key: 'ratingScore', header: 'Rating', align: 'right', accessor: (r) => r.ratingScore },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}
