import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { BRANDING } from '@/config/branding'
import { ensureSeeded } from '@/database/seed'
import { runAutomationChecks } from '@/services/automation'
import { BrandLogo, DeveloperCredit } from '@/components/common/BrandMark'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { AppShell } from '@/components/layout/AppShell'

// Feature Pages
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import {
  MasterCalendarPage,
  MyWorkspacePage,
  NotificationsPage,
  TodaysOperationsPage,
} from '@/features/workspace/WorkspacePages'
import {
  CommunicationsPage,
  CustomersPage,
  LeadsPage,
  SiteVisitsPage,
  TastingsPage,
} from '@/features/customers/CustomerPages'
import {
  CustomMenuBuilderPage,
  DietaryPage,
  FoodCategoriesPage,
  MenuCostingPage,
  MenuItemsPage,
  PackagesPage,
  RecipesPage,
} from '@/features/menus/MenuPages'
import {
  ContractsPage,
  OrdersPage,
  QuotationsPage,
  RefundsPage,
} from '@/features/sales/SalesPages'
import { EventsPage, VenuesPage } from '@/features/events/EventPages'
import {
  FoodWastePage,
  IngredientCalculatorPage,
  KitchenDashboardPage,
  ProductionBatchesPage,
  ProductionPlanningPage,
  QualityChecklistsPage,
} from '@/features/kitchen/KitchenPages'
import {
  GoodsReceiptsPage,
  PurchaseOrdersPage,
  PurchaseRequestsPage,
  RawMaterialsPage,
  StockMovementsPage,
  VendorsPage,
  WarehousesPage,
} from '@/features/inventory/InventoryPages'
import {
  DispatchPage,
  EquipmentPage,
  EquipmentRentalsPage,
  EquipmentReservationsPage,
  TransportSchedulePage,
  VehiclesPage,
} from '@/features/resources/ResourcePages'
import {
  AttendancePage,
  CorporateContractsPage,
  EmployeesPage,
  LeaveManagementPage,
  MealConsumptionPage,
  PayrollPage,
  StaffSchedulingPage,
  TasksPage,
} from '@/features/hr/HrAndCorporatePages'
import {
  AccountingPage,
  ExpensesPage,
  InvoicesPage,
  PaymentsPage,
  ProfitabilityPage,
} from '@/features/finance/FinancePages'
import {
  AnalyticsPage,
  ComplaintsPage,
  CustomerPortalPage,
  FeedbackPage,
} from '@/features/analytics/ExperienceAndAnalyticsPages'
import {
  AboutPage,
  ActivityHistoryPage,
  CompliancePage,
  DocumentsPage,
  RecycleBinPage,
  SettingsPage,
} from '@/features/admin/AdminPages'

