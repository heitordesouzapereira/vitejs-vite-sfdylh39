import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { buscarGruposDoUsuario, criarGrupo, entrarNoGrupo, buscarGrupo } from '../lib/supabase'
import Navbar from '../components/Navbar'

export default function Grupos() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCriar, setShowCriar] = useState(false)
  const [showEntrar, setShowEntrar] = useState(false)
  const [nomeGrupo, setNomeGrupo] = useState('')
  const [codigoEntrar, setCodigoEntrar] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (user) carregarGrupos()
  }, [user])

  const carregarGrupos = async () => {
    try {
      const data = await buscarGruposDoUsuario(user.id)
      setGrupos(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleCriar = async () => {
    if (!nomeGrupo.trim()) return
    setSalvando(true)
    setErro('')
    try {
      const grupo = await criarGrupo(nomeGrupo.trim(), user.id)
      await entrarNoGrupo(
        grupo.id, user.id,
        user.user_metadata?.full_name ?? 'Leitor',
        user.user_metadata?.avatar_url ?? null
      )
      navigate(`/grupo/${grupo.id}`)
    } catch (e) {
      setErro('Erro ao criar grupo. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  const handleEntrar = async () => {
    if (!codigoEntrar.trim()) return
    setSalvando(true)
    setErro('')
    try {
      const grupo = await buscarGrupo(codigoEntrar.trim())
      if (!grupo) { setErro('Grupo não encontrado.'); return }
      await entrarNoGrupo(
        grupo.id, user.id,
        user.user_metadata?.full_name ?? 'Leitor',
        user.user_metadata?.avatar_url ?? null
      )
      navigate(`/grupo/${grupo.id}`)
    } catch (e) {
      setErro('ID de grupo inválido ou não encontrado.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div style={s.page}>
        <div style={s.header}>
          <p style={s.eyebrow}>Meus grupos</p>
          <h1 style={s.title}>Seus iglus de leitura</h1>
        </div>

        {loading ? (
          <div style={s.grid}>
            {[1,2].map(i => <div key={i} className="skeleton" style={s.skCard} />)}
          </div>
        ) : (
          <>
            {grupos.length > 0 && (
              <div style={s.grid}>
                {grupos.map(g => (
                  <button key={g.id} style={s.grupoCard} onClick={() => navigate(`/grupo/${g.id}`)}>
                    <div style={s.grupoIcone}>🐧</div>
                    <div>
                      <p style={s.grupoNome}>{g.nome}</p>
                      <p style={s.grupoSub}>Entrar no iglu</p>
                    </div>
                    <span style={s.arrow}>→</span>
                  </button>
                ))}
              </div>
            )}

            {grupos.length === 0 && !showCriar && !showEntrar && (
              <div style={s.empty}>
                <p style={s.emptyText}>Você ainda não faz parte de nenhum grupo.</p>
              </div>
            )}
          </>
        )}

        {!showCriar && !showEntrar && (
          <div style={s.actions}>
            <button className="btn-primary" onClick={() => setShowCriar(true)}>
              + Criar grupo
            </button>
            <button className="btn-ghost" onClick={() => setShowEntrar(true)}>
              Entrar com código
            </button>
          </div>
        )}

        {showCriar && (
          <div className="card" style={s.form}>
            <h3 style={s.formTitle}>Criar novo grupo</h3>
            <div className="input-group">
              <label className="input-label">Nome do grupo</label>
              <input
                className="input"
                placeholder="Ex: Clube do Livro das Quintas"
                value={nomeGrupo}
                onChange={e => setNomeGrupo(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCriar()}
                autoFocus
              />
            </div>
            {erro && <p style={s.erro}>{erro}</p>}
            <div style={s.formActions}>
              <button className="btn-primary" onClick={handleCriar} disabled={salvando}>
                {salvando ? 'Criando...' : 'Criar grupo'}
              </button>
              <button className="btn-ghost" onClick={() => { setShowCriar(false); setErro('') }}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {showEntrar && (
          <div className="card" style={s.form}>
            <h3 style={s.formTitle}>Entrar em um grupo</h3>
            <p style={s.formDesc}>Peça o ID do grupo para o administrador.</p>
            <div className="input-group">
              <label className="input-label">ID do grupo</label>
              <input
                className="input"
                placeholder="Cole o ID aqui"
                value={codigoEntrar}
                onChange={e => setCodigoEntrar(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleEntrar()}
                autoFocus
              />
            </div>
            {erro && <p style={s.erro}>{erro}</p>}
            <div style={s.formActions}>
              <button className="btn-primary" onClick={handleEntrar} disabled={salvando}>
                {salvando ? 'Entrando...' : 'Entrar'}
              </button>
              <button className="btn-ghost" onClick={() => { setShowEntrar(false); setErro('') }}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page: { maxWidth: 700, margin: '0 auto', padding: '3rem 1.5rem' },
  header: { marginBottom: '2.5rem' },
  eyebrow: {
    fontSize: '0.72rem', letterSpacing: '0.14em',
    textTransform: 'uppercase', color: '#F5A623',
    fontWeight: 500, marginBottom: '0.5rem',
  },
  title: {
    fontFamily: "'Fraunces', serif", fontSize: '2rem',
    fontWeight: 300, color: '#F0F4F8',
  },
  grid: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' },
  skCard: { height: 72, borderRadius: 14 },
  grupoCard: {
    display: 'flex', alignItems: 'center', gap: '1rem',
    background: 'rgba(168,200,232,0.08)',
    border: '1px solid rgba(168,200,232,0.18)',
    borderRadius: 14, padding: '1.25rem 1.5rem',
    cursor: 'pointer', textAlign: 'left',
    transition: 'border-color 0.2s, background 0.2s',
    width: '100%',
  },
  grupoIcone: { fontSize: '1.5rem' },
  grupoNome: {
    fontFamily: "'Fraunces', serif", fontSize: '1.05rem',
    color: '#F0F4F8', marginBottom: '0.15rem',
  },
  grupoSub: { fontSize: '0.75rem', color: 'rgba(240,244,248,0.4)' },
  arrow: { marginLeft: 'auto', color: 'rgba(168,200,232,0.4)', fontSize: '1.1rem' },
  empty: { textAlign: 'center', padding: '2rem 0' },
  emptyText: { color: 'rgba(240,244,248,0.4)', fontSize: '0.9rem' },
  actions: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  form: { marginTop: '2rem', maxWidth: 480 },
  formTitle: {
    fontFamily: "'Fraunces', serif", fontSize: '1.25rem',
    fontWeight: 400, marginBottom: '1.25rem', color: '#F0F4F8',
  },
  formDesc: { fontSize: '0.85rem', color: 'rgba(240,244,248,0.5)', marginBottom: '1rem' },
  formActions: { display: 'flex', gap: '0.75rem', marginTop: '0.5rem' },
  erro: { fontSize: '0.8rem', color: '#f87171', marginBottom: '0.75rem' },
}