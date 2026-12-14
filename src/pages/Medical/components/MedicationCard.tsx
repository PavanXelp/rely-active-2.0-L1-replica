import { CheckCircle2, Moon, Pause, Pill, Sun, Sunrise, Sunset, Syringe, XCircle, AlertCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { HospitalizedTag } from '@/components/serviceStatus/HospitalizedTag'
import { MccdConfirmedTag } from '@/components/serviceStatus/MccdConfirmedTag'
import { PausedTag } from '@/components/serviceStatus/PausedTag'
import { cn } from '@/lib/utils'
import type { MedicationGroup, MedicationSubjectStatus, MedicationTimeOfDay } from '@/lib/types/medication'
import { formatDateLabel } from './bookingFormat'
import {
  formatDoseTime,
  formatDoseTimes,
  MEAL_SHORT_LABEL,
  ROUTE_LABEL,
  TIME_OF_DAY_LABEL,
  TIME_OF_DAY_ORDER,
} from './medicationFormat'

const TIME_ICONS: Record<MedicationTimeOfDay, LucideIcon> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
  night: Moon,
}

const MEAL_CHIP: Record<string, string> = {
  before_food: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  after_food: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  with_food: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
}

const STATUS_BADGE = {
  PENDING: { label: 'Pending', className: 'border-amber-300 bg-amber-50 text-amber-700' },
  COMPLETED: { label: 'Completed', className: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
  CANCELLED: { label: 'Cancelled', className: 'border-orange-300 bg-orange-50 text-orange-700' },
  OVERDUE: { label: 'Overdue', className: 'border-red-300 bg-red-50 text-red-700' },
} as const

/** One status for the whole card: pending while any dose is still to be given, else what happened to them. */
function cardStatus(group: MedicationGroup, overdue: boolean): keyof typeof STATUS_BADGE {
  if (overdue) return 'OVERDUE'
  if (group.doses.some((d) => d.status === 'PENDING')) return 'PENDING'
  if (group.doses.every((d) => d.status === 'CANCELLED')) return 'CANCELLED'
  return 'COMPLETED'
}

export function MedicationCard({
  group,
  subject,
  overdue,
}: {
  group: MedicationGroup
  subject: MedicationSubjectStatus
  overdue?: boolean
}) {
  const Icon = group.kind === 'INSULIN' ? Syringe : Pill
  const hospitalized = subject.isHospitalized || group.availability === 'HOSPITALIZED'
  const heldTimes = new Set(group.doses.filter((d) => d.availability === 'PAUSED').map((d) => d.timeOfDay))
  const wholePaused = group.availability === 'PAUSED'
  const partlyPaused = !wholePaused && heldTimes.size > 0
  const badge = STATUS_BADGE[cardStatus(group, Boolean(overdue))]
  const times = formatDoseTimes(group.doses)
  const overdueDays = overdue ? [...new Set(group.doses.map((d) => d.scheduledDate))] : []

  return (
    <Card
      className={cn(
        'gap-0 rounded-3xl border border-border/60 bg-gradient-to-br from-slate-50 to-white p-3.5 space-y-2.5 dark:from-slate-900 dark:to-slate-900/60',
        (wholePaused || partlyPaused) && 'border-orange-200 dark:border-orange-900/60',
      )}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            group.kind === 'INSULIN'
              ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
              : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300',
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <h4 className="truncate text-sm font-extrabold text-foreground">{group.medicineName}</h4>
          <p className="text-[11px] text-muted-foreground">
            Start: <span className="font-semibold text-foreground">{formatDateLabel(group.startDate)}</span>
            <span className="ml-2">
              End:{' '}
              <span className="font-semibold text-foreground">
                {group.isUntilDischarge || !group.endDate ? 'Until discharge' : formatDateLabel(group.endDate)}
              </span>
            </span>
          </p>
          {times && (
            <p className="text-[11px] text-muted-foreground">
              Time: <span className="font-semibold text-foreground">{times}</span>
            </p>
          )}
        </div>
      </div>

      <div className={cn('grid grid-cols-4 gap-1.5', wholePaused && 'opacity-45 grayscale')}>
        {TIME_OF_DAY_ORDER.map((timeOfDay) => {
          const dose = group.doses.find((d) => d.timeOfDay === timeOfDay)
          const TimeIcon = TIME_ICONS[timeOfDay]
          const paused = Boolean(dose) && heldTimes.has(timeOfDay)
          const meal = dose ? MEAL_SHORT_LABEL[dose.mealTiming] : ''
          return (
            <div
              key={timeOfDay}
              title={
                dose
                  ? [formatDoseTime(dose.scheduledTime), ROUTE_LABEL[dose.route] ?? dose.route].join(' • ')
                  : undefined
              }
              className={cn(
                'relative flex h-[68px] flex-col items-center justify-start gap-0.5 rounded-xl border px-1 pt-1.5 text-center',
                dose
                  ? 'border-orange-200 bg-orange-50 dark:border-orange-900/60 dark:bg-orange-950/30'
                  : 'border-border bg-white dark:bg-slate-900',
                paused && 'opacity-45 grayscale',
              )}
            >
              {paused && (
                <Pause className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-white p-0.5 text-orange-600 dark:bg-slate-900" />
              )}
              {dose && !paused && dose.status === 'COMPLETED' && (
                <CheckCircle2 className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-white text-emerald-600 dark:bg-slate-900" />
              )}
              {dose && !paused && dose.status === 'CANCELLED' && (
                <XCircle className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-white text-orange-600 dark:bg-slate-900" />
              )}
              {dose && !paused && overdue && (
                <AlertCircle className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-white text-red-600 dark:bg-slate-900" />
              )}
              <TimeIcon className={cn('h-3.5 w-3.5', dose ? 'text-orange-500' : 'text-muted-foreground/50')} />
              <span
                className={cn(
                  'text-[9px] font-semibold leading-tight',
                  dose ? 'text-foreground' : 'text-muted-foreground/60',
                )}
              >
                {TIME_OF_DAY_LABEL[timeOfDay]}
              </span>
              {dose ? (
                <>
                  <span className="text-[10px] font-bold leading-tight text-foreground">{dose.dose}</span>
                  {meal && (
                    <span className={cn('rounded px-1 text-[8px] font-bold leading-tight', MEAL_CHIP[dose.mealTiming])}>
                      {meal}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[10px] text-muted-foreground/40">—</span>
              )}
            </div>
          )
        })}
      </div>

      {overdueDays.length > 0 && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          Overdue: {overdueDays.map(formatDateLabel).join(', ')}
        </p>
      )}

      <div className="rounded-lg border border-border bg-slate-100/70 px-2.5 py-1.5 text-[11px] dark:bg-slate-800/50">
        <span className="font-semibold text-foreground">Note:</span>{' '}
        <span className="italic text-muted-foreground">{group.note || 'No special instructions'}</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-2">
        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
            badge.className,
          )}
        >
          {badge.label}
        </span>
        {wholePaused && <PausedTag />}
        {partlyPaused && <PausedTag label="Partly paused" />}
        {hospitalized && <HospitalizedTag />}
        {subject.mccdConfirmed && <MccdConfirmedTag />}
      </div>
    </Card>
  )
}
