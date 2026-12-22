import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Loader2, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  medicalErrorMessage,
  medicalTicketService,
  type MedicalTicketRating,
  type MedicalTicketStatus,
} from '@/lib/services/medicalTicketService'
import { cn } from '@/lib/utils'
import { formatWhen, STATUS_STYLE } from './statusStyle'

const STEPS: Array<{ status: MedicalTicketStatus; label: string }> = [
  { status: 'OPEN', label: 'Request sent' },
  { status: 'ASSIGNED', label: 'Doctor / nurse assigned' },
  { status: 'ACKNOWLEDGED', label: 'Seen, on the way' },
  { status: 'IN_PROGRESS', label: 'Attending you' },
  { status: 'CLOSED', label: 'Closed' },
]

const RATINGS: Array<{ value: MedicalTicketRating; label: string }> = [
  { value: 'GOOD', label: 'Good' },
  { value: 'AVERAGE', label: 'Average' },
  { value: 'POOR', label: 'Poor' },
]

/** One medical emergency: where it stands (live), who is coming, cancel, and feedback once closed. */
export default function MedicalEmergencyDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['medical-emergency', 'detail', id],
    queryFn: () => medicalTicketService.detail(id),
    refetchInterval: 10_000,
    retry: false,
  })
  const [busy, setBusy] = useState(false)
  const [rating, setRating] = useState<MedicalTicketRating | null>(null)
  const [comment, setComment] = useState('')

  const t = query.data
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['medical-emergency'] })

  const cancel = async () => {
    if (!t || busy) return
    if (!window.confirm('Cancel this request? The medical team will be told you no longer need help.')) return
    setBusy(true)
    try {
      toast.success(await medicalTicketService.cancel(t.id, 'Cancelled by the resident'))
      void refresh()
    } catch (error) {
      toast.error(medicalErrorMessage(error, 'Could not cancel the request. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const sendFeedback = async () => {
    if (!t || !rating || busy) return
    setBusy(true)
    try {
      toast.success(await medicalTicketService.feedback(t.id, rating, comment))
      void refresh()
    } catch (error) {
      toast.error(medicalErrorMessage(error, 'Could not save your feedback. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const stepIndex = t ? STEPS.findIndex((s) => s.status === t.status) : -1

  return (
    <div className="space-y-4 pb-8 font-sans">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/medical-emergency')}
          className="flex h-9 w-9 items-center justify-center rounded-2xl border bg-white"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h2 className="text-base font-black">Medical request</h2>
      </div>

      {query.isLoading ? (
        <Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin text-rose-600" />
      ) : query.isError || !t ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {medicalErrorMessage(query.error, 'Could not load this request.')}
        </p>
      ) : (
        <>
          <Card className="rounded-2xl">
            <CardContent className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-extrabold">{t.emergencyLabel}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {t.ticketNumber} · {formatWhen(t.createdAt)} · for {t.person.name}
                  </p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold', STATUS_STYLE[t.status])}>
                  {t.statusLabel}
                </span>
              </div>
              {t.description && <p className="text-xs text-gray-700">{t.description}</p>}
            </CardContent>
          </Card>

          {t.status !== 'CANCELLED' && (
            <Card className="rounded-2xl">
              <CardContent className="p-4">
                <ol className="space-y-3">
                  {STEPS.map((s, i) => (
                    <li key={s.status} className="flex items-center gap-3">
                      <span
                        className={cn(
                          'h-3 w-3 rounded-full',
                          i < stepIndex
                            ? 'bg-emerald-500'
                            : i === stepIndex
                              ? 'animate-pulse bg-rose-600'
                              : 'bg-gray-200',
                        )}
                      />
                      <span className={cn('text-xs', i <= stepIndex ? 'font-bold text-gray-900' : 'text-gray-400')}>
                        {s.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          {t.assignee && (
            <Card className="rounded-2xl">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-[11px] font-bold uppercase text-muted-foreground">{t.assignee.roleLabel}</p>
                  <p className="text-sm font-extrabold">{t.assignee.name}</p>
                </div>
                {t.assignee.phone && t.isActive && (
                  <a
                    href={`tel:${t.assignee.phone}`}
                    className="flex items-center gap-1 rounded-xl bg-[#005390] px-3 py-2 text-xs font-bold text-white"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                )}
              </CardContent>
            </Card>
          )}

          {t.assignmentInstruction && (
            <Card className="rounded-2xl border-sky-200 bg-sky-50">
              <CardContent className="space-y-1 p-4">
                <p className="text-[11px] font-bold uppercase text-muted-foreground">Instructions from medical team</p>
                <p className="whitespace-pre-line text-xs text-gray-800">{t.assignmentInstruction}</p>
              </CardContent>
            </Card>
          )}

          {t.status === 'CLOSED' &&
            (t.resolutionNotes || t.resolutionAudio || (t.resolutionPhotos ?? []).length > 0) && (
              <Card className="rounded-2xl">
                <CardContent className="space-y-2 p-4">
                  <p className="text-[11px] font-bold uppercase text-muted-foreground">Care notes</p>
                  {t.resolutionNotes && (
                    <p className="whitespace-pre-line text-xs text-gray-800">{t.resolutionNotes}</p>
                  )}
                  {t.resolutionAudio && (
                    <audio
                      controls
                      src={t.resolutionAudio}
                      className="w-full"
                      aria-label="Voice note from the doctor or nurse"
                    >
                      <track kind="captions" />
                    </audio>
                  )}
                  {(t.resolutionPhotos ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {(t.resolutionPhotos ?? []).map((src) => (
                        <a key={src} href={src} target="_blank" rel="noreferrer">
                          <img
                            src={src}
                            alt="Attached by the doctor or nurse"
                            className="h-20 w-20 rounded-lg object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

          {t.status === 'CANCELLED' && (
            <p className="rounded-2xl bg-gray-100 p-4 text-xs text-gray-700">
              Cancelled {formatWhen(t.cancelledAt)}
              {t.cancelledByName ? ` by ${t.cancelledByName}` : ''}
              {t.cancelReason ? `. ${t.cancelReason}` : ''}
            </p>
          )}

          {t.canGiveFeedback && (
            <Card className="rounded-2xl border-[#005390]/30">
              <CardContent className="space-y-3 p-4">
                <p className="text-sm font-extrabold">How was the help you received?</p>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Rating">
                  {RATINGS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      role="radio"
                      aria-checked={rating === r.value}
                      onClick={() => setRating(r.value)}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-bold',
                        rating === r.value ? 'border-[#005390] bg-sky-50 text-[#005390]' : 'border-gray-200',
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  placeholder="Anything to add? (optional)"
                  aria-label="Comment"
                />
                <Button
                  onClick={sendFeedback}
                  disabled={!rating || busy}
                  className="w-full rounded-xl bg-[#005390] text-white"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Send feedback
                </Button>
              </CardContent>
            </Card>
          )}

          {t.feedback && (
            <p className="rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800">
              You rated the help: <strong>{t.feedback.ratingLabel}</strong>
              {t.feedback.comment ? ` – ${t.feedback.comment}` : ''}
            </p>
          )}

          {t.isActive && t.status !== 'IN_PROGRESS' && (
            <Button
              variant="outline"
              onClick={cancel}
              disabled={busy}
              className="w-full rounded-xl border-rose-200 text-rose-600"
            >
              Cancel request
            </Button>
          )}

          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <p className="mb-2 text-[11px] font-bold uppercase text-muted-foreground">Timeline</p>
              <ol className="space-y-2">
                {t.timeline.map((e) => (
                  <li key={e.id} className="text-xs">
                    <span className="font-bold">{e.label}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      · {formatWhen(e.at)}
                      {e.by ? ` · ${e.by}` : ''}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
