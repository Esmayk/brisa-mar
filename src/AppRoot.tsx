import App from './App'
import { LoginScreen } from './components/auth/LoginScreen'
import { AppStoreProvider } from './context/AppStore'
import { useAuth } from './context/useAuth'

export function AppRoot() {
  const { ready, profile, error, refresh } = useAuth()

  if (!ready) {
    return (
      <div className="app-shell">
        <div className="empty">Carregando acesso...</div>
      </div>
    )
  }

  if (!profile) {
    if (error && error !== 'Esta conta está desativada.') {
      return (
        <div className="app-shell">
          <div className="empty">
            <p>{error}</p>
            <button type="button" className="primary-btn" onClick={() => void refresh()}>
              Tentar de novo
            </button>
          </div>
        </div>
      )
    }
    return <LoginScreen />
  }

  return (
    <AppStoreProvider>
      <App />
    </AppStoreProvider>
  )
}
