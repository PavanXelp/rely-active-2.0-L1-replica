import { useEffect, useMemo, useState, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Camera, ChevronRight, ImagePlus, Loader2, Siren, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { medicalErrorMessage, medicalTicketService } from '@/lib/services/medicalTicketService'
import { cn } from '@/lib/utils'
import { formatWhen, STATUS_STYLE } from './statusStyle'
import { VoiceNoteRecorder } from './components/VoiceNoteRecorder'

const MAX_PHOTOS = 3
const MAX_FILE_BYTES = 10 * 1024 * 1024

interface Suggestion {
  text: string
  /** The kind of emergency this chip tells the medical team. */
  type?: string
}

/** Quick words to tap instead of typing. */
const SUGGESTIONS: Suggestion[] = [
  { text: 'Fell down', type: 'FALL' },
  { text: 'Difficulty breathing', type: 'BREATHING' },
  { text: 'Chest pain', type: 'CHEST_PAIN' },
  { text: 'Not responding', type: 'UNCONSCIOUS' },
  { text: 'Bleeding', type: 'BLEEDING' },
  { text: 'High fever', type: 'HIGH_FEVER' },
  { text: 'Feeling dizzy' },
  { text: 'Severe pain' },
  { text: 'Vomiting' },
  { text: 'Need help to get up' },
]

/** Opens the camera (capture) or the gallery. */
function PhotoButton({
  label,
  icon: Icon,
  capture = false,
  disabled,
  onPick,
}: {
  label: string
  icon: ComponentType<{ className?: string }>
  capture?: boolean
  disabled: boolean
  onPick: (files: FileList | null) => void
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-xs font-bold text-gray-700',
        disabled && 'pointer-events-none opacity-40',
      )}
    >
      <Icon className="h-4 w-4" /> {label}
      <input
        type="file"
        accept="image/*"
        {...(capture ? { capture: 'environment' as const } : { multiple: true })}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          onPick(e.target.files)
          e.target.value = ''
        }}
      />
    </label>
  )
}

