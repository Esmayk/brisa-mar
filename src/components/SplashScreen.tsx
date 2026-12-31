export function SplashScreen() {
  return (
    <div className="app-shell splash-screen" role="status" aria-live="polite">
      <div className="avatar login-avatar">B</div>
      <h1>Brisa Mar</h1>
      <p className="muted">Carregando...</p>
      <div className="splash-spinner" aria-hidden="true" />
    </div>
  )
}
