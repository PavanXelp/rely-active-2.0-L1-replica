import { isAxiosError } from 'axios'
import { api } from '../api'
import { ENDPOINTS } from '../api/endpoints'

/** Medical emergencies: ask for urgent help, follow it, cancel before help starts, rate it afterwards. */

export type MedicalTicketStatus = 'OPEN' | 'ASSIGNED' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'CLOSED' | 'CANCELLED'
export type MedicalTicketRating = 'GOOD' | 'AVERAGE' | 'POOR'

export interface EmergencyTypeOption {
  value: string
  label: string
}

export interface ResidentMedicalTicket {
  id: string
  ticketNumber: string
  status: MedicalTicketStatus
  statusLabel: string
  isActive: boolean
  emergencyType: string
  emergencyLabel: string
  description: string | null
  photos: string[]
  person: { name: string; relation: string | null }
  flatLabel: string | null
  raisedByName: string | null
  assignee: { id: string; name: string; roleLabel: string; phone: string | null; photoUrl: string | null } | null
  assignedAt: string | null
  assignmentInstruction?: string | null
  acknowledgedAt: string | null
  workStartedAt: string | null
  closedAt: string | null
  resolutionNotes: string | null
  /** Voice note and photos the doctor or nurse added when closing */
  resolutionPhotos?: string[]
  resolutionAudio?: string | null
  cancelledAt: string | null
  cancelledByName: string | null
  cancelReason: string | null
  feedback: { rating: MedicalTicketRating; ratingLabel: string; comment: string | null } | null
  canGiveFeedback: boolean
  createdAt: string | null
}

export interface ResidentMedicalTicketDetail extends ResidentMedicalTicket {
  timeline: Array<{ id: string; label: string; by: string | null; comment: string | null; at: string | null }>
}

/** The server's message for a failed call (they are written for residents), else `fallback`. */
export function medicalErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'No internet connection. If this is urgent, call the front desk now.'
    const message = (error.response.data as { message?: string } | undefined)?.message
    if (message) return message
  }
  return fallback
}

export const medicalTicketService = {
  types: async (): Promise<EmergencyTypeOption[]> => {
    const res = await api.get(ENDPOINTS.medicalTickets.types)
    return res.data.data.types
  },

  list: async (): Promise<ResidentMedicalTicket[]> => {
    const res = await api.get(ENDPOINTS.medicalTickets.list)
    return res.data.data.tickets
  },

  detail: async (id: string): Promise<ResidentMedicalTicketDetail> => {
    const res = await api.get(ENDPOINTS.medicalTickets.detail(id))
    return res.data.data.ticket
  },

  /** `alreadyOpen`: a request was raised a moment ago, the server returned that one. */
  raise: async (input: {
    description?: string
    photos?: File[]
    audio?: File | null
    /** From a suggestion chip; the server uses OTHER when none. */
    emergencyType?: string
  }): Promise<{ ticket: ResidentMedicalTicket; message: string; alreadyOpen: boolean }> => {
    const form = new FormData()
    if (input.emergencyType) form.append('emergencyType', input.emergencyType)
    if (input.description?.trim()) form.append('description', input.description.trim())
    for (const photo of input.photos ?? []) form.append('photos', photo)
    if (input.audio) form.append('audio', input.audio)
    const res = await api.post(ENDPOINTS.medicalTickets.list, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60_000,
    })
    return { ticket: res.data.data.ticket, message: res.data.message, alreadyOpen: res.data.code === 'ALREADY_OPEN' }
  },

  cancel: async (id: string, reason?: string): Promise<string> => {
    const res = await api.post(ENDPOINTS.medicalTickets.cancel(id), { reason: reason?.trim() || null })
    return res.data.message
  },

  feedback: async (id: string, rating: MedicalTicketRating, comment?: string): Promise<string> => {
    const res = await api.post(ENDPOINTS.medicalTickets.feedback(id), { rating, comment: comment?.trim() || null })
    return res.data.message
  },
}
