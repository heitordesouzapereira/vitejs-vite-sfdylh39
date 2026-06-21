import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  buscarGrupo, buscarLivroAtivo, buscarProgressos, buscarMembros,
  criarLivro, atualizarProgresso, entrarNoGrupo, supabase
} from '../lib/supabase'
import { differenceInDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Navbar from '../components/Navbar'

export default function GrupoHome() {
  const { grupoId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [grupo, setGrupo] = useState(null)
  const [livro, setLivro] = useState(null)
  const [progressos, setProgressos] = useState([])
  const [membros, setMembros] = useState([])
  const [membroAtual, setMembroAtual] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showNovoLivro, setShowNovoLivro] = useState(false)
  const [showProgresso, setShowProgresso] = useState(false)
  const [paginaInput, setPaginaInput] = useState('')
  const [novoLivro, setNovoLivro] = useState({ titulo: '', autor: '', total_paginas: '', data_encontro: '' })
  const [salvando, setSalvando] = useState(false)
  const [toast, setToast] = useState('')

  const isAdmin = grupo?.admin_id === user?.id

  const mostrarToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const carregar = useCallback(async () => {
    try {
      const [g, ms] = await Promise.all([buscarGrupo(grupoId), buscarMembros(grupoId)])
      setGrupo(g)
      setMembros(ms)

      let membro = ms.find(m => m.user_id === user.id)
      if (!membro) {
        membro = await entrarNoGrupo(
          grupoId, user.id,
          user.user_metadata?.full_name ?? 'Leitor',
          user.user_metadata?.avatar_url ?? null
        )
        setMembros(prev => [...prev, membro])
      }
      setMembroAtual(membro)

      const l = await buscarLivroAtivo(grupoId)
      setLivro(l)
      if (l) {
        const ps = await buscarProgressos(l.id)
        setProgressos(ps)
        const meuP = ps.find(p => p.membro_id === membro?.id)
        if (meuP) setPaginaInput(String(meuP.pagina_atual))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [grupoId, user])

  useEffect(() => { carregar() }, [carregar])

  useEffect(() => {
    if (!livro) return
    const channel = supabase
      .channel(`progresso-${livro.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'progresso', filter: `livro_id=eq.${livro.id}` },
        async () => {
          const ps = await buscarProgressos(livro.id)
          setProgressos(ps)
        }
      )
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [livro])

  const handleCriarLivro = async () => {
    if (!novoLivro.titulo || !novoLivro.autor || !novoLivro.total_paginas) return
    setSalvando(true)
    try {
      const l = await criarLivro({
        grupo_id: grupoId,
        titulo: novoLivro.titulo,
        autor: novoLivro.autor,
        total_paginas: parseInt(novoLivro.total_paginas),
        data_inicio: new Date().toISOString().split('T')[0],
        data_encontro: novoLivro.data_encontro || null,
        status: 'ativo',
      })
      setLivro(l)
      setShowNovoLivro(false)
      setNovoLivro({ titulo: '', autor: '', total_paginas: '', data_encontro: '' })
    } catch (e) {
      console.error(e)
    } finally {
      setSalvando(false)
    }
  }

  const handleAtualizarProgresso = async () => {
    const pagina = parseInt(paginaInput)
    if (!pagina || pagina < 0 || pagina > livro.total_paginas) return
    setSalvando(true)
    try {
      await atualizarProgresso(livro.id, membroAtual.id, pagina)
      setShowProgresso(false)
      mostrarToast('Progresso atualizado!')
    } catch (e) {
      console.error(e)
    } finally {
      setSalvando(false)
    }
  }

  const mediaGrupo = progressos.length
    ? Math.round(progressos.reduce((s, p) => s + p.pagina_atual, 0) / progressos.length)
    : 0

  const percentual = livro ? Math.round((mediaGrupo / livro.total_paginas) * 100) : 0

  const diasAteEncontro = livro?.data_encontro
    ? differenceInDays(parseISO(livro.data_encontro), new Date())
    : null

  const paginasRestantes = livro ? livro.total_paginas - mediaGrupo : 0
  const pagsPorDia = diasAteEncontro > 0
    ? Math.ceil(paginasRestantes / diasAteEncontro)
    : null

  const getStatus = (pagina) => {
    if (!livro) return 'normal'
    const pct = pagina / livro.total_paginas
    const mediaPct = mediaGrupo / livro.total_paginas
    if (pct > mediaPct + 0.05) return 'ahead'
    if (pct < mediaPct - 0.08) return 'behind'
    return 'normal'
  }

  const meuProgresso = progressos.find(p => p.membro_id === membroAtual?.id)

  if (loading) return (
    <div>
      <Navbar grupoId={grupoId} />
      <div style={{ padding: '3rem 2rem' }}>
        <div className="skeleton" style={{ height: 200, borderRadius: 20, marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: 100, borderRadius: 14 }} />
      </div>
    </div>
  )

  return (
    <div>
      <Navbar grupoId={grupoId} />
      <div style={s.page}>

        <div style={s.header}>
          <p style={s.eyebrow}>{grupo?.nome}</p>
          {isAdmin && (
            <button style={s.idBtn} onClick={() => { navigator.clipboard.writeText(grupoId); mostrarToast('ID copiado!') }}>
              ID: {grupoId.slice(0,8)}… · copiar
            </button>
          )}
        </div>

        {!livro && (
          <div style={s.emptyLivro}>
            <p style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🐧</p>
            <p style={s.emptyTitle}>Nenhum livro em leitura</p>
            <p style={s.emptyDesc}>
              {isAdmin ? 'Adicione o próximo livro para começar.' : 'Aguarde o administrador adicionar um livro.'}
            </p>
            {isAdmin && (
              <button className="btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setShowNovoLivro(true)}>
                + Adicionar livro
              </button>
            )}
          </div>
        )}

        {livro && (
          <>
            <div style={s.bookCard} className="card">
              <div style={s.bookSpine} />
              <div style={{ flex: 1 }}>
                <h2 style={s.bookTitle}>{livro.titulo}</h2>
                <p style={s.bookAuthor}>{livro.autor} · {livro.total_paginas} páginas</p>
                <p className="section-label" style={{ marginTop: '1.25rem' }}>Progresso médio do grupo</p>
                <div className="progress-wrap" style={{ marginBottom: '1rem' }}>
                  <div className="progress-fill" style={{ width: `${percentual}%` }} />
                </div>
                <div style={s.metaRow}>
                  <Stat value={mediaGrupo} label="página média" />
                  <Stat value={`${percentual}%`} label="concluído" />
                  {pagsPorDia && <Stat value={`${pagsPorDia}/dia`} label="ritmo necessário" />}
                </div>
              </div>
              <div style={s.bookRight}>
                {livro.data_encontro && (
                  <>
                    <p style={s.meetLabel}>Próximo encontro</p>
                    <p style={s.meetDate}>
                      {format(parseISO(livro.data_encontro), "d 'de' MMM", { locale: ptBR })}
                    </p>
                    {diasAteEncontro !== null && (
                      <p style={s.meetDays}>em {diasAteEncontro} dias</p>
                    )}
                  </>
                )}
                <button
                  className="btn-primary"
                  style={{ marginTop: '1.25rem', fontSize: '0.8rem', padding: '0.6rem 1rem' }}
                  onClick={() => setShowProgresso(true)}
                >
                  Atualizar página
                </button>
                {isAdmin && (
                  <button
                    style={s.encerrarBtn}
                    onClick={() => navigate(`/grupo/${grupoId}/encerramento`)}
                  >
                    Encerrar livro
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <p className="section-label">Leitores</p>
              <div style={s.membrosGrid}>
                {membros.map(m => {
                  const prog = progressos.find(p => p.membro_id === m.id)
                  const pagina = prog?.pagina_atual ?? 0
                  const pct = livro ? Math.round((pagina / livro.total_paginas) * 100) : 0
                  const status = getStatus(pagina)
                  return (
                    <div key={m.id} style={s.membroCard} className="card-sm">
                      <div className="avatar avatar-md" style={{ flexShrink: 0 }}>
                        {m.avatar_url
                          ? <img src={m.avatar_url} alt={m.nome} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                          : m.nome[0]
                        }
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={s.membroNome}>{m.nome} {m.id === membroAtual?.id ? '(você)' : ''}</p>
                        <p style={s.membroPag}>
                          {pagina === 0 ? 'ainda não começou' : `pág. ${pagina} · ${pct}%`}
                        </p>
                        <div className="progress-wrap" style={{ marginTop: '0.5rem' }}>
                          <div className={`progress-fill ${status}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {showNovoLivro && (
          <div style={s.overlay} onClick={() => setShowNovoLivro(false)}>
            <div style={s.modal} onClick={e => e.stopPropagation()}>
              <h3 style={s.modalTitle}>Adicionar livro</h3>
              {['titulo', 'autor'].map(campo => (
                <div className="input-group" key={campo}>
                  <label className="input-label">{campo === 'titulo' ? 'Título' : 'Autor'}</label>
                  <input
                    className="input"
                    value={novoLivro[campo]}
                    onChange={e => setNovoLivro(p => ({ ...p, [campo]: e.target.value }))}
                  />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Total de páginas</label>
                  <input className="input" type="number" value={novoLivro.total_paginas}
                    onChange={e => setNovoLivro(p => ({ ...p, total_paginas: e.target.value }))} />
                </div>
                <div className="input-group">
                  <label className="input-label">Data do encontro</label>
                  <input className="input" type="date" value={novoLivro.data_encontro}
                    onChange={e => setNovoLivro(p => ({ ...p, data_encontro: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button className="btn-primary" onClick={handleCriarLivro} disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Adicionar'}
                </button>
                <button className="btn-ghost" onClick={() => setShowNovoLivro(false)}>Cancelar</button>
              </div>
            </div>
          </div>
        )}

        {showProgresso && (
          <div style={s.overlay} onClick={() => setShowProgresso(false)}>
            <div style={s.modal} onClick={e => e.stopPropagation()}>
              <h3 style={s.modalTitle}>Onde você está?</h3>
              <p style={s.modalDesc}>Você está na página {meuProgresso?.pagina_atual ?? 0} de {livro?.total_paginas}.</p>
              <div className="input-group" style={{ marginTop: '1rem' }}>
                <label className="input-label">Página atual</label>
                <input
                  className="input"
                  type="number"
                  value={paginaInput}
                  onChange={e => setPaginaInput(e.target.value)}
                  min={0}
                  max={livro?.total_paginas}
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && handleAtualizarProgresso()}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn-primary" onClick={handleAtualizarProgresso} disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Atualizar'}
                </button>
                <button className="btn-ghost" onClick={() => setShowProgresso(false)}>Cancelar</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

const Stat = ({ value, label }) => (
  <div>
    <div style={{ fontFamily: "'Fraunces', serif", fontSize: '1.4rem', fontWeight: 300, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: '0.7rem', color: 'rgba(240,244,248,0.45)', marginTop: '0.2rem' }}>{label}</div>
  </div>
)

const s = {
  page: { maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' },
  eyebrow: {
    fontFamily: "'Fraunces', serif", fontSize: '1.5rem',
    fontWeight: 300, color: '#F0F4F8',
  },
  idBtn: {
    background: 'rgba(168,200,232,0.08)', border: '1px solid rgba(168,200,232,0.18)',
    borderRadius: 8, padding: '0.4rem 0.75rem', fontSize: '0.72rem',
    color: 'rgba(168,200,232,0.6)', cursor: 'pointer',
  },
  bookCard: {
    display: 'flex', gap: '1.5rem', alignItems: 'flex-start',
  },
  bookSpine: {
    width: 12, minHeight: 120, flexShrink: 0,
    background: 'linear-gradient(180deg, #F5A623 0%, #d4821a 100%)',
    borderRadius: 3, marginTop: 4,
  },
  bookTitle: {
    fontFamily: "'Fraunces', serif", fontSize: '1.5rem', fontWeight: 400,
    marginBottom: '0.2rem', color: '#F0F4F8',
  },
  bookAuthor: { fontSize: '0.85rem', color: '#A8C8E8' },
  metaRow: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  bookRight: { textAlign: 'right', flexShrink: 0, minWidth: 130 },
  meetLabel: { fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#A8C8E8', opacity: 0.6 },
  meetDate: { fontFamily: "'Fraunces', serif", fontSize: '1.05rem', color: '#F5A623', marginTop: '0.2rem' },
  meetDays: { fontSize: '0.75rem', color: 'rgba(240,244,248,0.35)', marginTop: '0.15rem' },
  encerrarBtn: {
    display: 'block', marginTop: '0.5rem', background: 'none',
    border: 'none', fontSize: '0.75rem', color: 'rgba(240,244,248,0.3)',
    cursor: 'pointer', textAlign: 'right', padding: 0,
    textDecoration: 'underline',
  },
  membrosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '0.75rem',
  },
  membroCard: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  membroNome: { fontSize: '0.875rem', fontWeight: 500, color: '#F0F4F8', marginBottom: '0.1rem' },
  membroPag: { fontSize: '0.72rem', color: 'rgba(240,244,248,0.4)' },
  emptyLivro: { textAlign: 'center', padding: '4rem 2rem' },
  emptyTitle: { fontFamily: "'Fraunces', serif", fontSize: '1.4rem', fontWeight: 300, marginBottom: '0.5rem' },
  emptyDesc: { fontSize: '0.9rem', color: 'rgba(240,244,248,0.45)' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 200, padding: '1rem',
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: '#1B2F4E', border: '1px solid rgba(168,200,232,0.2)',
    borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 460,
  },
  modalTitle: {
    fontFamily: "'Fraunces', serif", fontSize: '1.3rem',
    fontWeight: 400, marginBottom: '1.25rem', color: '#F0F4F8',
  },
  modalDesc: { fontSize: '0.85rem', color: 'rgba(240,244,248,0.5)', marginBottom: '0.5rem' },
}