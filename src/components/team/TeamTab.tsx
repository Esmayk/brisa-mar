import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { createStaffAccount } from '../../lib/auth/accounts'
import type { TeamMember, TeamRole } from '../../types/models'
import { AccountForm } from '../auth/AccountForm'
import { Sheet } from '../Sheet'

const ROLE_LABEL: Record<TeamRole, string> = {
  gerente: 'Gerente',
  caixa: 'Caixa',
  garcom: 'Garçom',
  cozinha: 'Cozinha',
}

export function TeamTab() {
  const { profile } = useAuth()
  const { state, saveMember, deleteMember, saveServiceFeeRequired, reload } = useAppStore()
  const [editing, setEditing] = useState<TeamMember | null>(null)

  return (
    <>
      <h2 className="large-title">Equipe</h2>

      <h3 className="section-title">Conta</h3>
      <div className="form-card stack">
        <div className="field">
          <span>Taxa de 10%</span>
          <div className="segmented two">
            <button
              type="button"
              className={!state.serviceFeeRequired ? 'active' : ''}
              onClick={() => saveServiceFeeRequired(false)}
            >
              Opcional
            </button>
            <button
              type="button"
              className={state.serviceFeeRequired ? 'active' : ''}
              onClick={() => saveServiceFeeRequired(true)}
            >
              Obrigatório
            </button>
          </div>
        </div>
        <p className="muted">
          {state.serviceFeeRequired
            ? 'Todos os pedidos incluem 10% e a taxa não pode ser removida.'
            : 'A equipe pode incluir ou retirar os 10% em cada pedido.'}
        </p>
      </div>

      <div className="card">
        {state.team.length === 0 ? (
          <div className="empty">Nenhuma conta cadastrada.</div>
        ) : (
          state.team.map((member) => (
            <div key={member.id} className="item-row">
              <div className="row">
                <div className="member-meta">
                  <strong>{member.name}</strong>
                  <div className="muted">
                    {member.username} · {ROLE_LABEL[member.role]}
                    {member.active ? '' : ' · desativada'}
                  </div>
                </div>
                {member.id !== profile?.id && (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => setEditing(member)}
                    >
                      Função
                    </button>
                    {member.active ? (
                      <button
                        type="button"
                        className="danger-text"
                        onClick={() => deleteMember(member.id)}
                      >
                        Desativar
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => saveMember({ ...member, active: true })}
                      >
                        Reativar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <h3 className="section-title">Nova conta</h3>
      <div className="form-card stack">
        <AccountForm
          submitLabel="Criar conta"
          includeRole
          onSubmit={async (input) => {
            await createStaffAccount(input)
            await reload()
          }}
        />
      </div>

      {editing && (
        <Sheet title={`Função de ${editing.name}`} onClose={() => setEditing(null)}>
          <div className="stack">
            <label className="field">
              <span>Função</span>
              <select
                value={editing.role}
                onChange={(event) =>
                  setEditing({ ...editing, role: event.target.value as TeamRole })
                }
              >
                <option value="gerente">Gerente</option>
                <option value="caixa">Caixa</option>
                <option value="garcom">Garçom</option>
                <option value="cozinha">Cozinha</option>
              </select>
            </label>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                saveMember(editing)
                setEditing(null)
              }}
            >
              Salvar função
            </button>
          </div>
        </Sheet>
      )}
    </>
  )
}
