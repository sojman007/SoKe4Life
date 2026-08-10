import type { RsvpStatus } from './types'

export interface DemoRsvp {
  id: string
  invitationCode: string
  guestName: string
  partySize: number
  status: RsvpStatus
  familyName: string
}

export interface DemoFamily {
  id: string
  name: string
  maxSlots: number | null
}

const demoFamilies: DemoFamily[] = [
  { id: 'demo-fam-1', name: 'Sole\u2019s Family', maxSlots: 100 },
  { id: 'demo-fam-2', name: 'Kemi\u2019s Family', maxSlots: 100 },
  { id: 'demo-fam-3', name: 'Friends & Colleagues', maxSlots: 150 },
  { id: 'demo-fam-4', name: 'Extended Network', maxSlots: 50 },
]

export const demoGuestCodes: Record<string, { guestName: string; familyName: string }> = {
  ADATEST: { guestName: 'Ada', familyName: 'Kemi\u2019s Family' },
  TUNTEST: { guestName: 'Tunde', familyName: 'Sole\u2019s Family' },
  CHITEST: { guestName: 'Chioma', familyName: 'Friends & Colleagues' },
}

const demoRsvpStore: Record<string, { partySize: number; status: RsvpStatus }> = {}

export function demoGetRsvp(code: string) {
  return demoRsvpStore[code]
}

export function demoSubmitRsvp(code: string, partySize: number) {
  demoRsvpStore[code] = { partySize, status: 'pending' }
}

export function demoSetStatus(code: string, status: RsvpStatus) {
  const row = demoRsvpStore[code]
  if (row) row.status = status
}

export function demoAllRsvps(): DemoRsvp[] {
  return Object.entries(demoRsvpStore).map(([code, row]) => ({
    id: `demo-rsvp-${code}`,
    invitationCode: code,
    guestName: demoGuestCodes[code]?.guestName ?? 'Guest',
    partySize: row.partySize,
    status: row.status,
    familyName: demoGuestCodes[code]?.familyName ?? 'Demo family',
  }))
}

export function demoGetFamilies(): DemoFamily[] {
  return demoFamilies
}