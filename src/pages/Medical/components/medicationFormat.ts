import type { MedicationDose, MedicationMealTiming, MedicationRoute, MedicationTimeOfDay } from '@/lib/types/medication'

export const TIME_OF_DAY_ORDER: MedicationTimeOfDay[] = ['morning', 'afternoon', 'evening', 'night']

export const TIME_OF_DAY_LABEL: Record<MedicationTimeOfDay, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night',
}

export const ROUTE_LABEL: Record<MedicationRoute, string> = {
  oral: 'Oral',
  iv: 'IV',
  im: 'IM',
  sc: 'SC',
  topical: 'Topical',
  inhalation: 'Inhalation',
  rectal: 'Rectal',
  other: 'Other',
}

/** Short chip under the dose; empty when there is no meal timing. */
export const MEAL_SHORT_LABEL: Record<MedicationMealTiming, string> = {
  before_food: 'Before',
  after_food: 'After',
  with_food: 'With',
  none: '',
}

/** "08:00" -> "8:00 AM" */
export function formatDoseTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return time
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

/** "8:00 AM, 8:00 PM" for the times a medicine is taken at. */
export function formatDoseTimes(doses: MedicationDose[]): string {
  const byTime = new Map(doses.map((d) => [d.timeOfDay, d.scheduledTime]))
  return TIME_OF_DAY_ORDER.flatMap((t) => (byTime.has(t) ? [formatDoseTime(byTime.get(t)!)] : [])).join(', ')
}
