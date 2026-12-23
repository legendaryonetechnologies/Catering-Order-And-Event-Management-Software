import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChefHat, Scale, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { calculateRecipeRequirements } from '@/services/domain'
import { formatCurrency, formatDate, formatNumber, newId, todayISO } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { KpiCard } from '@/components/common/KpiCard'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function KitchenDashboardPage() {
  const production = useLiveQuery(() => db.productionOrders.toArray(), []) ?? []
  const batches = useLiveQuery(() => db.productionBatches.toArray(), []) ?? []
  const waste = useLiveQuery(() => db.wasteRecords.toArray(), []) ?? []

  const totalPortions = production.reduce((s, p) => s + p.totalTargetServings, 0)
  const completedOrders = production.filter((p) => p.status === 'Completed').length
  const totalWasteCost = waste.reduce((s, w) => s + w.estimatedCost, 0)

  const stations = useMemo(() => {
    const map = new Map<string, { total: number; active: number; portions: number }>()
    for (const p of production) {
      if (p.archived) continue
      const cur = map.get(p.kitchenStation) ?? { total: 0, active: 0, portions: 0 }
      cur.total += 1
      if (!['Completed', 'Cancelled'].includes(p.status)) cur.active += 1
      cur.portions += p.totalTargetServings
      map.set(p.kitchenStation, cur)
    }
    return Array.from(map.entries())
  }, [production])

  return (
    <div className="space-y-5">
      <PageHeader title="Kitchen Operations Command Centre" subtitle="Station-wise production queue, batches, and readiness" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard title="Total Production Orders" value={production.length} icon={ChefHat} accent="aubergine" to="/kitchen/production" />
        <KpiCard title="Total Planned Portions" value={formatNumber(totalPortions)} icon={Scale} accent="orange" to="/kitchen/ingredients" />
        <KpiCard title="Active Batches" value={batches.filter((b) => b.dispatchStatus !== 'Dispatched').length} icon={ChefHat} accent="olive" to="/kitchen/batches" />
        <KpiCard title="Recorded Waste Cost" value={formatCurrency(totalWasteCost)} icon={ShoppingCart} accent="rose" to="/kitchen/waste" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stations.map(([station, info]) => (
          <div key={station} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#C45D28] truncate">{station}</p>
            <p className="mt-1.5 text-2xl font-bold font-display tabular-nums">{info.active} <span className="text-xs font-normal text-[var(--text-secondary)]">active</span></p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{info.total} total • {formatNumber(info.portions)} portions</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs text-[var(--text-secondary)]">
        Completed production orders: <strong className="text-[var(--text-primary)]">{completedOrders}</strong> / {production.length}
      </div>
    </div>
  )
}

export function ProductionPlanningPage({ title = 'Production Planning' }: { title?: string }) {
  const production = useLiveQuery(() => db.productionOrders.toArray(), []) ?? []

  const advanceStatus = async (id: string, current: string) => {
    const flow = ['Planned', 'Ingredients Reserved', 'In Preparation', 'Cooking', 'Quality Review', 'Ready', 'Dispatched', 'Completed']
    const idx = flow.indexOf(current)
    if (idx < 0 || idx >= flow.length - 1) return
    await db.productionOrders.update(id, { status: flow[idx + 1] as typeof production[number]['status'], updatedAt: new Date().toISOString() })
    toast.success(`Moved production order to ${flow[idx + 1]}`)
  }

  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle="Kitchen production orders linked to events, stations, and chefs" />
      <DataTable
        data={production.filter((p) => !p.archived)}
        exportTitle={title}
        exportFilename="production-orders"
        columns={[
          { key: 'code', header: 'Prod ID', accessor: (r) => r.code },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'menuItemName', header: 'Dish', accessor: (r) => r.menuItemName },
          { key: 'kitchenStation', header: 'Station', accessor: (r) => r.kitchenStation },
          { key: 'totalTargetServings', header: 'Target Srv', align: 'right', accessor: (r) => r.totalTargetServings },
          { key: 'productionDate', header: 'Date', accessor: (r) => formatDate(r.productionDate) },
          { key: 'assignedChef', header: 'Chef', accessor: (r) => r.assignedChef },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Workflow',
            render: (r) =>
              r.status !== 'Completed' ? (
                <button type="button" onClick={() => advanceStatus(r.id, r.status)} className="rounded bg-[#44243D] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#5C3353]">
                  Advance
                </button>
              ) : (
                <span className="text-[11px] text-emerald-600 font-medium">Done</span>
              ),
          },
        ]}
      />
    </div>
  )
}

