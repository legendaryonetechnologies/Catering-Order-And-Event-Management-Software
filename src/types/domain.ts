export interface BaseEntity {
  id: string
  code: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  archived: boolean
  version?: number
}

export type Language = 'en' | 'ta'
export type ThemeMode = 'light' | 'dark' | 'system'
export type TableDensity = 'compact' | 'comfortable'

export type DemoRole =
  | 'Super Administrator'
  | 'Business Owner'
  | 'Branch Manager'
  | 'Sales Manager'
  | 'Sales Executive'
  | 'Event Manager'
  | 'Catering Coordinator'
  | 'Head Chef'
  | 'Kitchen Supervisor'
  | 'Production Manager'
  | 'Quality Reviewer'
  | 'Inventory Manager'
  | 'Purchase Manager'
  | 'Equipment Manager'
  | 'Transport Coordinator'
  | 'Service Supervisor'
  | 'HR Manager'
  | 'Accountant'
  | 'Billing Executive'
  | 'Customer Demo User'

export type MeasurementUnit = 'g' | 'kg' | 'ml' | 'l' | 'pcs' | 'pkt' | 'box' | 'tray' | 'bag'

export interface Organization extends BaseEntity {
  name: string
  legalName: string
  tagline: string
  logoDataUrl?: string
  address: string
  city: string
  state: string
  pinCode: string
  phone: string
  email: string
  website: string
  gstinDemo: string
  authorizedSignatory: string
  invoiceFooter: string
}

export interface Branch extends BaseEntity {
  name: string
  city: string
  district: string
  address: string
  phone: string
  managerName: string
  kitchenId?: string
  warehouseId?: string
  status: 'Active' | 'Inactive'
}

export interface Kitchen extends BaseEntity {
  name: string
  branchId: string
  capacityMealsPerDay: number
  headChefName: string
  stations: string[]
  status: 'Active' | 'Maintenance'
}

export type CustomerType =
  | 'Individual'
  | 'Family'
  | 'Corporate'
  | 'Educational Institution'
  | 'Hospital'
  | 'Industrial Canteen'
  | 'Wedding Planner'
  | 'Event Organizer'
  | 'Religious Organization'
  | 'Government Institution'
  | 'Other Organization'

export interface Customer extends BaseEntity {
  name: string
  organizationName?: string
  type: CustomerType
  contactPerson: string
  mobile: string
  alternateMobile?: string
  email: string
  address: string
  city: string
  district: string
  state: string
  pinCode: string
  gstin?: string
  foodPreference: 'Vegetarian' | 'Non-Vegetarian' | 'Both' | 'Jain' | 'Custom'
  communicationPreference: 'Phone' | 'WhatsApp Record' | 'Email Draft' | 'In-Person'
  source: string
  assignedExecutive: string
  notes?: string
  status: 'Active' | 'Inactive' | 'VIP'
  branchId: string
}

export type LeadStatus =
  | 'New Enquiry'
  | 'Contacted'
  | 'Requirements Collected'
  | 'Site Visit Scheduled'
  | 'Food Tasting Scheduled'
  | 'Quotation Prepared'
  | 'Quotation Submitted'
  | 'Negotiation'
  | 'Confirmed'
  | 'Lost'

export interface Enquiry extends BaseEntity {
  customerId?: string
  customerName: string
  mobile: string
  email: string
  source: string
  eventCategory: string
  eventDate: string
  venueName: string
  estimatedGuests: number
  mealSessions: string[]
  foodPreference: 'Vegetarian' | 'Non-Vegetarian' | 'Both' | 'Jain'
  estimatedBudget: number
  requiredServices: string[]
  assignedExecutive: string
  followUpDate: string
  status: LeadStatus
  lostReason?: string
  notes?: string
  branchId: string
}

