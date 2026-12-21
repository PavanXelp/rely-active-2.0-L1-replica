import type { MedicalTicketStatus } from '@/lib/services/medicalTicketService'

export const STATUS_STYLE: Record<MedicalTicketStatus, string> = {
  OPEN: 'bg-rose-100 text-rose-700',
  ASSIGNED: 'bg-amber-100 text-amber-800',
  ACKNOWLEDGED: 'bg-sky-100 text-sky-800',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-800',
  CLOSED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export const formatWhen = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : ''
