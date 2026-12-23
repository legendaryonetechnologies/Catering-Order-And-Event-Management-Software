import type {
  DemoRole,
  InventoryItem,
  JournalLine,
  MeasurementUnit,
  Recipe,
  StaffAssignment,
  EquipmentReservation,
  TransportSchedule,
} from '@/types/domain'
import { round2, safePercent } from '@/utils/format'

const WEIGHT_TO_GRAMS: Partial<Record<MeasurementUnit, number>> = {
  g: 1,
  kg: 1000,
}

const VOLUME_TO_ML: Partial<Record<MeasurementUnit, number>> = {
  ml: 1,
  l: 1000,
}

/**
 * Converts compatible units only. Refuses weight-to-volume conversions
 * unless an explicit item-specific conversion factor is provided.
 */
export function convertUnit(
  quantity: number,
  from: MeasurementUnit,
  to: MeasurementUnit,
  explicitFactor?: number
): { ok: true; value: number } | { ok: false; error: string } {
  if (from === to) return { ok: true, value: quantity }

  if (WEIGHT_TO_GRAMS[from] && WEIGHT_TO_GRAMS[to]) {
    const grams = quantity * WEIGHT_TO_GRAMS[from]!
    return { ok: true, value: grams / WEIGHT_TO_GRAMS[to]! }
  }

  if (VOLUME_TO_ML[from] && VOLUME_TO_ML[to]) {
    const ml = quantity * VOLUME_TO_ML[from]!
    return { ok: true, value: ml / VOLUME_TO_ML[to]! }
  }

  if (explicitFactor && explicitFactor > 0) {
    return { ok: true, value: quantity * explicitFactor }
  }

  return {
    ok: false,
    error: `Cannot convert ${from} to ${to} without an explicit item-specific conversion factor.`,
  }
}

export interface ScaledIngredientRequirement {
  inventoryItemId: string
  itemName: string
  unit: MeasurementUnit
  baseRequiredQty: number
  adjustedRequiredQty: number
  availableQty: number
  reservedQty: number
  shortageQty: number
  estimatedUnitCost: number
  estimatedTotalCost: number
  suggestedProcurementQty: number
}

/**
 * Scales recipe ingredients to target servings.
 * Applies bufferPercent and prepLoss/yield adjustment ONCE each:
 *   baseReq = baseQty * targetServings / baseServings
 *   withBuffer = baseReq * (1 + bufferPercent / 100)
 *   adjusted = withBuffer * (1 + prepLossPercent / 100) / (yieldPercent / 100)
 */
export function calculateRecipeRequirements(
  recipe: Recipe,
  targetServings: number,
  inventoryMap: Map<string, InventoryItem>,
  bufferPercent = 0
): ScaledIngredientRequirement[] {
  if (recipe.baseServings <= 0 || targetServings <= 0) return []
  const safeBuffer = Math.max(0, bufferPercent)

  return recipe.ingredients.map((line) => {
    const baseReq = (line.baseQuantity * targetServings) / recipe.baseServings
    const withBuffer = baseReq * (1 + safeBuffer / 100)
    const yieldRatio = line.yieldPercent > 0 ? line.yieldPercent / 100 : 1
    const lossMultiplier = 1 + Math.max(0, line.prepLossPercent) / 100
    const adjustedReq = round2((withBuffer * lossMultiplier) / yieldRatio)

    const inv = inventoryMap.get(line.inventoryItemId)
    const currentStock = inv ? Math.max(0, inv.currentStock) : 0
    const reservedStock = inv ? Math.max(0, inv.reservedStock) : 0
    const isExpired =
      inv?.expiryDate ? new Date(inv.expiryDate).getTime() < Date.now() - 86400000 : false
    const eligibleAvailable = isExpired ? 0 : Math.max(0, round2(currentStock - reservedStock))

    const shortageQty = Math.max(0, round2(adjustedReq - eligibleAvailable))
    const unitCost = inv ? inv.avgUnitCost : line.unitCost
    const totalCost = round2(adjustedReq * unitCost)

    return {
      inventoryItemId: line.inventoryItemId,
      itemName: line.itemName,
      unit: line.unit,
      baseRequiredQty: round2(baseReq),
      adjustedRequiredQty: adjustedReq,
      availableQty: eligibleAvailable,
      reservedQty: reservedStock,
      shortageQty,
      estimatedUnitCost: round2(unitCost),
      estimatedTotalCost: totalCost,
      suggestedProcurementQty: shortageQty > 0 ? Math.ceil(shortageQty) : 0,
    }
  })
}

