import { create } from 'zustand'
import type { DemoRole, Language, TableDensity, ThemeMode } from '@/types/domain'

const PREF_KEY = 'leo_catering_prefs_v1'

interface StoredPrefs {
  theme: ThemeMode
  language: Language
  sidebarCollapsed: boolean
  activeBranchId: string
  financialYear: string
  role: DemoRole
  tableDensity: TableDensity
  portalCustomerId: string
}

const DEFAULT_PREFS: StoredPrefs = {
  theme: 'light',
  language: 'en',
  sidebarCollapsed: false,
  activeBranchId: 'ALL',
  financialYear: 'FY 2026-27',
  role: 'Super Administrator',
  tableDensity: 'comfortable',
  portalCustomerId: '',
}

function loadPrefs(): StoredPrefs {
  try {
    const raw = localStorage.getItem(PREF_KEY)
    if (!raw) return DEFAULT_PREFS
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_PREFS
  }
}

function savePrefs(prefs: StoredPrefs): void {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage quota errors for lightweight preferences
  }
}

interface AppState extends StoredPrefs {
  mobileMenuOpen: boolean
  globalSearchOpen: boolean
  setTheme: (theme: ThemeMode) => void
  setLanguage: (language: Language) => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setActiveBranchId: (branchId: string) => void
  setFinancialYear: (fy: string) => void
  setRole: (role: DemoRole) => void
  setTableDensity: (density: TableDensity) => void
  setPortalCustomerId: (id: string) => void
  setMobileMenuOpen: (open: boolean) => void
  setGlobalSearchOpen: (open: boolean) => void
}

const initial = loadPrefs()

export const useAppStore = create<AppState>((set, get) => ({
  ...initial,
  mobileMenuOpen: false,
  globalSearchOpen: false,

  setTheme: (theme) => {
    set({ theme })
    const s = get()
    savePrefs({
      theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setLanguage: (language) => {
    set({ language })
    const s = get()
    savePrefs({
      theme: s.theme,
      language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setSidebarCollapsed: (sidebarCollapsed) => {
    set({ sidebarCollapsed })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setActiveBranchId: (activeBranchId) => {
    set({ activeBranchId })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setFinancialYear: (financialYear) => {
    set({ financialYear })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setRole: (role) => {
    set({ role })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role,
      tableDensity: s.tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setTableDensity: (tableDensity) => {
    set({ tableDensity })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity,
      portalCustomerId: s.portalCustomerId,
    })
  },
  setPortalCustomerId: (portalCustomerId) => {
    set({ portalCustomerId })
    const s = get()
    savePrefs({
      theme: s.theme,
      language: s.language,
      sidebarCollapsed: s.sidebarCollapsed,
      activeBranchId: s.activeBranchId,
      financialYear: s.financialYear,
      role: s.role,
      tableDensity: s.tableDensity,
      portalCustomerId,
    })
  },
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
}))
