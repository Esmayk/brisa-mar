import { Sheet } from './Sheet'

type HelpScreenProps = {
  onClose: () => void
}

export function HelpScreen({ onClose }: HelpScreenProps) {
  return (
    <Sheet title="Ajuda" onClose={onClose}>
      <div className="stack">
        <p>
          <strong>Como adicionar extras?</strong>
        </p>
        <p>
          Abra a aba Menu, entre em Extras e cadastre o adicional com nome e preço.
          Depois, edite o prato e marque quais extras ele aceita.
        </p>
        <p>
          Na hora do pedido, toque no item, escolha os extras e a quantidade antes de
          lançar na comanda.
        </p>
        <p>
          <strong>Como instalar no celular?</strong>
        </p>
        <p>
          No Android, use o botão Instalar. No iPhone, use Compartilhar e Adicionar à
          Tela de Início. O app abre em tela cheia, como um aplicativo.
        </p>
        <p>
          <strong>Como importar o cardápio?</strong>
        </p>
        <p>
          Use uma linha por item no formato categoria;nome;preço. Exemplo:
          Petiscos;Batata Frita;20,00
        </p>
      </div>
    </Sheet>
  )
}
