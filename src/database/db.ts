import Dexie, { type EntityTable } from 'dexie'
import type {
  ActivityLog,
  AppNotification,
  AppSettings,
  AttendanceRecord,
  Branch,
  CateringContract,
  CateringEvent,
  CateringOrder,
  CateringPackage,
  CommunicationRecord,
  ComplaintRecord,
  ComplianceRecord,
  CorporateContract,
  Customer,
  CustomMenu,
  DietaryRequirement,
  DispatchRecord,
  DocumentRecord,
  Employee,
  Enquiry,
  Equipment,
  EquipmentRental,
  EquipmentReservation,
  ExpenseRecord,
  FeedbackRecord,
  FoodCategory,
  GoodsReceipt,
  InventoryItem,
  Invoice,
  JournalEntry,
  Kitchen,
  LeaveRecord,
  LedgerAccount,
  MealConsumptionRecord,
  MenuItem,
  Organization,
  PaymentRecord,
  PayrollRecord,
  ProductionBatch,
  ProductionOrder,
  PurchaseOrder,
  PurchaseRequest,
  QualityChecklist,
  Quotation,
  Recipe,
  RefundRecord,
  SiteVisit,
  StaffAssignment,
  StockMovement,
  TaskItem,
  TastingAppointment,
  TransportSchedule,
  Vehicle,
  Vendor,
  Venue,
  Warehouse,
  WasteRecord,
} from '@/types/domain'

export class LeoCateringDB extends Dexie {
  organizations!: EntityTable<Organization, 'id'>
  branches!: EntityTable<Branch, 'id'>
  kitchens!: EntityTable<Kitchen, 'id'>
  customers!: EntityTable<Customer, 'id'>
  enquiries!: EntityTable<Enquiry, 'id'>
  siteVisits!: EntityTable<SiteVisit, 'id'>
  tastings!: EntityTable<TastingAppointment, 'id'>
  venues!: EntityTable<Venue, 'id'>
  foodCategories!: EntityTable<FoodCategory, 'id'>
  menuItems!: EntityTable<MenuItem, 'id'>
  recipes!: EntityTable<Recipe, 'id'>
  packages!: EntityTable<CateringPackage, 'id'>
  customMenus!: EntityTable<CustomMenu, 'id'>
  dietaryRequirements!: EntityTable<DietaryRequirement, 'id'>
  quotations!: EntityTable<Quotation, 'id'>
  contracts!: EntityTable<CateringContract, 'id'>
  orders!: EntityTable<CateringOrder, 'id'>
  events!: EntityTable<CateringEvent, 'id'>
  productionOrders!: EntityTable<ProductionOrder, 'id'>
  productionBatches!: EntityTable<ProductionBatch, 'id'>
  qualityChecklists!: EntityTable<QualityChecklist, 'id'>
  wasteRecords!: EntityTable<WasteRecord, 'id'>
  warehouses!: EntityTable<Warehouse, 'id'>
  inventoryItems!: EntityTable<InventoryItem, 'id'>
  stockMovements!: EntityTable<StockMovement, 'id'>
  vendors!: EntityTable<Vendor, 'id'>
  purchaseRequests!: EntityTable<PurchaseRequest, 'id'>
  purchaseOrders!: EntityTable<PurchaseOrder, 'id'>
  goodsReceipts!: EntityTable<GoodsReceipt, 'id'>
  equipment!: EntityTable<Equipment, 'id'>
  equipmentReservations!: EntityTable<EquipmentReservation, 'id'>
  equipmentRentals!: EntityTable<EquipmentRental, 'id'>
  vehicles!: EntityTable<Vehicle, 'id'>
  transportSchedules!: EntityTable<TransportSchedule, 'id'>
  dispatches!: EntityTable<DispatchRecord, 'id'>
  employees!: EntityTable<Employee, 'id'>
  staffAssignments!: EntityTable<StaffAssignment, 'id'>
  attendance!: EntityTable<AttendanceRecord, 'id'>
  leaves!: EntityTable<LeaveRecord, 'id'>
  payroll!: EntityTable<PayrollRecord, 'id'>
  corporateContracts!: EntityTable<CorporateContract, 'id'>
  mealConsumption!: EntityTable<MealConsumptionRecord, 'id'>
  invoices!: EntityTable<Invoice, 'id'>
  payments!: EntityTable<PaymentRecord, 'id'>
  refunds!: EntityTable<RefundRecord, 'id'>
  expenses!: EntityTable<ExpenseRecord, 'id'>
  ledgerAccounts!: EntityTable<LedgerAccount, 'id'>
  journalEntries!: EntityTable<JournalEntry, 'id'>
  feedback!: EntityTable<FeedbackRecord, 'id'>
  complaints!: EntityTable<ComplaintRecord, 'id'>
  tasks!: EntityTable<TaskItem, 'id'>
  documents!: EntityTable<DocumentRecord, 'id'>
  compliance!: EntityTable<ComplianceRecord, 'id'>
  communications!: EntityTable<CommunicationRecord, 'id'>
  notifications!: EntityTable<AppNotification, 'id'>
  activityLogs!: EntityTable<ActivityLog, 'id'>
  settings!: EntityTable<AppSettings, 'id'>

