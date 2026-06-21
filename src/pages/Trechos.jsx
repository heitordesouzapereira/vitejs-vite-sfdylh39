import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { buscarLivroAtivo, buscarMembros, adicionarTrecho, buscarTrechos, deletarTrecho, supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'

export default function Trechos() {
  const { grupoId } = useParams()
  const { user } = useAuth()
  const [livro, setLivro] = useState(null)
  const [trechos, setTrechos] = useState([])
  const [membros, setMembros] = useState([])
  const [membroAtual, setMembroAtual] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ pagina: '', texto: '', comentario: '', para_discussao: false })
  const [salvando, setSalvando] = useState(false)
  const [toast, setToast] = useState('')

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const carregar = useCallback(async () => {
    try {
      const [l, ms] = await Promise.all([buscarLivroAtivo(grupoId), buscarMembros(grupoId)])
      setLivro(l)
      setMembros(ms)
      setMembroAtual(ms.find(m => m.user_id === user.id))
      if (l) setTrechos(await buscarTrechos(l.id))
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [grupoId, user])

  useEffect(() => { carregar() }, [carregar])

  useEffect(() => {
    if (!livro) return
    const ch = supabase.channel(`trechos-${livro.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'trechos', filter: `livro_id=eq.${livro.id}` },
        async () => setTrechos(await buscarTrechos(livro.id))
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'trechos', filter: `livro_id=eq.${livro.id}` },
        async () => setTrechos(await buscarTrechos(livro.id))
      )
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [livro])

  const handleAdicionar = async () => {
    if (!form.texto.trim() || !form.pagina) return
    setSalvando(true)
    try {
      await adicionarTrecho({
        livro_id: livro.id,
        membro_id: membroAtual.id,
        pagina: parseInt(form.pagina),
        texto: form.texto.trim(),
        comentario: form.comentario.trim() || null,
        para_discussao: form.para_discussao,
      })
      setForm({ pagina: '', texto: '', comentario: '', para_discussao: false })
      setShowForm(false)
      mostrarToast('Trecho adicionado!')
    } catch (e) { console.error(e) }
    finally { setSalvando(false) }
  }

  const handleDeletar = async (id) => {
    try {
      await deletarTrecho(id)
      mostrarToast('Trecho removido.')
    } catch (e) { console.error(e) }
  }

  const trechosDiscussao = trechos.filter(t => t.para_discussao)
  const trechosPorPagina = [...trechos].sort((a, b) => a.pagina - b.pagina)

  if (loading) return (
    <div><Navbar grupoId={grupoId} />
      <div style={{ padding: '3rem 2rem' }}>
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 14, marginBottom: '0.75rem' }} />)}
      </div>
    </div>
  )

  return (
    <div>
      <Navbar grupoId={grupoId} />
      <div style={s.page}>
        <div style={s.header}>
          <div>
            <p style={s.eyebrow}>{livro?.titulo ?? 'Nenhum livro ativo'}</p>
            <h1 style={s.title}>Mural de trechos</h1>
          </div>
          {livro && membroAtual && (
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              + Adicionar trecho
            </button>
          )}
        </div>

        {!livro && (
          <p style={{ color: 'rgba(240,244,248,0.4)', fontSize: '0.9rem' }}>
            Nenhum livro em leitura no momento.
          </p>
        )}

        {trechosDiscussao.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <p className="section-label">💬 Para discutir no encontro</p>
            <div style={s.grid}>
              {trechosDiscussao.map(t => (
                <TrechoCard key={t.id} trecho={t} membroAtual={membroAtual} onDeletar={handleDeletar} destaque />
              ))}
            </div>
          </div>
        )}

        {trechosPorPagina.length > 0 && (
          <div>
            <p className="section-label">Todos os trechos · ordenados por página</p>
            <div style={s.grid}>
              {trechosPorPagina.map(t => (
                <TrechoCard key={t.id} trecho={t} membroAtual={membroAtual} onDeletar={handleDeletar} />
              ))}
            </div>
          </div>
        )}

        {livro && trechos.length === 0 && !showForm && (
          <div style={s.empty}>
            <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📖</p>
            <p style={{ color: 'rgba(240,244,248,0.4)', fontSize: '0.9rem' }}>
              Nenhum trecho ainda. Seja o primeiro a marcar algo.
            </p>
          </div>
        )}

        {showForm && (
          <div style={s.overlay} onClick={() => setShowForm(false)}>
            <div style={s.modal} onClick={e => e.stopPropagation()}>
              <h3 style={s.modalTitle}>Adicionar trecho</h3>
              <div className="input-group">
                <label className="input-label">Página</label>
                <input className="input" type="number" value={form.pagina}
                  onChange={e => setForm(p => ({ ...p, pagina: e.target.value }))}
                  placeholder="ex: 142" autoFocus />
              </div>
              <div className="input-group">
                <label className="input-label">Trecho</label>
                <textarea className="input" value={form.texto}
                  onChange={e => setForm(p => ({ ...p, texto: e.target.value }))}
                  placeholder="Cole ou escreva o trecho aqui..." rows={5} />
              </div>
              <div className="input-group">
                <label className="input-label">Seu comentário (opcional)</label>
                <input className="input" value={form.comentario}
                  onChange={e => setForm(p => ({ ...p, comentario: e.target.value }))}
                  placeholder="Por que esse trecho te marcou?" />
              </div>
              <label style={s.checkLabel}>
                <input type="checkbox" checked={form.para_discussao}
                  onChange={e => setForm(p => ({ ...p, para_discussao: e.target.checked }))}
                  style={{ marginRight: '0.5rem' }} />
                <span style={{ fontSize: '0.85rem', color: 'rgba(240,244,248,0.7)' }}>
                  Marcar para discutir no encontro
                </span>
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button className="btn-primary" onClick={handleAdicionar} disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Adicionar'}
                </button>
                <button className="btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
              </div>
            </div>
          </div>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function TrechoCard({ trecho, membroAtual, onDeletar, destaque }) {
  const ehMeu = trecho.membro_id === membroAtual?.id
  return (
    <div style={{ ...s.trechoCard, ...(destaque ? s.trechoDestaque : {}) }}>
      <span style={s.quoteMark}>"</span>
      <p style={s.trechoTexto}>{trecho.texto}</p>
      {trecho.comentario && (
        <p style={s.trechoComentario}>— {trecho.comentario}</p>
      )}
      <div style={s.trechoFooter}>
        <div style={s.trechoLeitor}>
          <div className="avatar avatar-sm">
            {trecho.membro?.avatar_url
              ? <img src={trecho.membro.avatar_url} alt="" style={{ borderRadius: '50%' }} />
              : trecho.membro?.nome?.[0]
            }
          </div>
          <span style={s.trechoNome}>{trecho.membro?.nome}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={s.trechoPag}>pág. {trecho.pagina}</span>
          {ehMeu && (
            <button style={s.deleteBtn} onClick={() => onDeletar(trecho.id)}>×</button>
          )}
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { maxWidth: 800, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '2.5rem', flexWrap: 'wrap' },
  eyebrow: { fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#F5A623', fontWeight: 500, marginBottom: '0.4rem' },
  title: { fontFamily: "'Fraunces', serif", fontSize: '1.8rem', fontWeight: 300, color: '#F0F4F8' },
  grid: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  trechoCard: {
    background: 'rgba(168,200,232,0.08)', border: '1px solid rgba(168,200,232,0.15)',
    borderRadius: 14, padding: '1.5rem', position: 'relative',
  },
  trechoDestaque: {
    borderColor: 'rgba(245,166,35,0.25)', background: 'rgba(245,166,35,0.05)',
  },
  quoteMark: { fontFamily: "'Fraunces', serif", fontSize: '2.5rem', lineHeight: 0.5, color: '#F5A623', opacity: 0.2, display: 'block', marginBottom: '0.75rem' },
  trechoTexto: { fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: '0.95rem', lineHeight: 1.7, color: 'rgba(240,244,248,0.85)', marginBottom: '0.75rem' },
  trechoComentario: { fontSize: '0.8rem', color: 'rgba(240,244,248,0.45)', marginBottom: '1rem', fontStyle: 'italic' },
  trechoFooter: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  trechoLeitor: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  trechoNome: { fontSize: '0.75rem', color: 'rgba(240,244,248,0.5)' },
  trechoPag: { fontSize: '0.7rem', color: 'rgba(240,244,248,0.3)', letterSpacing: '0.04em' },
  deleteBtn: { background: 'none', border: 'none', color: 'rgba(248,113,113,0.5)', fontSize: '1.1rem', cursor: 'pointer', lineHeight: 1, padding: '0 0.25rem' },
  empty: { textAlign: 'center', padding: '3rem 0' },
  checkLabel: { display: 'flex', alignItems: 'center', cursor: 'pointer', userSelect: 'none' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem', backdropFilter: 'blur(4px)' },
  modal: { background: '#1B2F4E', border: '1px solid rgba(168,200,232,0.2)', borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 500 },
  modalTitle: { fontFamily: "'Fraunces', serif", fontSize: '1.3rem', fontWeight: 400, marginBottom: '1.25rem', color: '#F0F4F8' },
}