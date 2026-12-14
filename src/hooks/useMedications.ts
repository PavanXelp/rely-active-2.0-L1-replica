import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { medicationService } from '@/lib/services/medicationService'
import { useAuthStore } from '@/lib/stores/auth-store'
import type { MedicationDoseParams } from '@/lib/types/medication'

export const useMedications = (params: MedicationDoseParams) => {
  const signedIn = !!useAuthStore((state) => state.token)
  return useQuery({
    queryKey: ['medications', params.tab, params.date ?? 'today', params.page, params.limit],
    queryFn: () => medicationService.getMedications(params),
    enabled: signedIn,
    placeholderData: keepPreviousData,
    retry: false,
  })
}