export function IngredientCalculatorPage() {
  const recipes = useLiveQuery(() => db.recipes.toArray(), []) ?? []
  const inventory = useLiveQuery(() => db.inventoryItems.toArray(), []) ?? []
  const prList = useLiveQuery(() => db.purchaseRequests.toArray(), []) ?? []

  const [recipeId, setRecipeId] = useState('')
  const [targetServings, setTargetServings] = useState(500)
  const [bufferPercent, setBufferPercent] = useState(5)

  const selectedRecipe = recipes.find((r) => r.id === recipeId) ?? recipes[0]
  const invMap = useMemo(() => new Map(inventory.map((i) => [i.id, i])), [inventory])

  const requirements = useMemo(() => {
    if (!selectedRecipe) return []
    return calculateRecipeRequirements(selectedRecipe, targetServings, invMap, bufferPercent)
  }, [selectedRecipe, targetServings, invMap, bufferPercent])

  const totalEstCost = requirements.reduce((s, r) => s + r.estimatedTotalCost, 0)
  const shortages = requirements.filter((r) => r.shortageQty > 0)

  const generateShortagePRs = async () => {
    if (shortages.length === 0) {
      toast.info('No shortages detected — stock covers this production run.')
      return
    }
    const now = new Date().toISOString()
    for (let i = 0; i < shortages.length; i++) {
      const sh = shortages[i]
      await db.purchaseRequests.add({
        id: newId(),
        code: `PRQ-${String(prList.length + i + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Ingredient Calculator',
        updatedBy: 'Ingredient Calculator',
        archived: false,
        inventoryItemId: sh.inventoryItemId,
        itemName: sh.itemName,
        requiredQty: sh.adjustedRequiredQty,
        availableQty: sh.availableQty,
        shortageQty: sh.shortageQty,
        unit: sh.unit,
        requiredDate: todayISO(),
        estimatedCost: Math.round(sh.shortageQty * sh.estimatedUnitCost),
        requestedBy: 'Kitchen Planner',
        status: 'Pending',
      })
    }
    toast.success(`Generated ${shortages.length} Purchase Request(s) from detected shortages!`)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Ingredient Requirement Calculator"
        subtitle="Formula: (Base Qty × Target Servings ÷ Base Servings) × (1 + Buffer) × (1 + Prep Loss) ÷ Yield"
        actions={
          <button
            type="button"
            onClick={generateShortagePRs}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#AA4E1F]"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Generate PR for Shortages ({shortages.length})
          </button>
        }
      />

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium mb-1">Select Recipe</label>
          <select className={INPUT_CLS} value={selectedRecipe?.id ?? ''} onChange={(e) => setRecipeId(e.target.value)}>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>{r.name} (Base: {r.baseServings} srv)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Target Servings</label>
          <input type="number" min={1} className={INPUT_CLS} value={targetServings} onChange={(e) => setTargetServings(Math.max(1, Number(e.target.value)))} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Production Buffer (%)</label>
          <input type="number" min={0} max={50} className={INPUT_CLS} value={bufferPercent} onChange={(e) => setBufferPercent(Math.max(0, Number(e.target.value)))} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard title="Estimated Ingredient Cost" value={formatCurrency(totalEstCost)} subtitle={`For ${formatNumber(targetServings)} servings`} icon={Scale} accent="aubergine" />
        <KpiCard title="Cost Per Serving" value={formatCurrency(targetServings > 0 ? totalEstCost / targetServings : 0)} icon={ChefHat} accent="olive" />
        <KpiCard title="Shortage Items" value={shortages.length} subtitle="Below eligible available stock" icon={ShoppingCart} accent={shortages.length > 0 ? 'rose' : 'olive'} />
      </div>

      <DataTable
        data={requirements.map((r) => ({ ...r, id: r.inventoryItemId }))}
        exportTitle={`Ingredient Requirements (${selectedRecipe?.name ?? ''})`}
        exportFilename="ingredient-requirements"
        columns={[
          { key: 'itemName', header: 'Ingredient', accessor: (r) => r.itemName },
          { key: 'baseRequiredQty', header: 'Base Req.', align: 'right', accessor: (r) => r.baseRequiredQty, render: (r) => `${r.baseRequiredQty} ${r.unit}` },
          { key: 'adjustedRequiredQty', header: 'Adjusted Req.', align: 'right', accessor: (r) => r.adjustedRequiredQty, render: (r) => <strong>{r.adjustedRequiredQty} {r.unit}</strong> },
          { key: 'availableQty', header: 'Eligible Avail.', align: 'right', accessor: (r) => r.availableQty, render: (r) => `${r.availableQty} ${r.unit}` },
          {
            key: 'shortageQty',
            header: 'Shortage',
            align: 'right',
            accessor: (r) => r.shortageQty,
            render: (r) =>
              r.shortageQty > 0 ? (
                <span className="font-bold text-rose-600 dark:text-rose-400">{r.shortageQty} {r.unit}</span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400">OK</span>
              ),
          },
          { key: 'estimatedTotalCost', header: 'Est. Cost', align: 'right', accessor: (r) => r.estimatedTotalCost, render: (r) => formatCurrency(r.estimatedTotalCost) },
          { key: 'suggestedProcurementQty', header: 'Suggest Procure', align: 'right', accessor: (r) => r.suggestedProcurementQty, render: (r) => (r.suggestedProcurementQty > 0 ? `${r.suggestedProcurementQty} ${r.unit}` : '—') },
        ]}
      />
    </div>
  )
}

export function ProductionBatchesPage() {
  const batches = useLiveQuery(() => db.productionBatches.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Production Batches" subtitle="Track batch yield, rejected quantities, internal quality review, and dispatch allocation" />
      <DataTable
        data={batches.filter((b) => !b.archived)}
        exportTitle="Production Batches"
        exportFilename="production-batches"
        columns={[
          { key: 'code', header: 'Batch ID', accessor: (r) => r.code },
          { key: 'dishName', header: 'Dish', accessor: (r) => r.dishName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'plannedQty', header: 'Planned', align: 'right', accessor: (r) => r.plannedQty },
          { key: 'actualQty', header: 'Actual', align: 'right', accessor: (r) => r.actualQty },
          { key: 'rejectedQty', header: 'Rejected', align: 'right', accessor: (r) => r.rejectedQty },
          { key: 'qualityStatus', header: 'Quality Review', render: (r) => <StatusBadge status={r.qualityStatus} /> },
          { key: 'dispatchStatus', header: 'Dispatch', render: (r) => <StatusBadge status={r.dispatchStatus} /> },
        ]}
      />
    </div>
  )
}

export function QualityChecklistsPage() {
  const checklists = useLiveQuery(() => db.qualityChecklists.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Food Quality & Hygiene Checklists" subtitle="Internal operational review templates — does not claim regulatory certification" />
      <DataTable
        data={checklists.filter((q) => !q.archived)}
        exportTitle="Quality Checklists"
        exportFilename="quality-checklists"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'referenceName', header: 'Batch / Reference', accessor: (r) => r.referenceName },
          { key: 'category', header: 'Checklist Category', accessor: (r) => r.category },
          { key: 'reviewDate', header: 'Date', accessor: (r) => formatDate(r.reviewDate) },
          { key: 'reviewer', header: 'Reviewer', accessor: (r) => r.reviewer },
          { key: 'score', header: 'Items Passed', align: 'right', accessor: (r) => `${r.itemsPassed}/${r.itemsTotal}` },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function FoodWastePage() {
  const waste = useLiveQuery(() => db.wasteRecords.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Food Waste & Variance Management" subtitle="Distinguishes unused food from actual recorded waste and calculates cost impact" />
      <DataTable
        data={waste.filter((w) => !w.archived)}
        exportTitle="Food Waste Register"
        exportFilename="food-waste"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'itemName', header: 'Item', accessor: (r) => r.itemName },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'recordedDate', header: 'Date', accessor: (r) => formatDate(r.recordedDate) },
          { key: 'unusedQty', header: 'Unused', align: 'right', accessor: (r) => `${r.unusedQty} ${r.unit}` },
          { key: 'wasteQty', header: 'Waste Qty', align: 'right', accessor: (r) => `${r.wasteQty} ${r.unit}` },
          { key: 'estimatedCost', header: 'Est. Cost', align: 'right', accessor: (r) => r.estimatedCost, render: (r) => formatCurrency(r.estimatedCost) },
          { key: 'reason', header: 'Reason', accessor: (r) => r.reason },
        ]}
      />
    </div>
  )
}
