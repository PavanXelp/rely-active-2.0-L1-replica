import type { BillStatus } from './types/billing'

export const inr = (n: number) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const day = (value: string | null) =>
  value
    ? new Date(value.length === 10 ? `${value}T00:00:00` : value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ''

/** The days a bill covers; a bill for one ticket covers a single day. */
export const billPeriod = (startDate: string, endDate: string) =>
  day(startDate) === day(endDate) ? day(startDate) : `${day(startDate)} – ${day(endDate)}`

const STATUS: Partial<Record<BillStatus, { label: string; className: string }>> = {
  PENDING: { label: 'Due', className: 'bg-amber-500/10 text-amber-700' },
  OVERDUE: { label: 'Overdue', className: 'bg-rose-500/10 text-rose-600' },
  PARTIALLY_PAID: { label: 'Part paid', className: 'bg-blue-500/10 text-blue-700' },
  PAID: { label: 'Paid', className: 'bg-emerald-500/10 text-emerald-700' },
  CARRY_FORWARDED: { label: 'Moved to a later bill', className: 'bg-purple-500/10 text-purple-700' },
  OBSOLETE: { label: 'Moved to a later bill', className: 'bg-purple-500/10 text-purple-700' },
}

export const billStatus = (status: BillStatus) =>
  STATUS[status] ?? { label: status, className: 'bg-muted text-muted-foreground' }
