import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ResidentUser {
  id: string
  firstName?: string
  lastName?: string
  primaryPhone?: string
  locationId?: string
  locId?: string
  unitNumber?: string
  unitId?: string
  /** Login sends the flat here. */
  unit?: { unit_number?: string } | null
  propertyName?: string
  locationName?: string
}

/** The resident's flat number, or null when it is not known. */
export const flatNumberOf = (resident: Pick<ResidentUser, 'unit' | 'unitNumber'> | null): string | null =>
  resident?.unit?.unit_number || resident?.unitNumber || null

type AuthState = {
  token: string | null
  resident: ResidentUser | null
  signIn: (token: string, resident?: ResidentUser | null) => void
  signOut: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      resident: null,
      signIn: (token, resident = null) => set({ token, resident }),
      signOut: () => set({ token: null, resident: null }),
    }),
    {
      name: 'rely-active-mobile-auth',
      version: 1,
    },
  ),
)
