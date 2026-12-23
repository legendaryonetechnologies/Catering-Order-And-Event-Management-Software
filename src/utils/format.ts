import { format, parseISO, isValid } from 'date-fns'

export function formatCurrency(amount: number, currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(safe)
}

export function formatCurrencyExact(amount: number, currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)
}

export function formatNumber(value: number, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe)
}

export function formatDate(dateStr?: string, pattern = 'dd MMM yyyy'): string {
  if (!dateStr) return '—'
  const parsed = parseISO(dateStr)
  if (!isValid(parsed)) return dateStr
  return format(parsed, pattern)
}

export function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—'
  const parsed = parseISO(dateStr)
  if (!isValid(parsed)) return dateStr
  return format(parsed, 'dd MMM yyyy, hh:mm a')
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function round2(n: number): number {
  return Math.round((Number.isFinite(n) ? n : 0) * 100) / 100
}

export function safePercent(numerator: number, denominator: number): number {
  if (!Number.isFinite(denominator) || denominator === 0) return 0
  return round2((numerator / denominator) * 100)
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '')
  const trimmed = str.replace(/\r?\n/g, ' ')
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed.replace(/"/g, '""')}`
  }
  if (trimmed.includes(',') || trimmed.includes('"')) {
    return `"${trimmed.replace(/"/g, '""')}"`
  }
  return trimmed
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'id-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36)
}