  constructor() {
    super('LEOCateringERP_v1')
    this.version(1).stores({
      organizations: 'id, code',
      branches: 'id, code, city, status',
      kitchens: 'id, code, branchId, status',
      customers: 'id, code, name, type, mobile, city, branchId, status, archived',
      enquiries: 'id, code, customerId, status, eventDate, branchId, archived',
      siteVisits: 'id, code, customerId, enquiryId, scheduledDate, status, archived',
      tastings: 'id, code, customerId, tastingDate, status, archived',
      venues: 'id, code, name, category, city, archived',
      foodCategories: 'id, code, name, displayOrder, archived',
      menuItems: 'id, code, name, categoryId, dietType, status, archived',
      recipes: 'id, code, name, menuItemId, status, archived',
      packages: 'id, code, name, category, status, archived',
      customMenus: 'id, code, name, customerId, status, archived',
      dietaryRequirements: 'id, code, eventId, customerId, status, archived',
      quotations: 'id, code, customerId, eventDate, status, branchId, archived',
      contracts: 'id, code, customerId, quotationId, status, archived',
      orders: 'id, code, customerId, eventId, eventDate, status, branchId, archived',
      events: 'id, code, customerId, orderId, startDate, endDate, category, status, branchId, archived',
      productionOrders: 'id, code, eventId, orderId, productionDate, kitchenStation, status, archived',
      productionBatches: 'id, code, productionOrderId, eventId, qualityStatus, dispatchStatus, archived',
      qualityChecklists: 'id, code, eventId, category, reviewDate, status, archived',
      wasteRecords: 'id, code, eventId, category, recordedDate, archived',
      warehouses: 'id, code, branchId, category, archived',
      inventoryItems: 'id, code, name, category, warehouseId, status, archived',
      stockMovements: 'id, code, inventoryItemId, warehouseId, movementType, movementDate, archived',
      vendors: 'id, code, name, category, city, status, archived',
      purchaseRequests: 'id, code, eventId, inventoryItemId, status, archived',
      purchaseOrders: 'id, code, vendorId, orderDate, status, archived',
      goodsReceipts: 'id, code, purchaseOrderId, vendorId, receivedDate, archived',
      equipment: 'id, code, name, category, ownership, warehouseId, status, archived',
      equipmentReservations: 'id, code, equipmentId, eventId, startDate, endDate, status, archived',
      equipmentRentals: 'id, code, vendorId, eventId, paymentStatus, archived',
      vehicles: 'id, code, registrationNo, category, availability, archived',
      transportSchedules: 'id, code, eventId, vehicleId, status, archived',
      dispatches: 'id, code, eventId, orderId, status, archived',
      employees: 'id, code, fullName, designation, department, branchId, status, archived',
      staffAssignments: 'id, code, eventId, employeeId, shiftStart, shiftEnd, status, archived',
      attendance: 'id, code, employeeId, date, status, archived',
      leaves: 'id, code, employeeId, startDate, status, archived',
      payroll: 'id, code, employeeId, period, status, archived',
      corporateContracts: 'id, code, customerId, status, archived',
      mealConsumption: 'id, code, contractId, serviceDate, mealSession, billed, archived',
      invoices: 'id, code, customerId, eventId, orderId, invoiceDate, dueDate, status, branchId, archived',
      payments: 'id, code, customerId, invoiceId, eventId, paymentDate, category, reversed, archived',
      refunds: 'id, code, customerId, eventId, status, archived',
      expenses: 'id, code, eventId, expenseDate, category, branchId, status, archived',
      ledgerAccounts: 'id, code, category, status, archived',
      journalEntries: 'id, code, entryDate, sourceRef, status, archived',
      feedback: 'id, code, customerId, eventId, feedbackDate, status, archived',
      complaints: 'id, code, customerId, eventId, priority, status, archived',
      tasks: 'id, code, eventId, assignedTo, priority, dueDate, status, archived',
      documents: 'id, code, category, fileName, reviewStatus, archived',
      compliance: 'id, code, category, branchId, expiryDate, status, archived',
      communications: 'id, code, customerId, category, channel, status, archived',
      notifications: 'id, code, category, priority, read, dismissed, dedupeKey',
      activityLogs: 'id, code, entityType, timestamp',
      settings: 'id',
    })
  }
}

export const db = new LeoCateringDB()

export const BACKUP_TABLE_NAMES = [
  'organizations',
  'branches',
  'kitchens',
  'customers',
  'enquiries',
  'siteVisits',
  'tastings',
  'venues',
  'foodCategories',
  'menuItems',
  'recipes',
  'packages',
  'customMenus',
  'dietaryRequirements',
  'quotations',
  'contracts',
  'orders',
  'events',
  'productionOrders',
  'productionBatches',
  'qualityChecklists',
  'wasteRecords',
  'warehouses',
  'inventoryItems',
  'stockMovements',
  'vendors',
  'purchaseRequests',
  'purchaseOrders',
  'goodsReceipts',
  'equipment',
  'equipmentReservations',
  'equipmentRentals',
  'vehicles',
  'transportSchedules',
  'dispatches',
  'employees',
  'staffAssignments',
  'attendance',
  'leaves',
  'payroll',
  'corporateContracts',
  'mealConsumption',
  'invoices',
  'payments',
  'refunds',
  'expenses',
  'ledgerAccounts',
  'journalEntries',
  'feedback',
  'complaints',
  'tasks',
  'documents',
  'compliance',
  'communications',
  'notifications',
  'activityLogs',
  'settings',
] as const
