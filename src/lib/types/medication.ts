export type MedicationTimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'
export type MedicationRoute = 'oral' | 'iv' | 'im' | 'sc' | 'topical' | 'inhalation' | 'rectal' | 'other'
export type MedicationMealTiming = 'before_food' | 'after_food' | 'with_food' | 'none'

export interface MedicationTiming {
  timeOfDay: MedicationTimeOfDay
  selected: boolean
  time: string
  dose: number
  route: MedicationRoute
  mealTiming: MedicationMealTiming
}

/** Medication entry stored on consultants.medications JSON */
export interface ResidentMedication {
  id: string
  inventoryItemId: string
  medicineName: string
  startDate: string
  endDate: string | null
  isUntilDischarge: boolean
  timings: MedicationTiming[]
  note: string | null
  residentId?: string
  locationId?: string
  appointmentId?: string | null
  createdAt?: string
  updatedAt?: string
}

export type MedicationKind = 'MEDICATION' | 'INSULIN'
export type MedicationDoseTab = 'current' | 'overdue'
export type MedicationDoseStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED'

/** One scheduled dose of the signed-in resident's medication / insulin. */
export interface MedicationDose {
  id: string
  kind: MedicationKind
  medicationId: string
  medicineName: string
  timeOfDay: MedicationTimeOfDay
  scheduledDate: string
  scheduledTime: string
  dose: number
  route: MedicationRoute
  mealTiming: MedicationMealTiming
  status: MedicationDoseStatus
  availability: 'HOSPITALIZED' | 'PAUSED' | null
  note: string | null
}

/** One medicine with its doses for the chosen day (current) or its overdue doses (overdue). */
export interface MedicationGroup {
  medicationId: string
  kind: MedicationKind
  medicineName: string
  startDate: string
  endDate: string | null
  isUntilDischarge: boolean
  note: string | null
  availability: 'HOSPITALIZED' | 'PAUSED' | null
  doses: MedicationDose[]
}

export interface MedicationPagination {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

export interface MedicationSubjectStatus {
  isHospitalized: boolean
  mccdConfirmed: boolean
  isDeceased: boolean
}

export interface MedicationDoseList {
  tab: MedicationDoseTab
  date: string
  records: MedicationGroup[]
  pagination: MedicationPagination
  status: MedicationSubjectStatus
}

export interface MedicationDoseParams {
  tab: MedicationDoseTab
  date?: string
  page: number
  limit: number
}
