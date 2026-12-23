import { describe, expect, it } from 'vitest'
import {
  calculateCostingSummary,
  calculateQuotationTotals,
  calculateRecipeRequirements,
  convertUnit,
  detectEquipmentConflict,
  detectStaffConflict,
  detectVehicleConflict,
  validateJournalEntry,
  validatePaymentAllocation,
  validateRefundLimit,
  validateStockConsumption,
  validateStockReservation,
} from '@/services/domain'
import { resolveActiveNavPath } from '@/config/navigation'
import { validateBackupPayload } from '@/database/backup'
import { sanitizeCsvCell } from '@/utils/format'
import type { InventoryItem, Recipe } from '@/types/domain'

const baseMeta = {
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdBy: 'test',
  updatedBy: 'test',
  archived: false,
}

describe('Unit conversion', () => {
  it('converts compatible weight units', () => {
    const res = convertUnit(1.5, 'kg', 'g')
    expect(res).toEqual({ ok: true, value: 1500 })
  })

  it('converts compatible volume units', () => {
    const res = convertUnit(250, 'ml', 'l')
    expect(res).toEqual({ ok: true, value: 0.25 })
  })

  it('refuses blind weight-to-volume conversion without explicit factor', () => {
    const res = convertUnit(1, 'kg', 'l')
    expect(res.ok).toBe(false)
  })
})

describe('Recipe scaling & shortage detection', () => {
  it('scales recipe accurately and detects shortage', () => {
    const recipe: Recipe = {
      ...baseMeta,
      id: 'rcp-1',
      code: 'RCP-0001',
      name: 'Ponni Rice',
      cuisine: 'South Indian',
      baseServings: 10,
      recipeVersion: 'v1',
      prepMethod: 'Steam',
      prepMinutes: 10,
      cookMinutes: 20,
      requiredEquipment: [],
      estimatedYield: 10,
      estimatedCost: 150,
      costPerServing: 15,
      status: 'Active',
      ingredients: [
        {
          inventoryItemId: 'inv-rice',
          itemName: 'Ponni Rice',
          baseQuantity: 1.5,
          unit: 'kg',
          unitCost: 60,
          yieldPercent: 100,
          prepLossPercent: 0,
        },
      ],
    }
    const invMap = new Map<string, InventoryItem>([
      [
        'inv-rice',
        {
          ...baseMeta,
          id: 'inv-rice',
          code: 'INV-0001',
          name: 'Ponni Rice',
          category: 'Rice',
          baseUnit: 'kg',
          purchaseUnit: 'kg',
          conversionFactor: 1,
          warehouseId: 'wh-1',
          warehouseName: 'Main',
          openingStock: 50,
          currentStock: 50,
          reservedStock: 10,
          minimumStock: 20,
          reorderQty: 50,
          avgUnitCost: 60,
          batchTracked: false,
          status: 'Active',
        },
      ],
    ])
    const reqs = calculateRecipeRequirements(recipe, 500, invMap, 0)
    expect(reqs[0].baseRequiredQty).toBe(75) // 1.5 * 500 / 10 = 75
    expect(reqs[0].availableQty).toBe(40) // 50 - 10 = 40
    expect(reqs[0].shortageQty).toBe(35) // 75 - 40 = 35
  })
})

describe('Costing & quotation math', () => {
  it('handles zero denominator safely', () => {
    const res = calculateCostingSummary({
      ingredientCost: 100,
      fuelCost: 0,
      kitchenLabourCost: 0,
      serviceStaffCost: 0,
      equipmentCost: 0,
      transportCost: 0,
      packagingCost: 0,
      setupCost: 0,
      otherDirectCost: 0,
      overheadPercent: 10,
      sellingValueExTax: 0,
    })
    expect(res.totalEstimatedCost).toBe(110)
    expect(res.contributionMarginPercent).toBe(0)
  })

  it('computes quotation totals with discount, tax, and advance', () => {
    const q = calculateQuotationTotals([100000], 10000, 5, 30)
    expect(q.subtotal).toBe(100000)
    expect(q.taxable).toBe(90000)
    expect(q.taxAmount).toBe(4500)
    expect(q.grandTotal).toBe(94500)
    expect(q.advanceRequired).toBe(28350)
  })
})

describe('Inventory safeguards', () => {
  it('prevents reservation beyond available stock', () => {
    expect(validateStockReservation(50, 40, 15).ok).toBe(false)
    expect(validateStockReservation(50, 40, 10).ok).toBe(true)
  })

  it('prevents negative stock consumption', () => {
    expect(validateStockConsumption(20, 25).ok).toBe(false)
    expect(validateStockConsumption(20, 20)).toEqual({ ok: true, remainingStock: 0 })
  })
})

