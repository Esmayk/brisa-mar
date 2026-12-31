import App from './App'
import { LoginScreen } from './components/auth/LoginScreen'
import { SplashScreen } from './components/SplashScreen'
import { AppStoreProvider } from './context/AppStore'
import { useAppStore } from './context/useAppStore'
import { useAuth } from './context/useAuth'

function AuthenticatedApp() {
  const { loading } = useAppStore()
  if (loading) return <SplashScreen />
  return <App />
}

export function AppRoot() {
  const { ready, profile, error, refresh } = useAuth()

  if (!ready) {
    return <SplashScreen />
  }

  if (!profile) {
    if (error && error !== 'Esta conta está desativada.') {
      return (
        <div className="app-shell">
          <div className="empty empty-error">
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
      <AuthenticatedApp />
    </AppStoreProvider>
  )
}
