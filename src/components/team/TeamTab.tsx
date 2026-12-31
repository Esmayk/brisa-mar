import { useState } from 'react'
import { useAppStore } from '../../context/useAppStore'
import { createId } from '../../lib/ids'
import type { TeamRole } from '../../types/models'

const ROLE_LABEL: Record<TeamRole, string> = {
  gerente: 'Gerente',
  caixa: 'Caixa',
  garcom: 'Garçom',
  cozinha: 'Cozinha',
}

export function TeamTab() {
  const { state, saveMember, deleteMember, setActiveMember } = useAppStore()
  const [name, setName] = useState('')
  const [role, setRole] = useState<TeamRole>('garcom')

  const add = () => {
    if (!name.trim()) return
    saveMember({ id: createId('member'), name: name.trim(), role })
    setName('')
  }

  return (
    <>
      <h2 className="section-title">Equipe</h2>
      <div className="card">
        {state.team.length === 0 ? (
          <div className="empty">Cadastre quem está no atendimento hoje.</div>
        ) : (
          state.team.map((member) => (
            <div key={member.id} className="item-row">
              <div className="row">
                <div>
                  <strong>{member.name}</strong>
                  <div className="muted">{ROLE_LABEL[member.role]}</div>
                </div>
                <div className="stack">
                  <button
                    type="button"
                    className={state.activeMemberId === member.id ? 'primary-btn' : 'ghost-btn'}
                    onClick={() => setActiveMember(member.id)}
                  >
                    {state.activeMemberId === member.id ? 'Em turno' : 'Assumir turno'}
                  </button>
                  <button type="button" className="danger-btn" onClick={() => deleteMember(member.id)}>
                    Remover
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="card stack" style={{ padding: 14, marginTop: 12 }}>
        <label className="field">
          <span>Nome</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field">
          <span>Função</span>
          <select value={role} onChange={(event) => setRole(event.target.value as TeamRole)}>
            <option value="gerente">Gerente</option>
            <option value="caixa">Caixa</option>
            <option value="garcom">Garçom</option>
            <option value="cozinha">Cozinha</option>
          </select>
        </label>
        <button type="button" className="primary-btn" onClick={add}>
          Adicionar à equipe
        </button>
      </div>
    </>
  )
}
