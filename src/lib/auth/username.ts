const EMAIL_DOMAIN = 'staff.brisamar.app'

export function slugNamePart(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

export function usernameFromNames(firstName: string, lastName: string): string {
  const first = slugNamePart(firstName)
  const last = slugNamePart(lastName)
  if (!first || !last) {
    throw new Error('Informe nome e sobrenome.')
  }
  return `${first}.${last}`
}

export function normalizeUsername(value: string): string {
  const cleaned = value.trim().toLowerCase()
  const parts = cleaned.split('.')
  if (parts.length !== 2) {
    throw new Error('Use o formato nome.sobrenome.')
  }
  return usernameFromNames(parts[0], parts[1])
}

export function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${EMAIL_DOMAIN}`
}

export function displayName(firstName: string, lastName: string): string {
  return `${firstName.trim()} ${lastName.trim()}`.replace(/\s+/g, ' ')
}
