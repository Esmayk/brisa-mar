import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { useAuth } from '../../context/useAuth'
import { createStaffAccount } from '../../lib/auth/accounts'
import type { TeamMember, TeamRole } from '../../types/models'
import { AccountForm } from '../auth/AccountForm'

const ROLE_LABEL: Record<TeamRole, string> = {
  gerente: 'Gerente',
  caixa: 'Caixa',
  garcom: 'Garçom',
  cozinha: 'Cozinha',
}

export function TeamTab() {
  const { profile } = useAuth()
  const { state, saveMember, deleteMember, reload } = useAppStore()
  const [editing, setEditing] = useState<TeamMember | null>(null)

  return (
    <>
      <h2 className="section-title">Equipe</h2>
      <div className="card">
        {state.team.length === 0 ? (
          <div className="empty">Nenhuma conta cadastrada.</div>
        ) : (
          state.team.map((member) => (
            <div key={member.id} className="item-row">
              <div className="row">
                <div>
                  <strong>{member.name}</strong>
                  <div className="muted">
                    {member.username} · {ROLE_LABEL[member.role]}
                    {member.active ? '' : ' · desativada'}
                  </div>
                </div>
                {member.id !== profile?.id && (
                  <div className="stack">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => setEditing(member)}
                    >
                      Função
                    </button>
                    {member.active ? (
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => deleteMember(member.id)}
                      >
                        Desativar
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ghost-btn"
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

      <div className="card stack" style={{ padding: 14, marginTop: 12 }}>
        <h3 className="section-title" style={{ margin: 0 }}>
          Nova conta
        </h3>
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
        <div className="card stack" style={{ padding: 14, marginTop: 12 }}>
          <strong>Alterar função de {editing.name}</strong>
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
      )}
    </>
  )
}
