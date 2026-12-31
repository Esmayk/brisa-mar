const ACTIVE_MEMBER_KEY = 'brisa-mar:active-member'

export function loadActiveMemberId(): string | null {
  return localStorage.getItem(ACTIVE_MEMBER_KEY)
}

export function saveActiveMemberId(memberId: string | null): void {
  if (memberId) {
    localStorage.setItem(ACTIVE_MEMBER_KEY, memberId)
    return
  }
  localStorage.removeItem(ACTIVE_MEMBER_KEY)
}
