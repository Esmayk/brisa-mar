import { useState } from 'react'
import { bootstrapManager, signInWithUsername } from '../../lib/auth/accounts'
import { useAuth } from '../../context/useAuth'
import { SplashScreen } from '../SplashScreen'
import { AccountForm } from './AccountForm'

export function LoginScreen() {
  const { hasAccounts, error, refresh } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [booting, setBooting] = useState(false)
  const [formError, setFormError] = useState('')

  const submitLogin = async () => {
    setSaving(true)
    setBooting(true)
    setFormError('')
    try {
      await signInWithUsername(username, password)
      await refresh()
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Não foi possível entrar.')
      setBooting(false)
    } finally {
      setSaving(false)
    }
  }

  if (booting) {
    return <SplashScreen />
  }

  return (
    <div className="app-shell">
      <main className="app-main">
        <div className="login-hero">
          <div className="avatar login-avatar">B</div>
          <h2>Brisa Mar</h2>
          <p className="muted">Pedidos, mesas e atendimento</p>
        </div>

        {hasAccounts ? (
          <div className="form-card stack">
            <h3 className="section-title">Entrar</h3>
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
          <div className="form-card stack">
            <h3 className="section-title">Criar conta do gerente</h3>
            <p className="muted">A primeira conta do app é a do gerente.</p>
            <AccountForm
              submitLabel="Criar conta"
              defaultRole="gerente"
              onSubmit={async (input) => {
                setBooting(true)
                try {
                  await bootstrapManager(input)
                  await refresh()
                } catch (caught) {
                  setBooting(false)
                  throw caught
                }
              }}
            />
            {error && <p className="muted">{error}</p>}
          </div>
        )}
      </main>
    </div>
  )
}