export function calculateCostingSummary(params: {
  ingredientCost: number
  fuelCost: number
  kitchenLabourCost: number
  serviceStaffCost: number
  equipmentCost: number
  transportCost: number
  packagingCost: number
  setupCost: number
  otherDirectCost: number
  overheadPercent: number
  sellingValueExTax: number
}) {
  const directCost = round2(
    params.ingredientCost +
      params.fuelCost +
      params.kitchenLabourCost +
      params.serviceStaffCost +
      params.equipmentCost +
      params.transportCost +
      params.packagingCost +
      params.setupCost +
      params.otherDirectCost
  )
  const overheadCost = round2((directCost * Math.max(0, params.overheadPercent)) / 100)
  const totalEstimatedCost = round2(directCost + overheadCost)
  const estimatedContribution = round2(params.sellingValueExTax - totalEstimatedCost)
  const contributionMarginPercent = safePercent(estimatedContribution, params.sellingValueExTax)

  return {
    directCost,
    overheadCost,
    totalEstimatedCost,
    estimatedContribution,
    contributionMarginPercent,
  }
}

export function calculateQuotationTotals(
  lineAmounts: number[],
  discount: number,
  taxRate: number,
  advancePercent = 30
) {
  const subtotal = round2(lineAmounts.reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0))
  const safeDiscount = Math.min(Math.max(0, discount), subtotal)
  const taxable = round2(subtotal - safeDiscount)
  const taxAmount = round2((taxable * Math.max(0, taxRate)) / 100)
  const grandTotal = round2(taxable + taxAmount)
  const advanceRequired = round2((grandTotal * Math.max(0, Math.min(100, advancePercent))) / 100)
  return { subtotal, discount: safeDiscount, taxable, taxAmount, grandTotal, advanceRequired }
}

export function validateStockReservation(
  currentStock: number,
  alreadyReserved: number,
  requestedQty: number,
  expiryDate?: string
): { ok: true; remainingAvailable: number } | { ok: false; error: string } {
  if (requestedQty <= 0) {
    return { ok: false, error: 'Reservation quantity must be greater than zero.' }
  }
  if (expiryDate && new Date(expiryDate).getTime() < Date.now() - 86400000) {
    return { ok: false, error: 'Expired stock cannot be reserved for production.' }
  }
  const available = round2(Math.max(0, currentStock - alreadyReserved))
  if (requestedQty > available) {
    return {
      ok: false,
      error: `Insufficient available stock. Available: ${available}, requested: ${requestedQty}.`,
    }
  }
  return { ok: true, remainingAvailable: round2(available - requestedQty) }
}

export function validateStockConsumption(
  currentStock: number,
  consumeQty: number
): { ok: true; remainingStock: number } | { ok: false; error: string } {
  if (consumeQty <= 0) {
    return { ok: false, error: 'Consumption quantity must be greater than zero.' }
  }
  if (consumeQty > currentStock) {
    return {
      ok: false,
      error: `Negative stock prevented. Current stock: ${currentStock}, consumption: ${consumeQty}.`,
    }
  }
  return { ok: true, remainingStock: round2(currentStock - consumeQty) }
}

export function validatePaymentAllocation(
  paymentAmount: number,
  allocatedAmount: number,
  invoiceOutstanding: number
): { ok: true } | { ok: false; error: string } {
  if (allocatedAmount <= 0) {
    return { ok: false, error: 'Allocation amount must be positive.' }
  }
  if (allocatedAmount > paymentAmount) {
    return { ok: false, error: 'Allocation cannot exceed the received payment amount.' }
  }
  if (allocatedAmount > invoiceOutstanding) {
    return { ok: false, error: 'Allocation cannot exceed the invoice outstanding balance.' }
  }
  return { ok: true }
}

export function validateRefundLimit(
  amountReceived: number,
  cancellationCharge: number,
  refundAmount: number
): { ok: true } | { ok: false; error: string } {
  const maxEligible = round2(Math.max(0, amountReceived - Math.max(0, cancellationCharge)))
  if (refundAmount < 0) {
    return { ok: false, error: 'Refund amount cannot be negative.' }
  }
  if (refundAmount > maxEligible) {
    return {
      ok: false,
      error: `Refund exceeds eligible amount received (${maxEligible}).`,
    }
  }
  return { ok: true }
}

