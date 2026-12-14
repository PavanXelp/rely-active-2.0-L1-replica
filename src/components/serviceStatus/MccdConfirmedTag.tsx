import { FileCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MccdConfirmedTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-400 bg-slate-200 px-2 py-0.5 text-[9px] font-extrabold uppercase text-slate-800',
        className,
      )}
    >
      <FileCheck className="h-2.5 w-2.5" /> MCCD Confirmed
    </span>
  )
}
