import { useMemo, useState } from 'react'
import { usernameFromNames } from '../../lib/auth/username'
import type { TeamRole } from '../../types/models'

const ROLE_LABEL: Record<TeamRole, string> = {
  gerente: 'Gerente',
  caixa: 'Caixa',
  garcom: 'Garçom',
  cozinha: 'Cozinha',
}

type AccountFormProps = {
  submitLabel: string
  includeRole?: boolean
  defaultRole?: TeamRole
  onSubmit: (input: {
    firstName: string
    lastName: string
    password: string
    role: TeamRole
  }) => Promise<void>
}

export function AccountForm({
  submitLabel,
  includeRole = false,
  defaultRole = 'garcom',
  onSubmit,
}: AccountFormProps) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<TeamRole>(defaultRole)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const username = useMemo(() => {
    try {
      return usernameFromNames(firstName, lastName)
    } catch {
      return ''
    }
  }, [firstName, lastName])

  const submit = async () => {
    setSaving(true)
    setFormError('')
    try {
      await onSubmit({ firstName, lastName, password, role })
      setFirstName('')
      setLastName('')
      setPassword('')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Não foi possível salvar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="stack">
      <label className="field">
        <span>Nome</span>
        <input value={firstName} onChange={(event) => setFirstName(event.target.value)} />
      </label>
      <label className="field">
        <span>Sobrenome</span>
        <input value={lastName} onChange={(event) => setLastName(event.target.value)} />
      </label>
      <label className="field">
        <span>Usuário</span>
        <input value={username} readOnly placeholder="nome.sobrenome" />
      </label>
      {includeRole && (
        <label className="field">
          <span>Função</span>
          <select value={role} onChange={(event) => setRole(event.target.value as TeamRole)}>
            {Object.entries(ROLE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>Senha</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {formError && <p className="muted">{formError}</p>}
      <button type="button" className="primary-btn" onClick={() => void submit()} disabled={saving}>
        {saving ? 'Salvando...' : submitLabel}
      </button>
    </div>
  )
}
