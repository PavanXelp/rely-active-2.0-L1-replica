import { Info } from 'lucide-react'
import { useServiceStatus } from '@/hooks/useServiceStatus'

export function ServiceStoppedBanner() {
  const { isStopped } = useServiceStatus()
  if (!isStopped) return null
  return (
    <div
      role="status"
      className="flex shrink-0 items-start gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="text-xs font-extrabold">All services have been stopped</p>
        <p className="text-[11px] font-medium">You can still view your information, but you cannot make changes.</p>
      </div>
    </div>
  )
}
