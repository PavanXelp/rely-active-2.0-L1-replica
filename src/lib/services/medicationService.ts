import { api } from '@/lib/api'
import { ENDPOINTS } from '@/lib/api/endpoints'
import type { MedicationDoseList, MedicationDoseParams } from '@/lib/types/medication'

export const medicationService = {
  getMedications: async ({ tab, date, page, limit }: MedicationDoseParams): Promise<MedicationDoseList> => {
    const res = await api.get(ENDPOINTS.medical.medications, {
      params: { tab, page, limit, ...(date ? { date } : {}) },
    })
    return res.data.data
  },
}