export function App() {
  const [ready, setReady] = useState(false)
  const [initError, setInitError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await ensureSeeded()
        await runAutomationChecks()
        if (active) setReady(true)
      } catch (err) {
        console.error('Initialization failed:', err)
        if (active) setInitError(err instanceof Error ? err.message : 'Failed to initialize browser database.')
      }
    })()
    return () => {
      active = false
    }
  }, [])

  if (initError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-sm">
          <h1 className="font-display text-lg font-bold text-[#44243D]">Database Initialization Failed</h1>
          <p className="mt-2 text-sm text-[#6B6B76]">{initError}</p>
        </div>
      </div>
    )
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#2E1729] text-[#FAF6EE] p-6">
        <div className="h-16 w-16 rounded-2xl bg-[#FAF6EE] p-2.5 flex items-center justify-center shadow-lg mb-4">
          <BrandLogo className="h-11 w-11" />
        </div>
        <h1 className="font-display text-lg font-bold tracking-tight">{BRANDING.shortAppName}</h1>
        <p className="text-xs text-[#CBBCC9] mt-1">Initializing local catering database...</p>
        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-[#C45D28]" />
        </div>
        <div className="mt-6">
          <DeveloperCredit />
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <AppShell>
          <Routes>
            {/* Workspace */}
            <Route path="/" element={<DashboardPage />} />
            <Route path="/today" element={<TodaysOperationsPage />} />
            <Route path="/workspace" element={<MyWorkspacePage />} />
            <Route path="/calendar" element={<MasterCalendarPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* Customer Management */}
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/corporate" element={<CustomersPage corporateOnly />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/leads/follow-ups" element={<LeadsPage followUpsOnly />} />
            <Route path="/site-visits" element={<SiteVisitsPage />} />
            <Route path="/tastings" element={<TastingsPage />} />
            <Route path="/communications" element={<CommunicationsPage />} />

            {/* Menu Management */}
            <Route path="/menus/categories" element={<FoodCategoriesPage />} />
            <Route path="/menus/items" element={<MenuItemsPage />} />
            <Route path="/menus/recipes" element={<RecipesPage />} />
            <Route path="/menus/packages" element={<PackagesPage />} />
            <Route path="/menus/builder" element={<CustomMenuBuilderPage />} />
            <Route path="/menus/costing" element={<MenuCostingPage />} />
            <Route path="/menus/dietary" element={<DietaryPage />} />

            {/* Sales & Bookings */}
            <Route path="/sales/quotations" element={<QuotationsPage />} />
            <Route path="/sales/orders" element={<OrdersPage />} />
            <Route path="/sales/bookings" element={<OrdersPage title="Event Bookings" />} />
            <Route path="/sales/calendar" element={<MasterCalendarPage title="Booking Calendar" />} />
            <Route path="/sales/contracts" element={<ContractsPage />} />
            <Route path="/sales/advances" element={<PaymentsPage title="Advance Payments" />} />
            <Route path="/sales/refunds" element={<RefundsPage />} />

            {/* Event Management */}
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/wedding" element={<EventsPage categoryFilter="Wedding" title="Wedding Catering" />} />
            <Route path="/events/corporate" element={<EventsPage categoryFilter="Corporate" title="Corporate Events" />} />
            <Route path="/events/private" element={<EventsPage categoryFilter="Private" title="Private Functions" />} />
            <Route path="/venues" element={<VenuesPage />} />
            <Route path="/events/planning" element={<EventsPage title="Event Planning" />} />
            <Route path="/events/checklist" element={<TasksPage />} />
            <Route path="/events/execution" element={<TodaysOperationsPage />} />

            {/* Kitchen Operations */}
            <Route path="/kitchen" element={<KitchenDashboardPage />} />
            <Route path="/kitchen/production" element={<ProductionPlanningPage />} />
            <Route path="/kitchen/orders" element={<ProductionPlanningPage title="Kitchen Orders" />} />
            <Route path="/kitchen/ingredients" element={<IngredientCalculatorPage />} />
            <Route path="/kitchen/schedule" element={<ProductionPlanningPage title="Preparation Schedule" />} />
            <Route path="/kitchen/batches" element={<ProductionBatchesPage />} />
            <Route path="/kitchen/quality" element={<QualityChecklistsPage />} />
            <Route path="/kitchen/waste" element={<FoodWastePage />} />

            {/* Inventory & Procurement */}
            <Route path="/inventory/raw-materials" element={<RawMaterialsPage />} />
            <Route path="/inventory/finished" element={<RawMaterialsPage title="Finished Food Inventory" />} />
            <Route path="/inventory/warehouses" element={<WarehousesPage />} />
            <Route path="/inventory/movements" element={<StockMovementsPage />} />
            <Route path="/procurement/requests" element={<PurchaseRequestsPage />} />
            <Route path="/procurement/orders" element={<PurchaseOrdersPage />} />
            <Route path="/procurement/receipts" element={<GoodsReceiptsPage />} />
            <Route path="/procurement/vendors" element={<VendorsPage />} />
            <Route path="/inventory/reports" element={<AnalyticsPage domain="inventory" />} />

            {/* Resource Management */}
            <Route path="/resources/equipment" element={<EquipmentPage />} />
            <Route path="/resources/reservations" element={<EquipmentReservationsPage />} />
            <Route path="/resources/rentals" element={<EquipmentRentalsPage />} />
            <Route path="/resources/vehicles" element={<VehiclesPage />} />
            <Route path="/resources/transport" element={<TransportSchedulePage />} />
            <Route path="/resources/dispatch" element={<DispatchPage />} />

            {/* Human Resources */}
            <Route path="/hr/employees" element={<EmployeesPage />} />
            <Route path="/hr/chefs" element={<EmployeesPage filterDept="Kitchen" title="Chefs & Kitchen Team" />} />
            <Route path="/hr/service-staff" element={<EmployeesPage filterDept="Service" title="Service Staff" />} />
            <Route path="/hr/scheduling" element={<StaffSchedulingPage />} />
            <Route path="/hr/attendance" element={<AttendancePage />} />
            <Route path="/hr/leaves" element={<LeaveManagementPage />} />
            <Route path="/hr/payroll" element={<PayrollPage />} />
            <Route path="/hr/tasks" element={<TasksPage />} />

            {/* Corporate Catering */}
            <Route path="/corporate/contracts" element={<CorporateContractsPage />} />
            <Route path="/corporate/schedules" element={<CorporateContractsPage title="Daily Meal Schedules" />} />
            <Route path="/corporate/canteen" element={<MealConsumptionPage title="Canteen Management" />} />
            <Route path="/corporate/consumption" element={<MealConsumptionPage title="Meal Consumption" />} />
            <Route path="/corporate/billing" element={<InvoicesPage />} />

            {/* Finance */}
            <Route path="/finance/invoices" element={<InvoicesPage />} />
            <Route path="/finance/payments" element={<PaymentsPage />} />
            <Route path="/finance/outstanding" element={<InvoicesPage outstandingOnly />} />
            <Route path="/finance/expenses" element={<ExpensesPage />} />
            <Route path="/finance/credit-notes" element={<RefundsPage />} />
            <Route path="/finance/accounting" element={<AccountingPage />} />
            <Route path="/finance/profitability" element={<ProfitabilityPage />} />

            {/* Customer Experience */}
            <Route path="/experience/feedback" element={<FeedbackPage />} />
            <Route path="/experience/complaints" element={<ComplaintsPage />} />
            <Route path="/portal" element={<CustomerPortalPage />} />

            {/* Analytics */}
            <Route path="/reports" element={<AnalyticsPage domain="overview" />} />
            <Route path="/analytics/sales" element={<AnalyticsPage domain="sales" />} />
            <Route path="/analytics/events" element={<AnalyticsPage domain="events" />} />
            <Route path="/analytics/kitchen" element={<AnalyticsPage domain="kitchen" />} />
            <Route path="/analytics/inventory" element={<AnalyticsPage domain="inventory" />} />
            <Route path="/analytics/finance" element={<AnalyticsPage domain="finance" />} />

            {/* Administration */}
            <Route path="/admin/documents" element={<DocumentsPage />} />
            <Route path="/admin/compliance" element={<CompliancePage />} />
            <Route path="/admin/activity" element={<ActivityHistoryPage />} />
            <Route path="/admin/recycle-bin" element={<RecycleBinPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
