import { useQuery } from '@tanstack/react-query'
import { serviceStatusService } from '@/lib/services/serviceStatusService'
import { useAuthStore } from '@/lib/stores/auth-store'
import type { PausableServiceType, PausedService } from '@/lib/types/serviceStatus'

const NONE: PausedService[] = []

export const useServiceStatus = () => {
  const token = useAuthStore((state) => state.token)
  const { data } = useQuery({
    // Keyed by the token so the next person to sign in never sees this one's status.
    queryKey: ['service-status', token],
    queryFn: serviceStatusService.get,
    enabled: !!token,
    refetchOnMount: 'always',
    // Staff pause and resume from the web, so look again now and then.
    refetchInterval: 60_000,
  })
  const paused = data?.paused ?? NONE
  return {
    isStopped: !!data?.stopped,
    paused,
    /** Whether this booking, order or package is paused. */
    isPaused: (sourceId: string) => paused.some((item) => item.sourceId === sourceId),
    /** The signed-in person's own paused services of these types. */
    myPaused: (...types: PausableServiceType[]) =>
      paused.filter((item) => item.mine && types.includes(item.serviceType)),
  }
}
