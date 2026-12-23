import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { AlertTriangle, Calculator, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { calculateCostingSummary } from '@/services/domain'
import type { MealSessionPlan, MenuItem } from '@/types/domain'
import { formatCurrency, formatNumber, newId, round2 } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function FoodCategoriesPage() {
  const categories = useLiveQuery(() => db.foodCategories.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Food Categories" subtitle="Bilingual English & Tamil catering catalogue categories" />
      <DataTable
        data={categories.filter((c) => !c.archived)}
        exportTitle="Food Categories"
        exportFilename="food-categories"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Category (English)', accessor: (r) => r.name },
          { key: 'nameTamil', header: 'Category (Tamil)', accessor: (r) => r.nameTamil },
          { key: 'displayOrder', header: 'Order', align: 'right', accessor: (r) => r.displayOrder },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function MenuItemsPage() {
  const items = useLiveQuery(() => db.menuItems.toArray(), []) ?? []
  const categories = useLiveQuery(() => db.foodCategories.toArray(), []) ?? []
  const [dietFilter, setDietFilter] = useState('ALL')
  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({
    name: '',
    nameTamil: '',
    categoryId: '',
    dietType: 'Vegetarian',
    estimatedCost: 25,
    sellingPrice: 65,
  })

  const filtered = useMemo(
    () => items.filter((i) => !i.archived && (dietFilter === 'ALL' || i.dietType === dietFilter)),
    [items, dietFilter]
  )

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const cat = categories.find((c) => c.id === form.categoryId) ?? categories[0]
    if (!cat) return
    const now = new Date().toISOString()
    await db.menuItems.add({
      id: newId(),
      code: `MNU-${String(items.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      name: form.name,
      nameTamil: form.nameTamil || form.name,
      categoryId: cat.id,
      categoryName: cat.name,
      cuisine: 'South Indian',
      dietType: form.dietType as MenuItem['dietType'],
      description: 'Added to menu catalogue',
      servingSize: 1,
      servingUnit: 'pcs',
      estimatedCost: Number(form.estimatedCost),
      sellingPrice: Number(form.sellingPrice),
      prepMinutes: 30,
      allergens: [],
      available: true,
      status: 'Active',
    })
    toast.success('Menu item added')
    setOpenAdd(false)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Menu Items"
        subtitle={`${filtered.length} bilingual Tamil Nadu & catering dishes`}
        actions={
          <button type="button" onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Add Dish
          </button>
        }
      />
      <DataTable
        data={filtered}
        exportTitle="Menu Items Catalogue"
        exportFilename="menu-items"
        toolbarExtra={
          <select value={dietFilter} onChange={(e) => setDietFilter(e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs">
            <option value="ALL">All Diets</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Non-Vegetarian">Non-Vegetarian</option>
          </select>
        }
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Dish (English)', accessor: (r) => r.name },
          { key: 'nameTamil', header: 'Dish (Tamil)', accessor: (r) => r.nameTamil },
          { key: 'categoryName', header: 'Category', accessor: (r) => r.categoryName },
          { key: 'dietType', header: 'Type', render: (r) => <StatusBadge status={r.dietType} /> },
          { key: 'estimatedCost', header: 'Est. Cost', align: 'right', accessor: (r) => r.estimatedCost, render: (r) => formatCurrency(r.estimatedCost) },
          { key: 'sellingPrice', header: 'Price', align: 'right', accessor: (r) => r.sellingPrice, render: (r) => formatCurrency(r.sellingPrice) },
          {
            key: 'margin',
            header: 'Margin',
            align: 'right',
            accessor: (r) => (r.sellingPrice > 0 ? round2(((r.sellingPrice - r.estimatedCost) / r.sellingPrice) * 100) : 0),
            render: (r) => `${r.sellingPrice > 0 ? round2(((r.sellingPrice - r.estimatedCost) / r.sellingPrice) * 100) : 0}%`,
          },
        ]}
      />

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Add Menu Item">
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1">Dish Name (English) *</label><input className={INPUT_CLS} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="block text-xs font-medium mb-1">Dish Name (Tamil)</label><input className={INPUT_CLS} value={form.nameTamil} onChange={(e) => setForm({ ...form, nameTamil: e.target.value })} /></div>
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select className={INPUT_CLS} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Classification</label>
              <select className={INPUT_CLS} value={form.dietType} onChange={(e) => setForm({ ...form, dietType: e.target.value })}>
                <option>Vegetarian</option><option>Vegan</option><option>Non-Vegetarian</option>
              </select>
            </div>
            <div><label className="block text-xs font-medium mb-1">Est. Ingredient Cost (INR)</label><input type="number" className={INPUT_CLS} value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })} /></div>
            <div><label className="block text-xs font-medium mb-1">Selling Price (INR)</label><input type="number" className={INPUT_CLS} value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Save Dish</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function RecipesPage() {
  const recipes = useLiveQuery(() => db.recipes.toArray(), []) ?? []
  const [selectedId, setSelectedId] = useState<string>('')
  const selected = recipes.find((r) => r.id === selectedId)

  return (
    <div className="space-y-4">
      <PageHeader title="Recipe Management" subtitle="Bill of materials, base servings, yield %, and prep loss configuration" />
      <DataTable
        data={recipes.filter((r) => !r.archived)}
        exportTitle="Recipes"
        exportFilename="recipes"
        onRowClick={(r) => setSelectedId(r.id)}
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Recipe Name', accessor: (r) => r.name },
          { key: 'cuisine', header: 'Cuisine', accessor: (r) => r.cuisine },
          { key: 'baseServings', header: 'Base Srv', align: 'right', accessor: (r) => r.baseServings },
          { key: 'ingredients', header: 'Ingredients', align: 'right', accessor: (r) => r.ingredients.length },
          { key: 'estimatedCost', header: 'Batch Cost', align: 'right', accessor: (r) => r.estimatedCost, render: (r) => formatCurrency(r.estimatedCost) },
          { key: 'costPerServing', header: 'Cost/Srv', align: 'right', accessor: (r) => r.costPerServing, render: (r) => formatCurrency(r.costPerServing) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
      <Modal open={Boolean(selected)} onClose={() => setSelectedId('')} title={selected?.name ?? 'Recipe Details'} subtitle={`Base servings: ${selected?.baseServings ?? 0} • Version: ${selected?.recipeVersion ?? ''}`}>
        {selected && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">{selected.prepMethod}</p>
            <table className="w-full text-xs border border-[var(--border)] rounded-lg overflow-hidden">
              <thead className="bg-[var(--surface-elevated)]">
                <tr>
                  <th className="p-2 text-left">Ingredient</th>
                  <th className="p-2 text-right">Base Qty</th>
                  <th className="p-2 text-right">Yield %</th>
                  <th className="p-2 text-right">Prep Loss %</th>
                  <th className="p-2 text-right">Unit Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {selected.ingredients.map((l, idx) => (
                  <tr key={idx}>
                    <td className="p-2 font-medium">{l.itemName}</td>
                    <td className="p-2 text-right tabular-nums">{l.baseQuantity} {l.unit}</td>
                    <td className="p-2 text-right tabular-nums">{l.yieldPercent}%</td>
                    <td className="p-2 text-right tabular-nums">{l.prepLossPercent}%</td>
                    <td className="p-2 text-right tabular-nums">{formatCurrency(l.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  )
}

export function PackagesPage() {
  const packages = useLiveQuery(() => db.packages.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Catering Packages" subtitle="Customizable wedding, corporate, and event packages with margin visibility" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {packages.filter((p) => !p.archived).map((p) => {
          const margin = p.standardPrice > 0 ? round2(((p.standardPrice - p.estimatedCost) / p.standardPrice) * 100) : 0
          return (
            <div key={p.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-medium text-[#C45D28] uppercase tracking-wider">{p.category}</span>
                    <h3 className="font-display font-bold text-base mt-0.5">{p.name}</h3>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-2">{p.description}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-[var(--surface-elevated)] p-2.5 text-xs">
                  <div><p className="text-[var(--text-secondary)]">Price/Pax</p><p className="font-bold tabular-nums">{formatCurrency(p.standardPrice)}</p></div>
                  <div><p className="text-[var(--text-secondary)]">Cost/Pax</p><p className="font-bold tabular-nums">{formatCurrency(p.estimatedCost)}</p></div>
                  <div><p className="text-[var(--text-secondary)]">Margin</p><p className="font-bold text-[#657747] tabular-nums">{margin}%</p></div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                <span>{p.menuItemIds.length} dishes • Min {p.minGuests} guests</span>
                <span>{p.includedStaffCount} staff incl.</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function CustomMenuBuilderPage() {
  const menuItems = useLiveQuery(() => db.menuItems.toArray(), []) ?? []
  const savedMenus = useLiveQuery(() => db.customMenus.toArray(), []) ?? []

  const [menuName, setMenuName] = useState('Grand Wedding Multi-Session Menu')
  const [sessions, setSessions] = useState<MealSessionPlan[]>([
    { id: 's1', name: 'Breakfast', guestCount: 300, startTime: '07:30', menuItemIds: [] },
    { id: 's2', name: 'Lunch', guestCount: 750, startTime: '12:30', menuItemIds: [] },
    { id: 's3', name: 'Dinner', guestCount: 600, startTime: '19:30', menuItemIds: [] },
  ])
  const [activeSessId, setActiveSessId] = useState('s1')

  const itemMap = useMemo(() => new Map(menuItems.map((m) => [m.id, m])), [menuItems])
  const activeSession = sessions.find((s) => s.id === activeSessId) ?? sessions[0]

  const toggleDishInSession = (dishId: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSession.id) return s
        const exists = s.menuItemIds.includes(dishId)
        return {
          ...s,
          menuItemIds: exists ? s.menuItemIds.filter((id) => id !== dishId) : [...s.menuItemIds, dishId],
        }
      })
    )
  }

  const totals = useMemo(() => {
    let totalCost = 0
    let totalSell = 0
    for (const s of sessions) {
      const perGuestCost = s.menuItemIds.reduce((sum, id) => sum + (itemMap.get(id)?.estimatedCost ?? 0), 0)
      const perGuestSell = s.menuItemIds.reduce((sum, id) => sum + (itemMap.get(id)?.sellingPrice ?? 0), 0)
      totalCost += perGuestCost * s.guestCount
      totalSell += perGuestSell * s.guestCount
    }
    return { totalCost, totalSell, margin: totalSell > 0 ? round2(((totalSell - totalCost) / totalSell) * 100) : 0 }
  }, [sessions, itemMap])

  const saveMenu = async () => {
    const now = new Date().toISOString()
    await db.customMenus.add({
      id: newId(),
      code: `CMN-${String(savedMenus.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      name: menuName,
      eventCategory: 'Wedding',
      sessions,
      totalEstimatedCost: totals.totalCost,
      totalSellingPrice: totals.totalSell,
      status: 'Approved',
    })
    toast.success(`Saved custom menu "${menuName}"`)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Custom Menu Builder"
        subtitle="Configure independent guest counts per meal session (Breakfast, Lunch, Dinner)"
        actions={
          <button type="button" onClick={saveMenu} className="rounded-lg bg-[#C45D28] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#AA4E1F]">
            Save Custom Menu
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">Menu Plan Title</label>
              <input className={INPUT_CLS} value={menuName} onChange={(e) => setMenuName(e.target.value)} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">Meal Sessions</span>
              <button
                type="button"
                onClick={() =>
                  setSessions((p) => [
                    ...p,
                    { id: newId(), name: 'Evening Snacks', guestCount: 400, startTime: '17:00', menuItemIds: [] },
                  ])
                }
                className="text-xs font-semibold text-[#C45D28] hover:underline"
              >
                + Add Session
              </button>
            </div>
            <div className="space-y-2">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setActiveSessId(s.id)}
                  className={`rounded-lg border p-2.5 cursor-pointer text-xs ${
                    s.id === activeSession.id ? 'border-[#C45D28] bg-[var(--accent-soft)]' : 'border-[var(--border)] bg-[var(--bg)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      value={s.name}
                      onChange={(e) =>
                        setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)))
                      }
                      className="font-bold bg-transparent focus:outline-none w-28"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={1}
                        value={s.guestCount}
                        onChange={(e) =>
                          setSessions((prev) =>
                            prev.map((x) => (x.id === s.id ? { ...x, guestCount: Number(e.target.value) } : x))
                          )
                        }
                        className="w-16 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-right tabular-nums"
                      />
                      <span className="text-[10px]">pax</span>
                      {sessions.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSessions((prev) => prev.filter((x) => x.id !== s.id))
                          }}
                          className="text-rose-500 p-0.5"
                          aria-label="Remove session"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1">{s.menuItemIds.length} dishes selected</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[#44243D] text-[#FAF6EE] p-4 space-y-2 text-xs">
            <p className="font-display font-bold text-sm">Live Estimate</p>
            <div className="flex justify-between"><span>Total Est. Cost</span><span className="font-bold tabular-nums">{formatCurrency(totals.totalCost)}</span></div>
            <div className="flex justify-between"><span>Total Selling Value</span><span className="font-bold tabular-nums">{formatCurrency(totals.totalSell)}</span></div>
            <div className="flex justify-between border-t border-white/15 pt-2"><span>Est. Contribution Margin</span><span className="font-bold text-[#C9EE48] tabular-nums">{totals.margin}%</span></div>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-bold font-display mb-3">
            Select Dishes for: <span className="text-[#C45D28]">{activeSession.name}</span> ({formatNumber(activeSession.guestCount)} guests)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[520px] overflow-y-auto pr-1">
            {menuItems.map((item) => {
              const selected = activeSession.menuItemIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleDishInSession(item.id)}
                  className={`rounded-lg border p-2.5 text-left transition-colors text-xs ${
                    selected
                      ? 'border-[#C45D28] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <p className="font-semibold truncate">{item.name}</p>
                    <StatusBadge status={item.dietType === 'Non-Vegetarian' ? 'Non-Veg' : 'Veg'} className="text-[9px] px-1.5" />
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">{item.nameTamil}</p>
                  <p className="mt-1 text-[11px] tabular-nums font-medium">
                    Cost: ₹{item.estimatedCost} • Sell: ₹{item.sellingPrice}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export function MenuCostingPage() {
  const [inputs, setInputs] = useState({
    ingredientCost: 85000,
    fuelCost: 6500,
    kitchenLabourCost: 18000,
    serviceStaffCost: 22000,
    equipmentCost: 12000,
    transportCost: 8500,
    packagingCost: 4500,
    setupCost: 6000,
    otherDirectCost: 2500,
    overheadPercent: 8,
    sellingValueExTax: 260000,
  })
  const summary = calculateCostingSummary(inputs)

  return (
    <div className="space-y-4">
      <PageHeader title="Menu & Event Costing Engine" subtitle="Interactive direct cost, overhead allocation, and contribution margin simulator" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {([
              ['ingredientCost', 'Raw Ingredients (INR)'],
              ['fuelCost', 'Cooking Fuel'],
              ['kitchenLabourCost', 'Kitchen Labour'],
              ['serviceStaffCost', 'Service Staff'],
              ['equipmentCost', 'Equipment Rental'],
              ['transportCost', 'Transportation'],
              ['packagingCost', 'Packaging'],
              ['setupCost', 'Event Setup'],
              ['otherDirectCost', 'Other Direct'],
              ['overheadPercent', 'Overhead Allocation (%)'],
              ['sellingValueExTax', 'Selling Value (Ex-Tax)'],
            ] as const).map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs font-medium mb-1">{label}</label>
                <input
                  type="number"
                  min={0}
                  className={INPUT_CLS}
                  value={inputs[key]}
                  onChange={(e) => setInputs({ ...inputs, [key]: Number(e.target.value) })}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold font-display"><Calculator className="h-4 w-4 text-[#C45D28]" /> Costing Result</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Direct Cost</span><span className="font-semibold tabular-nums">{formatCurrency(summary.directCost)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Overhead ({inputs.overheadPercent}%)</span><span className="font-semibold tabular-nums">{formatCurrency(summary.overheadCost)}</span></div>
            <div className="flex justify-between border-t border-[var(--border)] pt-2"><span className="font-semibold">Total Est. Cost</span><span className="font-bold tabular-nums">{formatCurrency(summary.totalEstimatedCost)}</span></div>
            <div className="flex justify-between"><span className="font-semibold">Est. Contribution</span><span className="font-bold text-[#657747] tabular-nums">{formatCurrency(summary.estimatedContribution)}</span></div>
            <div className="flex justify-between rounded-lg bg-[#44243D] text-[#FAF6EE] p-3">
              <span className="font-medium">Contribution Margin</span>
              <span className="font-bold text-lg tabular-nums">{summary.contributionMarginPercent}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DietaryPage() {
  const rows = useLiveQuery(() => db.dietaryRequirements.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Dietary Requirements & Allergen Records" subtitle="Customer-declared requirements — does NOT guarantee allergen-free or medical suitability" />
      <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>Review notice: Always verify customer-declared allergies with qualified kitchen staff prior to preparation.</span>
      </div>
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Dietary Requirements"
        exportFilename="dietary-requirements"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'category', header: 'Requirement', accessor: (r) => r.category },
          { key: 'guestCount', header: 'Guests', align: 'right', accessor: (r) => r.guestCount },
          { key: 'conflictFlagged', header: 'Conflict', render: (r) => (r.conflictFlagged ? <StatusBadge status="Attention Required" /> : <StatusBadge status="Available" />) },
          { key: 'assignedReviewer', header: 'Reviewer', accessor: (r) => r.assignedReviewer },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}