describe('Finance & accounting validation', () => {
  it('enforces payment allocation limits', () => {
    expect(validatePaymentAllocation(1000, 1200, 2000).ok).toBe(false)
    expect(validatePaymentAllocation(1000, 900, 500).ok).toBe(false)
    expect(validatePaymentAllocation(1000, 500, 500).ok).toBe(true)
  })

  it('enforces refund limit', () => {
    expect(validateRefundLimit(30000, 5000, 26000).ok).toBe(false)
    expect(validateRefundLimit(30000, 5000, 25000).ok).toBe(true)
  })

  it('requires balanced journal entries', () => {
    expect(
      validateJournalEntry([
        { accountId: 'a', accountName: 'Cash', debit: 1000, credit: 0 },
        { accountId: 'b', accountName: 'Revenue', debit: 0, credit: 900 },
      ]).ok
    ).toBe(false)

    expect(
      validateJournalEntry([
        { accountId: 'a', accountName: 'Cash', debit: 1000, credit: 0 },
        { accountId: 'b', accountName: 'Revenue', debit: 0, credit: 1000 },
      ]).ok
    ).toBe(true)
  })
})

describe('Scheduling conflict detection', () => {
  it('detects overlapping staff assignments', () => {
    const conflict = detectStaffConflict(
      [
        {
          ...baseMeta,
          id: 'sa-1',
          code: 'SA-1',
          eventId: 'ev-1',
          eventName: 'Event 1',
          mealSession: 'Lunch',
          employeeId: 'emp-1',
          employeeName: 'Chef A',
          role: 'Head Chef',
          shiftStart: '2026-12-25T08:00:00',
          shiftEnd: '2026-12-25T16:00:00',
          supervisor: 'Mgr',
          wageAmount: 1500,
          attendanceStatus: 'Scheduled',
          status: 'Confirmed',
        },
      ],
      'emp-1',
      '2026-12-25T14:00:00',
      '2026-12-25T20:00:00'
    )
    expect(conflict).toBeDefined()
  })

  it('detects equipment over-allocation', () => {
    const res = detectEquipmentConflict(
      10,
      [
        {
          ...baseMeta,
          id: 'er-1',
          code: 'ER-1',
          equipmentId: 'eq-1',
          equipmentName: 'Chafing Dish',
          eventId: 'ev-1',
          eventName: 'Event 1',
          quantity: 7,
          startDate: '2026-12-25',
          endDate: '2026-12-26',
          status: 'Reserved',
        },
      ],
      'eq-1',
      '2026-12-25',
      '2026-12-26',
      5
    )
    expect(res.conflict).toBe(true)
    expect(res.availableDuringWindow).toBe(3)
  })

  it('detects overlapping vehicle schedule', () => {
    const conflict = detectVehicleConflict(
      [
        {
          ...baseMeta,
          id: 'ts-1',
          code: 'TS-1',
          eventId: 'ev-1',
          eventName: 'Event 1',
          vehicleId: 'v-1',
          vehicleReg: 'TN 36 AB 1234',
          driverName: 'Driver',
          pickupLocation: 'HQ',
          destination: 'Hall',
          plannedDispatchTime: '2026-12-25T09:00:00',
          plannedArrivalTime: '2026-12-25T12:00:00',
          foodLoadSummary: '',
          equipmentLoadSummary: '',
          tripCharge: 2000,
          status: 'Scheduled',
        },
      ],
      'v-1',
      '2026-12-25T11:00:00',
      '2026-12-25T14:00:00'
    )
    expect(conflict).toBeDefined()
  })
})

describe('Navigation, CSV security & backup validation', () => {
  it('resolves most specific single active sidebar path', () => {
    expect(resolveActiveNavPath('/')).toBe('/')
    expect(resolveActiveNavPath('/customers/corporate')).toBe('/customers/corporate')
    expect(resolveActiveNavPath('/sales/quotations')).toBe('/sales/quotations')
    expect(resolveActiveNavPath('/leads/follow-ups')).toBe('/leads/follow-ups')
  })

  it('sanitizes CSV formula injection payloads', () => {
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(sanitizeCsvCell('+cmd|calc')).toBe("'+cmd|calc")
  })

  it('rejects malformed backups and accepts valid v1 backups', () => {
    expect(validateBackupPayload(null).ok).toBe(false)
    expect(validateBackupPayload({ schemaVersion: 99, tables: {} }).ok).toBe(false)
    expect(
      validateBackupPayload({
        appName: 'LEO Catering ERP',
        schemaVersion: 1,
        exportedAt: '2026-12-23T00:00:00Z',
        tables: { customers: [] },
      }).ok
    ).toBe(true)
  })
})
