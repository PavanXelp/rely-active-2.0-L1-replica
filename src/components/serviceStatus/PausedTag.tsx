import { Pause } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PausedTag({ className, label = 'Paused' }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase text-amber-800',
        className,
      )}
    >
      <Pause className="h-2.5 w-2.5" /> {label}
    </span>
  )
}
