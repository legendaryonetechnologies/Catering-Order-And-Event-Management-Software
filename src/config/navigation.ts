import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  Building2,
  Calculator,
  CalendarDays,
  ChefHat,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HeartHandshake,
  HelpCircle,
  LayoutDashboard,
  Layers,
  ListChecks,
  Mail,
  MapPin,
  MessageSquareWarning,
  Package,
  PieChart,
  Receipt,
  RotateCcw,
  Scale,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  TrendingUp,
  Truck,
  UserCheck,
  UserCog,
  Users,
  UtensilsCrossed,
  Wallet,
  Warehouse,
  Wrench,
} from 'lucide-react'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  module: string
}

export interface NavGroup {
  id: string
  label: string
  labelKey: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    labelKey: 'nav.group.workspace',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard, module: 'dashboard' },
      { label: "Today's Operations", path: '/today', icon: Clock, module: 'dashboard' },
      { label: 'My Workspace', path: '/workspace', icon: ListChecks, module: 'dashboard' },
      { label: 'Master Calendar', path: '/calendar', icon: CalendarDays, module: 'calendar' },
      { label: 'Notifications', path: '/notifications', icon: Bell, module: 'dashboard' },
    ],
  },
  {
    id: 'customers',
    label: 'Customer Management',
    labelKey: 'nav.group.customers',
    items: [
      { label: 'All Customers', path: '/customers', icon: Users, module: 'customers' },
      { label: 'Corporate Clients', path: '/customers/corporate', icon: Building2, module: 'customers' },
      { label: 'Leads & Enquiries', path: '/leads', icon: HeartHandshake, module: 'leads' },
      { label: 'Follow-ups', path: '/leads/follow-ups', icon: Clock, module: 'leads' },
      { label: 'Site Visits', path: '/site-visits', icon: MapPin, module: 'site-visits' },
      { label: 'Food Tastings', path: '/tastings', icon: UtensilsCrossed, module: 'tastings' },
      { label: 'Communication', path: '/communications', icon: Mail, module: 'customers' },
    ],
  },
  {
    id: 'menus',
    label: 'Menu Management',
    labelKey: 'nav.group.menus',
    items: [
      { label: 'Food Categories', path: '/menus/categories', icon: Layers, module: 'menus' },
      { label: 'Menu Items', path: '/menus/items', icon: UtensilsCrossed, module: 'menus' },
      { label: 'Recipe Management', path: '/menus/recipes', icon: BookOpen, module: 'recipes' },
      { label: 'Catering Packages', path: '/menus/packages', icon: Package, module: 'packages' },
      { label: 'Custom Menus', path: '/menus/builder', icon: ClipboardList, module: 'menus' },
      { label: 'Menu Costing', path: '/menus/costing', icon: Calculator, module: 'menus' },
      { label: 'Dietary Requirements', path: '/menus/dietary', icon: ShieldCheck, module: 'menus' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & Bookings',
    labelKey: 'nav.group.sales',
    items: [
      { label: 'Quotations', path: '/sales/quotations', icon: FileText, module: 'quotations' },
      { label: 'Catering Orders', path: '/sales/orders', icon: ShoppingCart, module: 'orders' },
      { label: 'Event Bookings', path: '/sales/bookings', icon: CalendarDays, module: 'orders' },
      { label: 'Booking Calendar', path: '/sales/calendar', icon: CalendarDays, module: 'calendar' },
      { label: 'Contracts', path: '/sales/contracts', icon: FileCheck2, module: 'quotations' },
      { label: 'Advance Payments', path: '/sales/advances', icon: Wallet, module: 'finance' },
      { label: 'Cancellations & Refunds', path: '/sales/refunds', icon: RotateCcw, module: 'finance' },
    ],
  },
  {
    id: 'events',
    label: 'Event Management',
    labelKey: 'nav.group.events',
    items: [
      { label: 'All Events', path: '/events', icon: CalendarDays, module: 'events' },
      { label: 'Wedding Catering', path: '/events/wedding', icon: HeartHandshake, module: 'events' },
      { label: 'Corporate Events', path: '/events/corporate', icon: Building2, module: 'events' },
      { label: 'Private Functions', path: '/events/private', icon: Users, module: 'events' },
      { label: 'Venue Management', path: '/venues', icon: MapPin, module: 'venues' },
      { label: 'Event Planning', path: '/events/planning', icon: ClipboardList, module: 'events' },
      { label: 'Event Checklist', path: '/events/checklist', icon: ClipboardCheck, module: 'events' },
      { label: 'Event Execution', path: '/events/execution', icon: Activity, module: 'events' },
    ],
  },
  {
    id: 'kitchen',
    label: 'Kitchen Operations',
    labelKey: 'nav.group.kitchen',
    items: [
      { label: 'Kitchen Dashboard', path: '/kitchen', icon: ChefHat, module: 'kitchen' },
      { label: 'Production Planning', path: '/kitchen/production', icon: ClipboardList, module: 'production' },
      { label: 'Kitchen Orders', path: '/kitchen/orders', icon: UtensilsCrossed, module: 'production' },
      { label: 'Ingredient Calculator', path: '/kitchen/ingredients', icon: Scale, module: 'production' },
      { label: 'Preparation Schedule', path: '/kitchen/schedule', icon: Clock, module: 'production' },
      { label: 'Production Batches', path: '/kitchen/batches', icon: Layers, module: 'production' },
      { label: 'Quality Checklists', path: '/kitchen/quality', icon: ShieldCheck, module: 'quality' },
      { label: 'Food Waste', path: '/kitchen/waste', icon: Trash2, module: 'waste' },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory & Procurement',
    labelKey: 'nav.group.inventory',
    items: [
      { label: 'Raw Materials', path: '/inventory/raw-materials', icon: Boxes, module: 'inventory' },
      { label: 'Finished Food', path: '/inventory/finished', icon: UtensilsCrossed, module: 'inventory' },
      { label: 'Warehouses', path: '/inventory/warehouses', icon: Warehouse, module: 'warehouses' },
      { label: 'Stock Movements', path: '/inventory/movements', icon: Activity, module: 'inventory' },
      { label: 'Purchase Requests', path: '/procurement/requests', icon: ClipboardList, module: 'procurement' },
      { label: 'Purchase Orders', path: '/procurement/orders', icon: ShoppingCart, module: 'procurement' },
      { label: 'Goods Receipts', path: '/procurement/receipts', icon: FileCheck2, module: 'procurement' },
      { label: 'Vendors', path: '/procurement/vendors', icon: Building2, module: 'vendors' },
      { label: 'Stock Reports', path: '/inventory/reports', icon: FileSpreadsheet, module: 'reports' },
    ],
  },
  {
    id: 'resources',
    label: 'Resource Management',
    labelKey: 'nav.group.resources',
    items: [
      { label: 'Catering Equipment', path: '/resources/equipment', icon: Wrench, module: 'equipment' },
      { label: 'Equipment Reservations', path: '/resources/reservations', icon: CalendarDays, module: 'equipment' },
      { label: 'Equipment Rentals', path: '/resources/rentals', icon: Package, module: 'equipment' },
      { label: 'Vehicles', path: '/resources/vehicles', icon: Truck, module: 'transport' },
      { label: 'Transport Scheduling', path: '/resources/transport', icon: Clock, module: 'transport' },
      { label: 'Dispatch & Delivery', path: '/resources/dispatch', icon: Truck, module: 'transport' },
    ],
  },
  {
    id: 'hr',
    label: 'Human Resources',
    labelKey: 'nav.group.hr',
    items: [
      { label: 'Employees', path: '/hr/employees', icon: Users, module: 'staff' },
      { label: 'Chefs', path: '/hr/chefs', icon: ChefHat, module: 'staff' },
      { label: 'Service Staff', path: '/hr/service-staff', icon: UserCheck, module: 'staff' },
      { label: 'Staff Scheduling', path: '/hr/scheduling', icon: CalendarDays, module: 'staff' },
      { label: 'Attendance', path: '/hr/attendance', icon: ClipboardCheck, module: 'staff' },
      { label: 'Leave Management', path: '/hr/leaves', icon: Clock, module: 'staff' },
      { label: 'Payroll Records', path: '/hr/payroll', icon: Wallet, module: 'staff' },
      { label: 'Tasks', path: '/hr/tasks', icon: ListChecks, module: 'tasks' },
    ],
  },
  {
    id: 'corporate',
    label: 'Corporate Catering',
    labelKey: 'nav.group.corporate',
    items: [
      { label: 'Corporate Contracts', path: '/corporate/contracts', icon: FileCheck2, module: 'orders' },
      { label: 'Daily Meal Schedules', path: '/corporate/schedules', icon: CalendarDays, module: 'orders' },
      { label: 'Canteen Management', path: '/corporate/canteen', icon: UtensilsCrossed, module: 'kitchen' },
      { label: 'Meal Consumption', path: '/corporate/consumption', icon: Activity, module: 'orders' },
      { label: 'Monthly Billing', path: '/corporate/billing', icon: Receipt, module: 'billing' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    labelKey: 'nav.group.finance',
    items: [
      { label: 'Invoices', path: '/finance/invoices', icon: Receipt, module: 'billing' },
      { label: 'Payments', path: '/finance/payments', icon: CreditCard, module: 'finance' },
      { label: 'Outstanding Balances', path: '/finance/outstanding', icon: Wallet, module: 'finance' },
      { label: 'Expenses', path: '/finance/expenses', icon: FileSpreadsheet, module: 'finance' },
      { label: 'Credit Notes', path: '/finance/credit-notes', icon: RotateCcw, module: 'finance' },
      { label: 'Accounting', path: '/finance/accounting', icon: BookOpen, module: 'accounting' },
      { label: 'Event Profitability', path: '/finance/profitability', icon: TrendingUp, module: 'profitability' },
    ],
  },
  {
    id: 'experience',
    label: 'Customer Experience',
    labelKey: 'nav.group.experience',
    items: [
      { label: 'Feedback', path: '/experience/feedback', icon: Star, module: 'customers' },
      { label: 'Complaints', path: '/experience/complaints', icon: MessageSquareWarning, module: 'customers' },
      { label: 'Customer Portal', path: '/portal', icon: UserCog, module: 'customer-portal' },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    labelKey: 'nav.group.analytics',
    items: [
      { label: 'Reports Centre', path: '/reports', icon: FileSpreadsheet, module: 'reports' },
      { label: 'Sales Analytics', path: '/analytics/sales', icon: TrendingUp, module: 'reports' },
      { label: 'Event Analytics', path: '/analytics/events', icon: BarChart3, module: 'reports' },
      { label: 'Kitchen Analytics', path: '/analytics/kitchen', icon: ChefHat, module: 'reports' },
      { label: 'Inventory Analytics', path: '/analytics/inventory', icon: PieChart, module: 'reports' },
      { label: 'Financial Analytics', path: '/analytics/finance', icon: Wallet, module: 'reports' },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    labelKey: 'nav.group.admin',
    items: [
      { label: 'Documents', path: '/admin/documents', icon: FolderOpen, module: 'dashboard' },
      { label: 'Compliance', path: '/admin/compliance', icon: ShieldCheck, module: 'dashboard' },
      { label: 'Activity History', path: '/admin/activity', icon: Activity, module: 'dashboard' },
      { label: 'Recycle Bin', path: '/admin/recycle-bin', icon: Trash2, module: 'settings' },
      { label: 'Settings', path: '/settings', icon: Settings, module: 'settings' },
      { label: 'Help & About', path: '/about', icon: HelpCircle, module: 'dashboard' },
    ],
  },
]

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)

/**
 * Guarantees EXACTLY ONE active sidebar item at any URL by choosing
 * the single most specific matching route path.
 */
export function resolveActiveNavPath(pathname: string): string {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  const exact = ALL_NAV_ITEMS.find((item) => item.path === clean)
  if (exact) return exact.path

  // Longest prefix match excluding root '/'
  const candidates = ALL_NAV_ITEMS.filter(
    (item) => item.path !== '/' && clean.startsWith(item.path + '/')
  ).sort((a, b) => b.path.length - a.path.length)

  return candidates[0]?.path ?? '/'
}
