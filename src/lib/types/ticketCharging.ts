import type { BillStatus } from './billing'

/** INCLUDED: covered by maintenance. COMMUNITY: the community pays. RESIDENT: the resident pays. */
export type ResidentCost = 'INCLUDED' | 'COMMUNITY' | 'RESIDENT'

export interface TicketTerms {
  service: ResidentCost
  /** The usual service charge before GST, when it is known upfront. */
  serviceAmount: number | null
  materials: ResidentCost
  billedOn: 'SEPARATE_BILL' | 'MONTHLY_BILL'
}

export interface TicketCharging {
  /** Null when the property has no rule for this service. */
  terms: TicketTerms | null
  charges: {
    id: string
    label: string
    description: string | null
    quantity: number
    unitPrice: number
    amount: number
    isWaived: boolean
  }[]
  /** Confirmed charges before GST; null when there is nothing to pay. */
  total: number | null
  /** GST comes on top of these amounts on the bill. */
  plusGst: boolean
  awaitingConfirmation: boolean
  /** Some of the total is not on a bill yet. */
  hasUnbilled: boolean
  bills: { id: string; invoiceNumber: string; status: BillStatus }[]
}
