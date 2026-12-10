import { useServiceStatus } from '@/hooks/useServiceStatus'
import type { PausableServiceType } from '@/lib/types/serviceStatus'
import { PausedTag } from './PausedTag'

const TYPE_LABEL: Record<PausableServiceType, string> = {
  FOOD_PACKAGE: 'Food package',
  FOOD_ORDER: 'Food order',
  MEDICATION: 'Medication',
  INSULIN: 'Insulin',
  CARE_PACKAGE: 'Care package',
  CARE_TASK: 'Care task',
  DOCTOR_APPOINTMENT: 'Doctor appointment',
  AMENITY_BOOKING: 'Amenity booking',
  EVENT_REGISTRATION: 'Event registration',
}

/** Everything of the signed-in person's that is on hold, including services with no screen of their own. */
export function PausedServicesCard() {
  const { paused } = useServiceStatus()
  const mine = paused.filter((item) => item.mine)
  if (!mine.length) return null
  return (
    <section className="space-y-2 rounded-3xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/30">
      <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-200">
        Paused services
      </h3>
      <ul className="space-y-1.5">
        {mine.map((item) => (
          <li key={item.sourceId} className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold">{item.label}</p>
              <p className="text-[10px] font-semibold text-muted-foreground">
                {TYPE_LABEL[item.serviceType]}
                {item.expectedResumeDate
                  ? ` · expected back ${new Date(`${item.expectedResumeDate}T00:00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`
                  : ''}
              </p>
            </div>
            <PausedTag />
          </li>
        ))}
      </ul>
    </section>
  )
}
