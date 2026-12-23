import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/format'

interface KpiCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  to?: string
  accent?: 'aubergine' | 'orange' | 'olive' | 'amber' | 'rose'
}

const ACCENT_MAP: Record<NonNullable<KpiCardProps['accent']>, string> = {
  aubergine: 'bg-[#44243D]/10 text-[#44243D] dark:bg-[#44243D]/50 dark:text-[#F5E6F2]',
  orange: 'bg-[#C45D28]/10 text-[#C45D28] dark:bg-[#C45D28]/25 dark:text-[#F5A87D]',
  olive: 'bg-[#657747]/15 text-[#4E5E34] dark:bg-[#657747]/30 dark:text-[#C8DBA6]',
  amber: 'bg-[#D69A33]/15 text-[#9B6B16] dark:bg-[#D69A33]/25 dark:text-[#F2C97D]',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
}

export function KpiCard({ title, value, subtitle, icon: Icon, to, accent = 'aubergine' }: KpiCardProps) {
  const inner = (
    <div
      className={cn(
        'group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-all',
        to && 'hover:border-[#C45D28]/50 hover:shadow-sm cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-secondary)] truncate">{title}</p>
          <p className="mt-1.5 text-xl font-bold font-display tabular-nums text-[var(--text-primary)] truncate">
            {value}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] truncate">{subtitle}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2 shrink-0', ACCENT_MAP[accent])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  )

  return to ? <Link to={to}>{inner}</Link> : inner
}
