import type { TeamMember, TeamRole } from '../../types/models'
import { createSignupClient, getSupabase } from '../supabase'
import {
  displayName,
  normalizeUsername,
  usernameFromNames,
  usernameToEmail,
} from './username'

export type StaffProfile = TeamMember

type ProfileRow = {
  id: string
  username: string
  name: string
  role: string
  active: boolean
}

function mapProfile(row: ProfileRow): StaffProfile {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role as TeamRole,
    active: row.active,
  }
}

export async function hasStaffAccounts(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('has_staff_accounts')
  if (error) throw error
  return Boolean(data)
}

export async function loadCurrentProfile(): Promise<StaffProfile | null> {
  const supabase = getSupabase()
  const { data: authData, error: authError } = await supabase.auth.getUser()
  if (authError) throw authError
  if (!authData.user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, name, role, active')
    .eq('id', authData.user.id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return mapProfile(data as ProfileRow)
}

export async function signInWithUsername(username: string, password: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword({
    email: usernameToEmail(username),
    password,
  })
  if (error) {
    throw new Error('Usuário ou senha inválidos.')
  }
}

export async function signOutStaff(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (error) throw error
}

async function createAuthUser(input: {
  username: string
  password: string
  name: string
  role: TeamRole
  inviteToken?: string
}): Promise<void> {
  const signup = createSignupClient()
  const { error } = await signup.auth.signUp({
    email: usernameToEmail(input.username),
    password: input.password,
    options: {
      data: {
        username: input.username,
        name: input.name,
        role: input.role,
        invite_token: input.inviteToken ?? '',
      },
    },
  })
  if (error) throw new Error(error.message)
}

export async function bootstrapManager(input: {
  firstName: string
  lastName: string
  password: string
}): Promise<void> {
  if (input.password.length < 6) {
    throw new Error('A senha precisa ter pelo menos 6 caracteres.')
  }

  const username = usernameFromNames(input.firstName, input.lastName)
  await createAuthUser({
    username,
    password: input.password,
    name: displayName(input.firstName, input.lastName),
    role: 'gerente',
  })
  await signInWithUsername(username, input.password)
}

export async function createStaffAccount(input: {
  firstName: string
  lastName: string
  password: string
  role: TeamRole
}): Promise<void> {
  if (input.password.length < 6) {
    throw new Error('A senha precisa ter pelo menos 6 caracteres.')
  }

  const username = usernameFromNames(input.firstName, input.lastName)
  const inviteToken = crypto.randomUUID()
  const supabase = getSupabase()

  const invite = await supabase.from('staff_invites').insert({
    token: inviteToken,
    username,
    name: displayName(input.firstName, input.lastName),
    role: input.role,
  })
  if (invite.error) {
    throw new Error(
      invite.error.message.includes('duplicate')
        ? 'Já existe uma conta com esse nome.sobrenome.'
        : invite.error.message,
    )
  }

  try {
    await createAuthUser({
      username,
      password: input.password,
      name: displayName(input.firstName, input.lastName),
      role: input.role,
      inviteToken,
    })
  } catch (caught) {
    await supabase.from('staff_invites').delete().eq('token', inviteToken)
    throw caught
  }
}

export async function updateStaffAccount(
  memberId: string,
  patch: { role?: TeamRole; active?: boolean },
): Promise<void> {
  const { error } = await getSupabase().from('profiles').update(patch).eq('id', memberId)
  if (error) throw error
}

export { normalizeUsername }
