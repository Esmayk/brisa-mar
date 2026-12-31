import { useInstallPrompt } from '../hooks/useInstallPrompt'

export function InstallBanner() {
  const { canInstall, iosHint, install } = useInstallPrompt()

  if (canInstall) {
    return (
      <div className="install-banner row">
        <span>Instale o Brisa Mar na tela inicial do celular.</span>
        <button type="button" className="primary-btn" onClick={() => void install()}>
          Instalar
        </button>
      </div>
    )
  }

  if (iosHint) {
    return (
      <div className="install-banner">
        No iPhone, toque em Compartilhar e depois em Adicionar à Tela de Início.
      </div>
    )
  }

  return null
}
