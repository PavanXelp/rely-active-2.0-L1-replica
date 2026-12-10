import { api } from '@/lib/api'
import { ENDPOINTS } from '@/lib/api/endpoints'
import type { ServiceStatus } from '@/lib/types/serviceStatus'

export const serviceStatusService = {
  get: async (): Promise<ServiceStatus> => {
    const res = await api.get(ENDPOINTS.serviceStatus)
    return res.data.data
  },
}
