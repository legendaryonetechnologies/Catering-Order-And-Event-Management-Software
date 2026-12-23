import { cn } from '@/utils/format'

const STATUS_STYLES: Record<string, string> = {
  // Positive / Completed
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  confirmed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  posted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  received: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  present: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  reviewed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  verified: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  accepted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  'accepted internally': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  available: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  good: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  ready: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300',
  converted: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  'converted to po': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',

  // In progress / Warning
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'pending review': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'pending approval': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'partially paid': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'partially received': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'in progress': 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  'service in progress': 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  'in preparation': 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  cooking: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  planning: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  scheduled: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  reserved: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  issued: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  negotiation: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
  'submitted record': 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
  'under review': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'expiring soon': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'renewal due': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  'attention required': 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  'correction required': 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  dispatched: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  'in transit': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  'ready for dispatch': 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  urgent: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  critical: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  vip: 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200',

  // Negative
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  overdue: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  expired: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  lost: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  open: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
  unpaid: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',

  // Neutral
  draft: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
  'new enquiry': 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  new: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  'to do': 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
  vegetarian: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  vegan: 'bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300',
  'non-vegetarian': 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const key = (status ?? '').toLowerCase()
  const style =
    STATUS_STYLES[key] ??
    'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        style,
        className
      )}
    >
      {status}
    </span>
  )
}
