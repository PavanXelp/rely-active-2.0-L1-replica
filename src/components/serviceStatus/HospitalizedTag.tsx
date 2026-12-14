import { Hospital } from 'lucide-react'
import { cn } from '@/lib/utils'

export function HospitalizedTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300 bg-purple-100 px-2 py-0.5 text-[9px] font-extrabold uppercase text-purple-800',
        className,
      )}
    >
      <Hospital className="h-2.5 w-2.5" /> Hospitalized
    </span>
  )
}