export interface SiteVisit extends BaseEntity {
  customerId: string
  customerName: string
  enquiryId?: string
  venueName: string
  scheduledDate: string
  coordinator: string
  kitchenAvailable: boolean
  waterAvailable: boolean
  electricityAvailable: boolean
  cookingSpaceDetails: string
  diningCapacity: number
  serviceCounterRequirements: string
  equipmentNotes: string
  loadingNotes: string
  observations: string
  followUpAction: string
  status: 'Scheduled' | 'Completed' | 'Rescheduled' | 'Cancelled'
}

export interface TastingAppointment extends BaseEntity {
  customerId: string
  customerName: string
  enquiryId?: string
  quotationId?: string
  tastingDate: string
  timeSlot: string
  location: string
  selectedDishIds: string[]
  participants: number
  assignedChef: string
  estimatedCost: number
  rating?: number
  feedback?: string
  requestedChanges?: string
  status: 'Scheduled' | 'Confirmed' | 'In Progress' | 'Completed' | 'Rescheduled' | 'Cancelled'
}

export interface Venue extends BaseEntity {
  name: string
  category: string
  address: string
  city: string
  district: string
  contactPerson: string
  mobile: string
  guestCapacity: number
  diningCapacity: number
  kitchenAvailable: boolean
  facilities: string[]
  setupRestrictions?: string
  loadingArrangements?: string
  notes?: string
}