function PhotoThumb({ file, onRemove }: { file: File; onRemove: () => void }) {
  const src = useMemo(() => URL.createObjectURL(file), [file])
  useEffect(() => () => URL.revokeObjectURL(src), [src])
  return (
    <span className="relative">
      <img src={src} alt="Attached" className="h-16 w-16 rounded-lg object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove photo"
        className="absolute -right-1.5 -top-1.5 rounded-full bg-gray-900 p-0.5 text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}

/** Medical emergency: ask for urgent help with a message, voice note or photo (any one is enough), and see past requests. */
export default function MedicalEmergencyPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const listQuery = useQuery({
    queryKey: ['medical-emergency', 'list'],
    queryFn: medicalTicketService.list,
    refetchInterval: 10_000,
  })

  const [description, setDescription] = useState('')
  const [chips, setChips] = useState<string[]>([])
  const [photos, setPhotos] = useState<File[]>([])
  const [voice, setVoice] = useState<File | null>(null)
  const [sending, setSending] = useState(false)

  const tickets = listQuery.data ?? []
  const active = tickets.filter((t) => t.isActive)
  const canSend = !!description.trim() || photos.length > 0 || !!voice

  /** A chip adds its words to the message (tap again to take them out). */
  const toggleChip = (chip: Suggestion) => {
    if (chips.includes(chip.text)) {
      setChips((prev) => prev.filter((c) => c !== chip.text))
      setDescription((d) =>
        d
          .split(', ')
          .filter((part) => part !== chip.text)
          .join(', '),
      )
      return
    }
    setChips((prev) => [...prev, chip.text])
    setDescription((d) => (d.trim() ? `${d.trim().replace(/,$/, '')}, ${chip.text}` : chip.text))
  }

  const addPhotos = (files: FileList | null) => {
    if (!files) return
    const picked = Array.from(files)
    const tooBig = picked.find((f) => f.size > MAX_FILE_BYTES)
    if (tooBig) {
      toast.error(`${tooBig.name} is larger than 10 MB. Please choose a smaller photo.`)
      return
    }
    if (photos.length + picked.length > MAX_PHOTOS) toast.error(`You can attach up to ${MAX_PHOTOS} photos.`)
    setPhotos((prev) => [...prev, ...picked].slice(0, MAX_PHOTOS))
  }

  const setVoiceNote = (file: File | null) => {
    if (file && file.size > MAX_FILE_BYTES) {
      toast.error('The voice note is larger than 10 MB. Please record a shorter one.')
      return
    }
    setVoice(file)
  }

  const send = async () => {
    if (!canSend || sending) return
    setSending(true)
    try {
      // The first chosen chip that is still in the message tells the team what kind of emergency it is.
      const typed = SUGGESTIONS.find((c) => c.type && chips.includes(c.text) && description.includes(c.text))
      const { ticket, message, alreadyOpen } = await medicalTicketService.raise({
        description,
        photos,
        audio: voice,
        ...(typed?.type ? { emergencyType: typed.type } : {}),
      })
      if (alreadyOpen) toast.info(message)
      else toast.success(message)
      setDescription('')
      setChips([])
      setPhotos([])
      setVoice(null)
      void queryClient.invalidateQueries({ queryKey: ['medical-emergency'] })
      navigate(`/medical-emergency/${ticket.id}`)
    } catch (error) {
      toast.error(
        medicalErrorMessage(error, 'Could not send your request. Please try again, or call the front desk now.'),
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4 pb-8 font-sans">
      <div className="rounded-3xl bg-gradient-to-r from-rose-600 to-red-700 p-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/overview')}
            className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black tracking-tight">Medical emergency</h2>
            <p className="text-[11px] font-medium text-rose-100">The on-duty doctor or nurse will be sent to you</p>
          </div>
          <Siren className="h-6 w-6 shrink-0" />
        </div>
      </div>

      {active.length > 0 && (
        <Card className="rounded-2xl border-rose-200 bg-rose-50">
          <CardContent className="space-y-2 p-3">
            <p className="text-xs font-black uppercase tracking-wider text-rose-700">Request in progress</p>
            {active.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/medical-emergency/${t.id}`)}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-white p-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold">{t.emergencyLabel}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {t.ticketNumber} ·{' '}
                    {t.assignee ? `${t.assignee.roleLabel} ${t.assignee.name}` : 'Finding a doctor or nurse'}
                  </span>
                </span>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold', STATUS_STYLE[t.status])}>
                  {t.statusLabel}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl">
        <CardContent className="space-y-3 p-4">
          <label htmlFor="medical-details" className="block text-sm font-extrabold">
            Tell us what is happening
          </label>
          <Textarea
            id="medical-details"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Type here, or use a suggestion, voice note or photo"
          />

          <div className="flex flex-wrap gap-1.5" aria-label="Suggestions">
            {SUGGESTIONS.map((chip) => {
              const on = chips.includes(chip.text)
              return (
                <button
                  key={chip.text}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleChip(chip)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-[11px] font-bold',
                    on ? 'border-rose-600 bg-rose-600 text-white' : 'border-gray-200 bg-gray-50 text-gray-700',
                  )}
                >
                  {chip.text}
                </button>
              )
            })}
          </div>

          <VoiceNoteRecorder value={voice} onChange={setVoiceNote} onError={(m) => toast.error(m)} />

          <div className="grid grid-cols-2 gap-2">
            <PhotoButton
              label="Camera"
              icon={Camera}
              capture
              disabled={photos.length >= MAX_PHOTOS}
              onPick={addPhotos}
            />
            <PhotoButton label="Gallery" icon={ImagePlus} disabled={photos.length >= MAX_PHOTOS} onPick={addPhotos} />
          </div>
          {photos.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {photos.map((p, i) => (
                <PhotoThumb
                  key={`${p.name}-${i}`}
                  file={p}
                  onRemove={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                />
              ))}
            </div>
          )}

          <Button
            onClick={send}
            disabled={!canSend || sending}
            className="h-12 w-full rounded-2xl bg-rose-600 text-sm font-black text-white hover:bg-rose-700"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Siren className="h-4 w-4" />}
            {sending ? 'Sending…' : 'Request medical help now'}
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            {canSend
              ? 'In a life-threatening emergency, also call the front desk.'
              : 'Add a message, a voice note or a photo to send. Any one is enough.'}
          </p>
        </CardContent>
      </Card>

      <section className="space-y-2">
        <h3 className="px-1 text-xs font-black uppercase tracking-wider text-muted-foreground">Past requests</h3>
        {listQuery.isError ? (
          <p className="text-xs text-rose-700">
            {medicalErrorMessage(listQuery.error, 'Could not load your requests.')}
          </p>
        ) : tickets.filter((t) => !t.isActive).length === 0 ? (
          <p className="rounded-2xl border border-dashed p-4 text-center text-xs text-muted-foreground">
            No past requests
          </p>
        ) : (
          tickets
            .filter((t) => !t.isActive)
            .map((t) => (
              <Card
                key={t.id}
                className="cursor-pointer rounded-2xl"
                onClick={() => navigate(`/medical-emergency/${t.id}`)}
              >
                <CardContent className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">{t.emergencyLabel}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {t.ticketNumber} · {formatWhen(t.createdAt)}
                    </p>
                    {t.canGiveFeedback && (
                      <p className="mt-0.5 text-[11px] font-bold text-[#005390]">Tap to rate the help</p>
                    )}
                  </div>
                  <span
                    className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold', STATUS_STYLE[t.status])}
                  >
                    {t.statusLabel}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
                </CardContent>
              </Card>
            ))
        )}
      </section>
    </div>
  )
}
