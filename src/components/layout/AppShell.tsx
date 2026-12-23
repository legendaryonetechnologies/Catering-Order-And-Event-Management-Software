import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Globe,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { BRANDING } from '@/config/branding'
import { NAV_GROUPS, resolveActiveNavPath } from '@/config/navigation'
import { db } from '@/database/db'
import { t } from '@/i18n/translations'
import { useAppStore } from '@/stores/appStore'
import type { DemoRole } from '@/types/domain'
import { cn } from '@/utils/format'
import { BrandLogo, DeveloperCredit } from '@/components/common/BrandMark'
import { GlobalSearchModal } from '@/components/common/GlobalSearchModal'

const DEMO_ROLES: DemoRole[] = [
  'Super Administrator',
  'Business Owner',
  'Branch Manager',
  'Sales Manager',
  'Event Manager',
  'Head Chef',
  'Kitchen Supervisor',
  'Inventory Manager',
  'Purchase Manager',
  'Accountant',
  'HR Manager',
  'Customer Demo User',
]

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const activePath = resolveActiveNavPath(location.pathname)

  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed)
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed)
  const mobileMenuOpen = useAppStore((s) => s.mobileMenuOpen)
  const setMobileMenuOpen = useAppStore((s) => s.setMobileMenuOpen)
  const activeBranchId = useAppStore((s) => s.activeBranchId)
  const setActiveBranchId = useAppStore((s) => s.setActiveBranchId)
  const financialYear = useAppStore((s) => s.financialYear)
  const setFinancialYear = useAppStore((s) => s.setFinancialYear)
  const role = useAppStore((s) => s.role)
  const setRole = useAppStore((s) => s.setRole)
  const setGlobalSearchOpen = useAppStore((s) => s.setGlobalSearchOpen)

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? []
  const unreadCount =
    useLiveQuery(() => db.notifications.filter((n) => !n.read && !n.dismissed).count(), []) ?? 0

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const g of NAV_GROUPS) {
      initial[g.id] = ['workspace', 'customers', 'menus', 'sales', 'events', 'kitchen', 'inventory', 'finance'].includes(g.id)
    }
    return initial
  })

  // Ensure the parent group of the active route is expanded
  useEffect(() => {
    const parentGroup = NAV_GROUPS.find((g) => g.items.some((i) => i.path === activePath))
    if (parentGroup && !expandedGroups[parentGroup.id]) {
      setExpandedGroups((prev) => ({ ...prev, [parentGroup.id]: true }))
    }
  }, [activePath])

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
    const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark)
    root.classList.toggle('dark', shouldDark)
  }, [theme])

  const activeItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.path === activePath)
  const activeGroup = NAV_GROUPS.find((g) => g.items.some((i) => i.path === activePath))

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[var(--sidebar-bg)] text-[var(--sidebar-text)]">
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-3.5 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0" onClick={() => isMobile && setMobileMenuOpen(false)}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAF6EE] p-1">
            <BrandLogo className="h-7 w-7" />
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="min-w-0">
              <p className="font-display text-sm font-bold leading-tight text-[#FAF6EE] truncate">
                {BRANDING.shortAppName}
              </p>
              <p className="text-[10px] text-[var(--sidebar-muted)] truncate">
                {BRANDING.companyName}
              </p>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-[var(--sidebar-muted)] hover:bg-white/10 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="rounded-lg p-1.5 text-[var(--sidebar-muted)] hover:bg-white/10 hover:text-white"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1" aria-label="Main Navigation">
        {NAV_GROUPS.map((group) => {
          const isExpanded = expandedGroups[group.id] ?? false
          return (
            <div key={group.id} className="mb-1">
              {(!sidebarCollapsed || isMobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)] hover:text-white"
                >
                  <span className="truncate">{t(group.labelKey, language, group.label)}</span>
                  {isExpanded ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />}
                </button>
              )}
              {(isExpanded || (sidebarCollapsed && !isMobile)) && (
                <div className="mt-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isActive = item.path === activePath
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => isMobile && setMobileMenuOpen(false)}
                        title={sidebarCollapsed && !isMobile ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-[#C45D28] text-white shadow-sm'
                            : 'text-[var(--sidebar-text)]/85 hover:bg-white/10 hover:text-white',
                          sidebarCollapsed && !isMobile && 'justify-center px-2'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {(!sidebarCollapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Sidebar Footer */}
      {(!sidebarCollapsed || isMobile) && (
        <div className="border-t border-white/10 px-3.5 py-3 shrink-0">
          <p className="text-[10px] text-[var(--sidebar-muted)] mb-1">{BRANDING.tagline}</p>
          <DeveloperCredit />
        </div>
      )}
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200 border-r border-white/10 no-print',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{sidebarContent(true)}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:px-5 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <BrandLogo className="h-6 w-6 lg:hidden" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] truncate">
                  <span>{activeGroup?.label ?? 'Workspace'}</span>
                  <span>/</span>
                  <span className="font-semibold text-[var(--text-primary)] truncate">
                    {activeItem?.label ?? 'Dashboard'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Branch Selector */}
            <select
              value={activeBranchId}
              onChange={(e) => setActiveBranchId(e.target.value)}
              aria-label="Select branch"
              className="hidden md:block rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#C45D28]"
            >
              <option value="ALL">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.city}
                </option>
              ))}
            </select>

            {/* FY Selector */}
            <select
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              aria-label="Financial year"
              className="hidden xl:block rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="FY 2026-27">FY 2026-27</option>
              <option value="FY 2025-26">FY 2025-26</option>
            </select>

            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Global Search (Ctrl + K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline rounded bg-[var(--surface)] px-1 text-[10px] border border-[var(--border)]">
                Ctrl+K
              </kbd>
            </button>

            {/* Language toggle */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
              title="Switch English / Tamil"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{language === 'en' ? 'TA' : 'EN'}</span>
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
              aria-label="Toggle theme"
              title="Toggle light/dark mode"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C45D28] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Demo Role Switcher */}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as DemoRole)}
              aria-label="Active demo role"
              className="hidden sm:block max-w-[140px] rounded-lg border border-[var(--border)] bg-[#44243D] px-2 py-1.5 text-xs font-medium text-[#FAF6EE] focus:outline-none"
            >
              {DEMO_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 lg:p-6">
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>

      <GlobalSearchModal />
    </div>
  )
}