export interface FoodCategory extends BaseEntity {
  name: string
  nameTamil: string
  description: string
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export interface MenuItem extends BaseEntity {
  name: string
  nameTamil: string
  categoryId: string
  categoryName: string
  cuisine: string
  dietType: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Egg'
  description: string
  servingSize: number
  servingUnit: MeasurementUnit
  estimatedCost: number
  sellingPrice: number
  recipeId?: string
  prepMinutes: number
  allergens: string[]
  imageUrl?: string
  available: boolean
  status: 'Active' | 'Inactive'
}

export interface RecipeIngredientLine {
  inventoryItemId: string
  itemName: string
  baseQuantity: number
  unit: MeasurementUnit
  unitCost: number
  yieldPercent: number // 100 = no loss
  prepLossPercent: number // 0 = no extra loss
}

export interface Recipe extends BaseEntity {
  name: string
  menuItemId?: string
  cuisine: string
  baseServings: number
  recipeVersion: string
  prepMethod: string
  prepMinutes: number
  cookMinutes: number
  requiredEquipment: string[]
  ingredients: RecipeIngredientLine[]
  estimatedYield: number
  estimatedCost: number
  costPerServing: number
  status: 'Active' | 'Draft' | 'Archived'
}

export interface CateringPackage extends BaseEntity {
  name: string
  category: string
  description: string
  pricingModel: 'Per Person' | 'Fixed Package' | 'Per Meal' | 'Per Item' | 'Custom Quotation'
  menuItemIds: string[]
  minGuests: number
  maxGuests: number
  standardPrice: number
  estimatedCost: number
  includedStaffCount: number
  includedEquipment: string[]
  transportIncluded: boolean
  setupIncluded: boolean
  additionalCharges: number
  imageUrl?: string
  status: 'Active' | 'Inactive'
}

export interface MealSessionPlan {
  id: string
  name: string
  guestCount: number
  startTime: string
  menuItemIds: string[]
  notes?: string
}

export interface CustomMenu extends BaseEntity {
  name: string
  customerId?: string
  customerName?: string
  eventCategory: string
  sessions: MealSessionPlan[]
  dietaryNotes?: string
  totalEstimatedCost: number
  totalSellingPrice: number
  status: 'Draft' | 'Approved' | 'Template'
}

export interface DietaryRequirement extends BaseEntity {
  eventId?: string
  eventName?: string
  customerId?: string
  customerName: string
  category:
    | 'Vegetarian'
    | 'Non-Vegetarian'
    | 'Vegan'
    | 'Jain Food'
    | 'No Onion and Garlic'
    | 'Gluten-Free Request'
    | 'Dairy-Free Request'
    | 'Nut Allergy Declaration'
    | 'Other Customer-Specified Requirement'
  declaredDetails: string
  guestCount: number
  conflictFlagged: boolean
  conflictNotes?: string
  assignedReviewer: string
  reviewConfirmed: boolean
  status: 'Pending Review' | 'Reviewed' | 'Attention Required'
}

export interface QuotationLine {
  id: string
  description: string
  sessionName?: string
  quantity: number
  unit: string
  unitPrice: number
  unitCost: number
  amount: number
}

export interface Quotation extends BaseEntity {
  customerId: string
  customerName: string
  enquiryId?: string
  eventName: string
  eventCategory: string
  eventDate: string
  venueName: string
  guestCount: number
  sessions: MealSessionPlan[]
  packageId?: string
  packageName?: string
  lines: QuotationLine[]
  subtotal: number
  discount: number
  taxRate: number
  taxAmount: number
  grandTotal: number
  estimatedCost: number
  advanceRequired: number
  validUntil: string
  salesExecutive: string
  terms: string
  notes?: string
  status: 'Draft' | 'Submitted Record' | 'Negotiation' | 'Revised' | 'Accepted' | 'Rejected' | 'Expired' | 'Converted'
  convertedOrderId?: string
  convertedEventId?: string
  branchId: string
}

export interface CateringContract extends BaseEntity {
  customerId: string
  customerName: string
  quotationId?: string
  eventId?: string
  title: string
  serviceScope: string
  guestCount: number
  agreedAmount: number
  paymentMilestones: string
  cancellationTerms: string
  guestCountCutoffDate: string
  additionalGuestRate: number
  acceptanceRef?: string
  internalApproval: 'Pending' | 'Approved' | 'Rejected'
  status: 'Draft' | 'Active' | 'Completed' | 'Cancelled'
}

export type OrderStatus =
  | 'Draft'
  | 'Pending Confirmation'
  | 'Confirmed'
  | 'Planning'
  | 'Preparation'
  | 'Ready for Dispatch'
  | 'Dispatched'
  | 'Service In Progress'
  | 'Completed'
  | 'Cancelled'

export interface CateringOrder extends BaseEntity {
  customerId: string
  customerName: string
  quotationId?: string
  contractId?: string
  eventId?: string
  eventName: string
  venueName: string
  eventDate: string
  sessions: MealSessionPlan[]
  plannedGuests: number
  confirmedGuests: number
  actualServedGuests?: number
  serviceType: 'Buffet' | 'Banana Leaf' | 'Table Service' | 'Parcel' | 'Hybrid'
  orderValue: number
  advanceReceived: number
  outstandingAmount: number
  kitchenId: string
  assignedChef: string
  eventManager: string
  status: OrderStatus
  instructions?: string
  branchId: string
}

export type EventStatus =
  | 'Enquiry'
  | 'Tentative'
  | 'Confirmed'
  | 'Planning'
  | 'Preparation In Progress'
  | 'Ready'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'

export interface CateringEvent extends BaseEntity {
  title: string
  customerId: string
  customerName: string
  orderId?: string
  category: string
  startDate: string
  endDate: string
  venueId?: string
  venueName: string
  expectedGuests: number
  confirmedGuests: number
  sessions: MealSessionPlan[]
  eventManager: string
  budget: number
  actualCost: number
  revenue: number
  progressPercent: number
  status: EventStatus
  notes?: string
  branchId: string
}

export interface ProductionOrder extends BaseEntity {
  eventId: string
  eventName: string
  orderId: string
  mealSession: string
  menuItemId: string
  menuItemName: string
  recipeId?: string
  kitchenId: string
  kitchenStation: string
  plannedServings: number
  bufferServings: number
  totalTargetServings: number
  productionDate: string
  startTime: string
  targetReadyTime: string
  assignedChef: string
  status:
    | 'Planned'
    | 'Ingredients Reserved'
    | 'Preparation Pending'
    | 'In Preparation'
    | 'Cooking'
    | 'Quality Review'
    | 'Ready'
    | 'Dispatched'
    | 'Completed'
    | 'Cancelled'
}

export interface ProductionBatch extends BaseEntity {
  productionOrderId: string
  eventId: string
  eventName: string
  dishName: string
  kitchenStation: string
  startTime: string
  completionTime?: string
  plannedQty: number
  actualQty: number
  rejectedQty: number
  allocatedQty: number
  unit: string
  assignedChef: string
  qualityStatus: 'Pending' | 'Under Review' | 'Accepted Internally' | 'Correction Required' | 'Rejected'
  dispatchStatus: 'Not Dispatched' | 'Ready' | 'Partially Dispatched' | 'Dispatched'
}

export interface QualityChecklist extends BaseEntity {
  eventId?: string
  batchId?: string
  referenceName: string
  category:
    | 'Ingredient Receiving Review'
    | 'Storage Condition Review'
    | 'Kitchen Cleaning Checklist'
    | 'Preparation Checklist'
    | 'Equipment Cleaning Checklist'
    | 'Packaging Review'
    | 'Dispatch Review'
    | 'Customer-Specified Dietary Review'
  reviewDate: string
  reviewer: string
  itemsPassed: number
  itemsTotal: number
  observations: string
  correctiveAction?: string
  status: 'Pending' | 'Under Review' | 'Accepted Internally' | 'Correction Required' | 'Rejected'
}

export interface WasteRecord extends BaseEntity {
  eventId?: string
  eventName?: string
  batchId?: string
  itemName: string
  category:
    | 'Preparation Waste'
    | 'Cooking Loss'
    | 'Rejected Batch'
    | 'Packaging Damage'
    | 'Unserved Food'
    | 'Returned Food'
    | 'Expired Inventory'
    | 'Other Recorded Waste'
  plannedQty: number
  producedQty: number
  servedQty: number
  unusedQty: number
  wasteQty: number
  unit: string
  estimatedCost: number
  reason: string
  supervisor: string
  recordedDate: string
}

export interface Warehouse extends BaseEntity {
  name: string
  branchId: string
  category:
    | 'Main Warehouse'
    | 'Dry Goods Store'
    | 'Vegetable Store'
    | 'Cold Storage Register'
    | 'Kitchen Store'
    | 'Equipment Store'
    | 'Packaging Store'
  locationDescription: string
  managerName: string
  capacityNotes?: string
  status: 'Active' | 'Inactive'
}

export interface InventoryItem extends BaseEntity {
  name: string
  category: string
  baseUnit: MeasurementUnit
  purchaseUnit: MeasurementUnit
  conversionFactor: number
  warehouseId: string
  warehouseName: string
  openingStock: number
  currentStock: number
  reservedStock: number
  minimumStock: number
  reorderQty: number
  avgUnitCost: number
  expiryDate?: string
  batchTracked: boolean
  preferredVendorId?: string
  status: 'Active' | 'Inactive'
}

export interface StockMovement extends BaseEntity {
  inventoryItemId: string
  itemName: string
  warehouseId: string
  movementType: 'Receipt' | 'Issue' | 'Reservation' | 'Release' | 'Consumption' | 'Transfer' | 'Adjustment' | 'Waste'
  quantity: number
  unit: MeasurementUnit
  unitCost: number
  referenceType?: string
  referenceId?: string
  movementDate: string
  notes?: string
}

export interface Vendor extends BaseEntity {
  name: string
  companyName: string
  category: string
  contactPerson: string
  mobile: string
  email: string
  address: string
  city: string
  gstin?: string
  paymentTerms: string
  creditLimit: number
  avgDeliveryDays: number
  outstandingBalance: number
  ratingScore: number
  status: 'Active' | 'Inactive'
}

export interface PurchaseRequest extends BaseEntity {
  eventId?: string
  eventName?: string
  inventoryItemId: string
  itemName: string
  requiredQty: number
  availableQty: number
  shortageQty: number
  unit: MeasurementUnit
  requiredDate: string
  estimatedCost: number
  requestedBy: string
  approver?: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Converted to PO'
}

export interface PurchaseOrderLine {
  id: string
  inventoryItemId: string
  itemName: string
  quantity: number
  receivedQty: number
  unit: MeasurementUnit
  unitPrice: number
  discount: number
  taxRate: number
  total: number
}

export interface PurchaseOrder extends BaseEntity {
  vendorId: string
  vendorName: string
  orderDate: string
  expectedDeliveryDate: string
  lines: PurchaseOrderLine[]
  subtotal: number
  discount: number
  taxAmount: number
  totalAmount: number
  paymentTerms: string
  status: 'Draft' | 'Issued' | 'Partially Received' | 'Received' | 'Cancelled'
}

export interface GoodsReceipt extends BaseEntity {
  purchaseOrderId: string
  purchaseOrderCode: string
  vendorId: string
  vendorName: string
  receivedDate: string
  warehouseId: string
  itemsSummary: string
  acceptedQty: number
  rejectedQty: number
  batchNumber?: string
  expiryDate?: string
  qualityStatus: 'Accepted Internally' | 'Correction Required' | 'Rejected'
  receivedBy: string
}

export interface Equipment extends BaseEntity {
  name: string
  category: string
  ownership: 'Owned' | 'Rented'
  totalQty: number
  availableQty: number
  reservedQty: number
  condition: 'Good' | 'Fair' | 'Needs Maintenance' | 'Damaged'
  warehouseId: string
  estimatedValue: number
  rentalRate: number
  nextMaintenanceDate?: string
  status: 'Active' | 'Inactive'
}

export interface EquipmentReservation extends BaseEntity {
  equipmentId: string
  equipmentName: string
  eventId: string
  eventName: string
  quantity: number
  startDate: string
  endDate: string
  status: 'Reserved' | 'Issued' | 'Returned' | 'Damaged' | 'Cancelled'
}

export interface EquipmentRental extends BaseEntity {
  vendorId: string
  vendorName: string
  eventId: string
  eventName: string
  equipmentName: string
  quantity: number
  startDate: string
  returnDueDate: string
  actualReturnDate?: string
  rentalCharge: number
  securityDeposit: number
  damageCharge: number
  deliveryStatus: 'Pending' | 'Delivered' | 'Returned'
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid'
}

export interface Vehicle extends BaseEntity {
  registrationNo: string
  category: string
  ownership: 'Owned' | 'Third-Party Rental'
  assignedDriver: string
  capacityKg: number
  availability: 'Available' | 'Scheduled' | 'In Transit' | 'Maintenance'
  status: 'Active' | 'Inactive'
}

export interface TransportSchedule extends BaseEntity {
  eventId: string
  eventName: string
  vehicleId: string
  vehicleReg: string
  driverName: string
  pickupLocation: string
  destination: string
  plannedDispatchTime: string
  plannedArrivalTime: string
  foodLoadSummary: string
  equipmentLoadSummary: string
  tripCharge: number
  status: 'Scheduled' | 'Loaded' | 'In Transit' | 'Arrived' | 'Completed' | 'Cancelled'
}

export interface DispatchRecord extends BaseEntity {
  eventId: string
  eventName: string
  orderId: string
  mealSession: string
  batchIds: string[]
  totalQuantity: number
  packagingDetails: string
  vehicleId: string
  vehicleReg: string
  driverName: string
  supervisor: string
  plannedDispatchTime: string
  actualDispatchTime?: string
  plannedDeliveryTime: string
  actualDeliveryTime?: string
  receiverRef?: string
  status:
    | 'Preparing'
    | 'Ready for Dispatch'
    | 'Loaded'
    | 'Dispatched'
    | 'Arrived'
    | 'Delivered'
    | 'Partially Delivered'
    | 'Returned'
    | 'Cancelled'
}

export interface Employee extends BaseEntity {
  fullName: string
  designation: string
  department: string
  branchId: string
  mobile: string
  email: string
  joiningDate: string
  employmentType: 'Full-Time' | 'Part-Time' | 'Temporary' | 'Daily Wage' | 'Contract' | 'Event-Based'
  skills: string[]
  specialization?: string
  kitchenStation?: string
  dailyWage: number
  hourlyCost: number
  availability: 'Available' | 'Assigned' | 'On Leave'
  status: 'Active' | 'Inactive'
}

export interface StaffAssignment extends BaseEntity {
  eventId: string
  eventName: string
  mealSession: string
  employeeId: string
  employeeName: string
  role: string
  shiftStart: string
  shiftEnd: string
  supervisor: string
  wageAmount: number
  attendanceStatus: 'Scheduled' | 'Present' | 'Absent' | 'Replaced'
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled'
}

export interface AttendanceRecord extends BaseEntity {
  employeeId: string
  employeeName: string
  eventId?: string
  date: string
  checkIn: string
  checkOut: string
  breakMinutes: number
  approvedHours: number
  status: 'Present' | 'Late' | 'Half Day' | 'Absent' | 'Leave'
  approver: string
}

export interface LeaveRecord extends BaseEntity {
  employeeId: string
  employeeName: string
  leaveType: 'Casual' | 'Sick' | 'Earned' | 'Unpaid'
  startDate: string
  endDate: string
  days: number
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

export interface PayrollRecord extends BaseEntity {
  employeeId: string
  employeeName: string
  period: string
  wageType: string
  basicAmount: number
  workingDays: number
  approvedHours: number
  overtimeAmount: number
  allowances: number
  deductions: number
  grossAmount: number
  netAmount: number
  paymentDate?: string
  paymentRef?: string
  status: 'Draft' | 'Approved' | 'Paid'
}

export interface CorporateContract extends BaseEntity {
  customerId: string
  customerName: string
  serviceLocation: string
  startDate: string
  endDate: string
  mealSessions: string[]
  contractedDailyMeals: number
  minCommittedMeals: number
  pricePerMeal: number
  billingFrequency: 'Weekly' | 'Bi-Weekly' | 'Monthly'
  paymentTerms: string
  coordinator: string
  status: 'Active' | 'Renewal Due' | 'Expired' | 'Draft'
}

export interface MealConsumptionRecord extends BaseEntity {
  contractId: string
  customerName: string
  serviceDate: string
  mealSession: string
  plannedMeals: number
  preparedMeals: number
  servedMeals: number
  billableMeals: number
  unitPrice: number
  totalAmount: number
  billed: boolean
}

export interface InvoiceLine {
  id: string
  description: string
  quantity: number
  unit: string
  unitRate: number
  amount: number
}

export interface Invoice extends BaseEntity {
  customerId: string
  customerName: string
  billingAddress: string
  gstin?: string
  eventId?: string
  eventName?: string
  orderId?: string
  invoiceDate: string
  dueDate: string
  lines: InvoiceLine[]
  subtotal: number
  discount: number
  taxRate: number
  taxAmount: number
  totalAmount: number
  advanceAdjusted: number
  paidAmount: number
  outstandingBalance: number
  status: 'Draft' | 'Issued' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Cancelled'
  notes?: string
  branchId: string
}

export interface PaymentRecord extends BaseEntity {
  customerId: string
  customerName: string
  eventId?: string
  orderId?: string
  invoiceId?: string
  invoiceCode?: string
  paymentDate: string
  amount: number
  allocatedAmount: number
  method: 'Cash' | 'UPI' | 'NEFT' | 'RTGS' | 'IMPS' | 'Bank Transfer' | 'Cheque' | 'Other'
  transactionRef: string
  category:
    | 'Booking Advance'
    | 'Intermediate Payment'
    | 'Final Payment'
    | 'Corporate Monthly Payment'
    | 'Unallocated Customer Advance'
  notes?: string
  reversed: boolean
}

export interface RefundRecord extends BaseEntity {
  customerId: string
  customerName: string
  eventId?: string
  orderId?: string
  cancellationDate: string
  reason: string
  originalAmount: number
  amountReceived: number
  cancellationCharge: number
  refundAmount: number
  paymentRef?: string
  approver: string
  type: 'Refund' | 'Credit Note'
  status: 'Requested' | 'Approved' | 'Processed' | 'Rejected'
}

export interface ExpenseRecord extends BaseEntity {
  expenseDate: string
  eventId?: string
  eventName?: string
  orderId?: string
  branchId: string
  category: string
  vendorName?: string
  amount: number
  method: string
  submittedBy: string
  approver?: string
  notes?: string
  status: 'Draft' | 'Pending Approval' | 'Posted' | 'Rejected'
}

export interface LedgerAccount extends BaseEntity {
  accountName: string
  category: 'Assets' | 'Liabilities' | 'Equity' | 'Income' | 'Expenses'
  subCategory: string
  balance: number
  status: 'Active' | 'Inactive'
}

export interface JournalLine {
  accountId: string
  accountName: string
  debit: number
  credit: number
}

export interface JournalEntry extends BaseEntity {
  entryDate: string
  financialYear: string
  narration: string
  relatedEventId?: string
  sourceRef?: string
  lines: JournalLine[]
  totalDebit: number
  totalCredit: number
  status: 'Draft' | 'Posted' | 'Reversed'
}

export interface FeedbackRecord extends BaseEntity {
  customerId: string
  customerName: string
  eventId: string
  eventName: string
  feedbackDate: string
  tasteRating: number
  qualityRating: number
  serviceRating: number
  timingRating: number
  overallRating: number
  comments: string
  suggestions?: string
  status: 'New' | 'Reviewed' | 'Closed'
}

export interface ComplaintRecord extends BaseEntity {
  customerId: string
  customerName: string
  eventId?: string
  eventName?: string
  category: string
  description: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  assignedManager: string
  resolutionAction?: string
  targetDate: string
  resolvedDate?: string
  status: 'Open' | 'Investigating' | 'Resolved' | 'Closed'
}

export interface TaskItem extends BaseEntity {
  title: string
  eventId?: string
  eventName?: string
  department: string
  assignedTo: string
  priority: 'Low' | 'Medium' | 'High' | 'Urgent'
  startDate: string
  dueDate: string
  status: 'To Do' | 'In Progress' | 'Waiting for Material' | 'Blocked' | 'Under Review' | 'Completed' | 'Cancelled'
  notes?: string
}

export interface DocumentRecord extends BaseEntity {
  fileName: string
  category: string
  description: string
  relatedEntity?: string
  fileType: string
  fileSize: number
  uploadedBy: string
  uploadDate: string
  expiryDate?: string
  reviewStatus: 'Pending' | 'Verified' | 'Expired'
  blobData?: Blob
}

export interface ComplianceRecord extends BaseEntity {
  category: string
  branchId: string
  referenceNo: string
  authority: string
  effectiveDate: string
  expiryDate: string
  renewalDate: string
  responsiblePerson: string
  notes?: string
  status: 'Active' | 'Expiring Soon' | 'Renewal Due' | 'Expired'
}

export interface CommunicationRecord extends BaseEntity {
  customerId: string
  customerName: string
  category: string
  channel: 'Email Draft' | 'WhatsApp Draft' | 'SMS Draft'
  language: 'en' | 'ta'
  messageBody: string
  followUpDate?: string
  status: 'Draft Created' | 'Copied' | 'Manually Recorded' | 'Simulated'
}

export interface AppNotification extends BaseEntity {
  category: string
  title: string
  description: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  read: boolean
  dismissed: boolean
  targetRoute: string
  dedupeKey: string
}

export interface ActivityLog extends BaseEntity {
  actor: string
  role: string
  action: string
  entityType: string
  entityName: string
  details: string
  timestamp: string
}

export interface AppSettings {
  id: 'default'
  currency: string
  financialYear: string
  defaultTaxRate: number
  defaultProductionBufferPercent: number
  defaultOverheadPercent: number
  guestCountCutoffDays: number
  bookingAdvancePercent: number
  reminderDaysAhead: number
  staffPer100Guests: number
  updatedAt: string
}
