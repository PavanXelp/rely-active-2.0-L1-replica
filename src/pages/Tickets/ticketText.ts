import { isAxiosError } from 'axios'
import type { ResidentTicket } from './index'

type Status = ResidentTicket['status']

/** Completed work still waits for an admin to check it: only then is the ticket closed. */
export const statusLabel = (status: Status) =>
  status === 'CLOSED' ? 'Closed' : status === 'RESOLVED' ? 'Completed' : status === 'OPEN' ? 'Open' : 'In Progress'

/** The server sends "Unassigned" as the name while nobody has the ticket. */
export const isAssigned = ({ status, assignedTo }: Pick<ResidentTicket, 'status' | 'assignedTo'>) =>
  (!!assignedTo && assignedTo !== 'Unassigned') ||
  status === 'IN_PROGRESS' ||
  status === 'RESOLVED' ||
  status === 'CLOSED'

// Escalating also writes a line like this into the resolution notes, until the work is completed.
const ESCALATED_LINE = /^\[ESCALATED[^\]]*\]:\s*/

type Notes = Pick<ResidentTicket, 'status' | 'resolutionNotes' | 'escalationReason'>

/** Why the resident escalated the ticket. Older tickets have it only in their notes. */
export const escalationText = ({ escalationReason, resolutionNotes }: Notes): string | null =>
  escalationReason ||
  (resolutionNotes ?? '')
    .split('\n')
    .filter((line) => ESCALATED_LINE.test(line))
    .map((line) => line.replace(ESCALATED_LINE, ''))
    .join('\n') ||
  null

/** What staff wrote about the finished work. */
export const completionNotes = ({ status, resolutionNotes }: Notes): string | null =>
  status === 'RESOLVED' || status === 'CLOSED'
    ? (resolutionNotes ?? '')
        .split('\n')
        .filter((line) => !ESCALATED_LINE.test(line))
        .join('\n')
        .trim() || null
    : null

/** Said when something was not saved: `what` happened, then the server's reason or what to do. */
export const failureText = (error: unknown, what: string): string => {
  const response = isAxiosError(error) ? error.response : undefined
  if (isAxiosError(error) && !response) return `${what} Check your internet connection and try again.`
  // A 500's message is written for developers.
  const reason = response && response.status < 500 ? (response.data as { message?: string } | undefined)?.message : null
  return `${what} ${reason || 'Please try again.'}`
}
