import { useAuth } from '../context/useAuth'
import { Sheet } from './Sheet'

type HelpScreenProps = {
  onClose: () => void
}

export function HelpScreen({ onClose }: HelpScreenProps) {
  const { logout } = useAuth()

  return (
    <Sheet title="Ajuda" onClose={onClose}>
      <div className="card">
        <div className="item-row">
          <strong>Como adicionar extras?</strong>
          <p className="muted">
            Abra a aba Menu, entre em Extras e cadastre o adicional com nome e preço.
            Depois, edite o prato e marque quais extras ele aceita.
          </p>
        </div>
        <div className="item-row">
          <strong>Como instalar no celular?</strong>
          <p className="muted">
            No Android, use o botão Instalar. No iPhone, use Compartilhar e Adicionar à
            Tela de Início. O app abre em tela cheia, como um aplicativo.
          </p>
        </div>
        <div className="item-row">
          <strong>Como importar o cardápio?</strong>
          <p className="muted">
            Use uma linha por item no formato categoria;nome;preço. Exemplo:
            Petiscos;Batata Frita;20,00
          </p>
        </div>
      </div>
      <div className="page-actions">
        <div className="card">
          <button
            type="button"
            className="list-btn logout-btn"
            onClick={() => {
              onClose()
              void logout()
            }}
          >
            Sair da conta
          </button>
        </div>
      </div>
    </Sheet>
  )
}
