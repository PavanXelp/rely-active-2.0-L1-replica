export type PausableServiceType =
  | 'FOOD_PACKAGE'
  | 'FOOD_ORDER'
  | 'MEDICATION'
  | 'INSULIN'
  | 'CARE_PACKAGE'
  | 'CARE_TASK'
  | 'DOCTOR_APPOINTMENT'
  | 'AMENITY_BOOKING'
  | 'EVENT_REGISTRATION'

export interface PausedService {
  serviceType: PausableServiceType
  /** The paused booking, order, package or medicine. */
  sourceId: string
  /** Set for a paused event registration: the event it is for. */
  eventId: string | null
  label: string
  expectedResumeDate: string | null
  /** False for a family member's service, which the resident can also see. */
  mine: boolean
}

export interface ServiceStatus {
  /** Everything has been stopped: the app is view-only. */
  stopped: boolean
  paused: PausedService[]
}
