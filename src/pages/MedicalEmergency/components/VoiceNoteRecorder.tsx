import { useEffect, useMemo, useRef, useState } from 'react'
import { Mic, Square, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Longest voice note; recording stops by itself after this. */
const MAX_SECONDS = 120

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * Record a voice note with the phone's microphone (browser MediaRecorder). Reports the recording as a
 * File (or null when removed). Shows a clear message when the microphone is blocked.
 */
export function VoiceNoteRecorder({
  value,
  onChange,
  onError,
}: {
  value: File | null
  onChange: (file: File | null) => void
  onError: (message: string) => void
}) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  // A playback link for the recorded note (freed when it changes).
  const url = useMemo(() => (value ? URL.createObjectURL(value) : null), [value])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )

  // Leaving the screen mid-recording: stop and release the microphone.
  useEffect(
    () => () => {
      window.clearInterval(timerRef.current)
      const r = recorderRef.current
      if (r && r.state !== 'inactive') r.stop()
    },
    [],
  )

  const stop = () => {
    window.clearInterval(timerRef.current)
    const r = recorderRef.current
    if (r && r.state !== 'inactive') r.stop()
    setRecording(false)
  }

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError('Voice notes are not supported in this browser. Please type a message or add a photo instead.')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      onError('Microphone access is blocked. Allow it in your browser settings, or type a message instead.')
      return
    }
    const recorder = new MediaRecorder(stream)
    const chunks: Blob[] = []
    recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data)
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      const type = recorder.mimeType || 'audio/webm'
      const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm'
      const blob = new Blob(chunks, { type })
      if (blob.size > 0) onChange(new File([blob], `voice-note.${ext}`, { type }))
    }
    recorderRef.current = recorder
    recorder.start()
    setSeconds(0)
    setRecording(true)
    timerRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) stop()
        return s + 1
      })
    }, 1000)
  }

  if (value && url && !recording) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-gray-200 p-2">
        <audio controls src={url} className="h-9 min-w-0 flex-1" aria-label="Your voice note">
          <track kind="captions" />
        </audio>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Delete voice note"
          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={recording ? stop : start}
      className={cn(
        'flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold',
        recording ? 'animate-pulse border-rose-600 bg-rose-600 text-white' : 'border-gray-200 text-gray-700',
      )}
    >
      {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      {recording ? `Recording ${mmss(seconds)} · tap to stop` : 'Record voice note'}
    </button>
  )
}
