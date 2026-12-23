import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, ArrowRight } from 'lucide-react'
import { db } from '@/database/db'
import { ALL_NAV_ITEMS } from '@/config/navigation'
import { useAppStore } from '@/stores/appStore'

interface SearchHit {
  id: string
  group: string
  title: string
  subtitle: string
  route: string
}

export function GlobalSearchModal() {
  const open = useAppStore((s) => s.globalSearchOpen)
  const setOpen = useAppStore((s) => s.setGlobalSearchOpen)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<SearchHit[]>([])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen])

  useEffect(() => {
    if (!open) return
    let active = true
    const run = async () => {
      const q = query.trim().toLowerCase()
      const results: SearchHit[] = []

      // Pages
      ALL_NAV_ITEMS.filter((n) => !q || n.label.toLowerCase().includes(q))
        .slice(0, q ? 6 : 5)
        .forEach((n) => {
          results.push({
            id: `nav-${n.path}`,
            group: 'Pages',
            title: n.label,
            subtitle: n.path,
            route: n.path,
          })
        })

      if (q.length >= 2) {
        const [customers, events, quotations, items, inv, invoices] = await Promise.all([
          db.customers.toArray(),
          db.events.toArray(),
          db.quotations.toArray(),
          db.menuItems.toArray(),
          db.inventoryItems.toArray(),
          db.invoices.toArray(),
        ])
        customers
          .filter((c) => !c.archived && (c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.mobile.includes(q)))
          .slice(0, 4)
          .forEach((c) =>
            results.push({ id: c.id, group: 'Customers', title: c.name, subtitle: `${c.code} • ${c.city}`, route: '/customers' })
          )
        events
          .filter((e) => !e.archived && (e.title.toLowerCase().includes(q) || e.code.toLowerCase().includes(q)))
          .slice(0, 4)
          .forEach((e) =>
            results.push({ id: e.id, group: 'Events', title: e.title, subtitle: `${e.code} • ${e.startDate}`, route: '/events' })
          )
        quotations
          .filter((qt) => !qt.archived && (qt.code.toLowerCase().includes(q) || qt.customerName.toLowerCase().includes(q)))
          .slice(0, 4)
          .forEach((qt) =>
            results.push({ id: qt.id, group: 'Quotations', title: qt.code, subtitle: `${qt.customerName} • ${qt.status}`, route: '/sales/quotations' })
          )
        items
          .filter((m) => !m.archived && (m.name.toLowerCase().includes(q) || m.nameTamil.includes(q)))
          .slice(0, 4)
          .forEach((m) =>
            results.push({ id: m.id, group: 'Menu Items', title: m.name, subtitle: `${m.nameTamil} • ${m.categoryName}`, route: '/menus/items' })
          )
        inv
          .filter((i) => !i.archived && (i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q)))
          .slice(0, 4)
          .forEach((i) =>
            results.push({ id: i.id, group: 'Inventory', title: i.name, subtitle: `${i.currentStock} ${i.baseUnit}`, route: '/inventory/raw-materials' })
          )
        invoices
          .filter((invo) => !invo.archived && (invo.code.toLowerCase().includes(q) || invo.customerName.toLowerCase().includes(q)))
          .slice(0, 4)
          .forEach((invo) =>
            results.push({ id: invo.id, group: 'Invoices', title: invo.code, subtitle: `${invo.customerName} • ${invo.status}`, route: '/finance/invoices' })
          )
      }

      if (active) setHits(results)
    }
    const timer = setTimeout(run, 120)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, open])

  const grouped = useMemo(() => {
    const map = new Map<string, SearchHit[]>()
    for (const h of hits) {
      const list = map.get(h.group) ?? []
      list.push(h)
      map.set(h.group, list)
    }
    return Array.from(map.entries())
  }, [hits])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false)
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-secondary)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers, events, quotations, dishes, inventory, pages..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-secondary)]">No matches found.</p>
          ) : (
            grouped.map(([group, list]) => (
              <div key={group} className="mb-2">
                <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {group}
                </p>
                {list.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => {
                      navigate(hit.route)
                      setOpen(false)
                      setQuery('')
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[var(--surface-elevated)]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{hit.title}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{hit.subtitle}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
