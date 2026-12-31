import { useState } from 'react'
import { bootstrapManager, signInWithUsername } from '../../lib/auth/accounts'
import { useAuth } from '../../context/useAuth'
import { AccountForm } from './AccountForm'

export function LoginScreen() {
  const { hasAccounts, error, refresh } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const submitLogin = async () => {
    setSaving(true)
    setFormError('')
    try {
      await signInWithUsername(username, password)
      await refresh()
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Não foi possível entrar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="avatar">B</div>
        <h1 className="brand-script">Brisa Mar</h1>
      </header>
      <main className="app-main">
        <img className="hero-photo" src="/kiosk.jpg" alt="Brisa Mar" />
        {hasAccounts ? (
          <div className="card stack" style={{ padding: 16 }}>
            <h2 className="section-title" style={{ marginTop: 0 }}>
              Entrar
            </h2>
            <label className="field">
              <span>Usuário</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="nome.sobrenome"
                autoCapitalize="none"
                autoCorrect="off"
              />
            </label>
            <label className="field">
              <span>Senha</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {(formError || error) && <p className="muted">{formError || error}</p>}
            <button
              type="button"
              className="primary-btn"
              onClick={() => void submitLogin()}
              disabled={saving}
            >
              {saving ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        ) : (
          <div className="card stack" style={{ padding: 16 }}>
            <h2 className="section-title" style={{ marginTop: 0 }}>
              Criar conta do gerente
            </h2>
            <p className="muted">A primeira conta do app é a do gerente.</p>
            <AccountForm
              submitLabel="Criar conta"
              defaultRole="gerente"
              onSubmit={async (input) => {
                await bootstrapManager(input)
                await refresh()
              }}
            />
            {error && <p className="muted">{error}</p>}
          </div>
        )}
      </main>
    </div>
  )
}