export function validateJournalEntry(lines: JournalLine[]): {
  ok: boolean
  totalDebit: number
  totalCredit: number
  error?: string
} {
  if (lines.length < 2) {
    return {
      ok: false,
      totalDebit: 0,
      totalCredit: 0,
      error: 'A journal entry requires at least two lines.',
    }
  }
  let totalDebit = 0
  let totalCredit = 0
  for (const line of lines) {
    if (!line.accountId) {
      return { ok: false, totalDebit: 0, totalCredit: 0, error: 'Every line must reference a valid account.' }
    }
    if (line.debit < 0 || line.credit < 0) {
      return { ok: false, totalDebit: 0, totalCredit: 0, error: 'Debit and credit values cannot be negative.' }
    }
    totalDebit = round2(totalDebit + line.debit)
    totalCredit = round2(totalCredit + line.credit)
  }
  if (totalDebit === 0 || totalDebit !== totalCredit) {
    return {
      ok: false,
      totalDebit,
      totalCredit,
      error: `Journal entry is unbalanced. Total Debit (${totalDebit}) must equal Total Credit (${totalCredit}).`,
    }
  }
  return { ok: true, totalDebit, totalCredit }
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  const s1 = new Date(aStart).getTime()
  const e1 = new Date(aEnd).getTime()
  const s2 = new Date(bStart).getTime()
  const e2 = new Date(bEnd).getTime()
  if ([s1, e1, s2, e2].some((v) => Number.isNaN(v))) return false
  return s1 < e2 && s2 < e1
}

export function detectStaffConflict(
  existing: StaffAssignment[],
  employeeId: string,
  shiftStart: string,
  shiftEnd: string,
  ignoreId?: string
): StaffAssignment | undefined {
  return existing.find(
    (a) =>
      !a.archived &&
      a.status !== 'Cancelled' &&
      a.id !== ignoreId &&
      a.employeeId === employeeId &&
      rangesOverlap(a.shiftStart, a.shiftEnd, shiftStart, shiftEnd)
  )
}

export function detectEquipmentConflict(
  totalQty: number,
  existingReservations: EquipmentReservation[],
  equipmentId: string,
  startDate: string,
  endDate: string,
  requestedQty: number,
  ignoreId?: string
): { conflict: boolean; reservedDuringWindow: number; availableDuringWindow: number } {
  const reservedDuringWindow = existingReservations
    .filter(
      (r) =>
        !r.archived &&
        r.status !== 'Returned' &&
        r.status !== 'Cancelled' &&
        r.id !== ignoreId &&
        r.equipmentId === equipmentId &&
        rangesOverlap(r.startDate, r.endDate, startDate, endDate)
    )
    .reduce((sum, r) => sum + r.quantity, 0)
  const availableDuringWindow = Math.max(0, totalQty - reservedDuringWindow)
  return {
    conflict: requestedQty > availableDuringWindow,
    reservedDuringWindow,
    availableDuringWindow,
  }
}

export function detectVehicleConflict(
  existing: TransportSchedule[],
  vehicleId: string,
  plannedDispatch: string,
  plannedArrival: string,
  ignoreId?: string
): TransportSchedule | undefined {
  return existing.find(
    (t) =>
      !t.archived &&
      t.status !== 'Cancelled' &&
      t.status !== 'Completed' &&
      t.id !== ignoreId &&
      t.vehicleId === vehicleId &&
      rangesOverlap(t.plannedDispatchTime, t.plannedArrivalTime, plannedDispatch, plannedArrival)
  )
}

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'archive'
  | 'approve'
  | 'export'
  | 'settings'

const FULL_ADMIN_ROLES: DemoRole[] = ['Super Administrator', 'Business Owner', 'Branch Manager']

export function hasRolePermission(role: DemoRole, module: string, action: PermissionAction): boolean {
  if (FULL_ADMIN_ROLES.includes(role)) return true
  if (role === 'Customer Demo User') {
    return module === 'customer-portal' || (module === 'dashboard' && action === 'view')
  }
  if (action === 'settings') return false
  if (role === 'Accountant' || role === 'Billing Executive') {
    if (['finance', 'billing', 'accounting', 'profitability', 'reports', 'dashboard', 'customers'].includes(module)) {
      return action !== 'archive'
    }
    return action === 'view'
  }
  if (role === 'Head Chef' || role === 'Kitchen Supervisor' || role === 'Production Manager' || role === 'Quality Reviewer') {
    if (['kitchen', 'production', 'recipes', 'menus', 'inventory', 'waste', 'quality', 'dashboard'].includes(module)) {
      return action !== 'archive'
    }
    return action === 'view'
  }
  if (role === 'Inventory Manager' || role === 'Purchase Manager') {
    if (['inventory', 'procurement', 'vendors', 'warehouses', 'kitchen', 'dashboard', 'reports'].includes(module)) {
      return action !== 'archive'
    }
    return action === 'view'
  }
  if (role === 'Sales Manager' || role === 'Sales Executive') {
    if (['customers', 'leads', 'enquiries', 'quotations', 'menus', 'packages', 'tastings', 'site-visits', 'dashboard', 'reports'].includes(module)) {
      return true
    }
    return action === 'view'
  }
  if (role === 'Event Manager' || role === 'Catering Coordinator') {
    if (['events', 'orders', 'calendar', 'customers', 'venues', 'equipment', 'transport', 'staff', 'tasks', 'dashboard'].includes(module)) {
      return true
    }
    return action === 'view'
  }
  return action === 'view' || action === 'create' || action === 'edit'
}
