import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { buscarLivroAtivo, buscarMembros, salvarNota, buscarNota } from '../lib/supabase'
import Navbar from '../components/Navbar'

const PERGUNTAS = [
  { campo: 'nota_livre', label: 'O que esse livro foi para você?', placeholder: 'Escreva livremente...', tipo: 'textarea' },
  { campo: 'frase_marcante', label: 'Qual a frase mais marcante para você?', placeholder: 'A frase que fica...', tipo: 'textarea' },
  { campo: 'pagina_frase', label: 'Em qual página está essa frase?', placeholder: 'Ex: 312', tipo: 'number' },
  { campo: 'momento_de_vida', label: 'Como você estava quando leu isso?', placeholder: 'O momento em que esse livro chegou na sua vida...', tipo: 'textarea' },
  { campo: 'para_quem', label: 'Para quem você recomendaria?', placeholder: 'Para quem esse livro seria especial...', tipo: 'text' },
]

export default function NotaPessoal() {
  const { grupoId } = useParams()
  const { user } = useAuth()
  const [livro, setLivro] = useState(null)
  const [membroAtual, setMembroAtual] = useState(null)
  const [nota, setNota] = useState({
    avaliacao: 0, nota_livre: '', frase_marcante: '',
    pagina_frase: '', momento_de_vida: '', recomendaria: '',
    para_quem: '', publica: false,
  })
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [toast, setToast] = useState('')

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const carregar = useCallback(async () => {
    try {
      const [l, ms] = await Promise.all([buscarLivroAtivo(grupoId), buscarMembros(grupoId)])
      setLivro(l)
      const membro = ms.find(m => m.user_id === user.id)
      setMembroAtual(membro)
      if (l && membro) {
        const n = await buscarNota(l.id, membro.id)
        if (n) setNota(n)
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [grupoId, user])

  useEffect(() => { carregar() }, [carregar])

  const handleSalvar = async () => {
    if (!livro || !membroAtual) return
    setSalvando(true)
    try {
      await salvarNota({
        livro_id: livro.id,
        membro_id: membroAtual.id,
        avaliacao: nota.avaliacao || null,
        nota_livre: nota.nota_livre || null,
        frase_marcante: nota.frase_marcante || null,
        pagina_frase: nota.pagina_frase ? parseInt(nota.pagina_frase) : null,
        momento_de_vida: nota.momento_de_vida || null,
        recomendaria: nota.recomendaria || null,
        para_quem: nota.para_quem || null,
        publica: nota.publica,
      })
      mostrarToast('Nota salva!')
    } catch (e) { console.error(e) }
    finally { setSalvando(false) }
  }

  if (loading) return (
    <div><Navbar grupoId={grupoId} />
      <div style={{ padding: '3rem 2rem' }}>
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 14, marginBottom: '1rem' }} />)}
      </div>
    </div>
  )

  return (
    <div>
      <Navbar grupoId={grupoId} />
      <div style={s.page}>
        <div style={s.header}>
          <p style={s.eyebrow}>{livro?.titulo ?? 'Nenhum livro ativo'}</p>
          <h1 style={s.title}>Minha nota pessoal</h1>
          <p style={s.subtitle}>Privada por padrão. Só você vê isso.</p>
        </div>

        {!livro && (
          <p style={{ color: 'rgba(240,244,248,0.4)' }}>Nenhum livro em leitura no momento.</p>
        )}

        {livro && (
          <>
            <div style={s.section}>
              <p style={s.sectionLabel}>Sua avaliação</p>
              <div style={s.stars}>
                {[1,2,3,4,5].map(n => (
                  <button key={n} style={s.star(nota.avaliacao >= n)} onClick={() => setNota(p => ({ ...p, avaliacao: n }))}>
                    ★
                  </button>
                ))}
              </div>
            </div>

            {PERGUNTAS.map(({ campo, label, placeholder, tipo }) => (
              <div key={campo} style={s.section}>
                <p style={s.sectionLabel}>{label}</p>
                {tipo === 'textarea' ? (
                  <textarea
                    className="input"
                    value={nota[campo] ?? ''}
                    onChange={e => setNota(p => ({ ...p, [campo]: e.target.value }))}
                    placeholder={placeholder}
                    rows={campo === 'nota_livre' ? 6 : 3}
                  />
                ) : (
                  <input
                    className="input"
                    type={tipo}
                    value={nota[campo] ?? ''}
                    onChange={e => setNota(p => ({ ...p, [campo]: e.target.value }))}
                    placeholder={placeholder}
                  />
                )}
              </div>
            ))}

            <div style={s.section}>
              <p style={s.sectionLabel}>Você recomendaria?</p>
              <div style={s.recRow}>
                {[
                  { val: 'sim', label: 'Sim' },
                  { val: 'depende', label: 'Depende' },
                  { val: 'nao', label: 'Não' },
                ].map(({ val, label }) => (
                  <button
                    key={val}
                    style={s.recBtn(nota.recomendaria === val)}
                    onClick={() => setNota(p => ({ ...p, recomendaria: val }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div style={s.section}>
              <label style={s.checkLabel}>
                <input
                  type="checkbox"
                  checked={nota.publica ?? false}
                  onChange={e => setNota(p => ({ ...p, publica: e.target.checked }))}
                  style={{ marginRight: '0.6rem' }}
                />
                <div>
                  <span style={{ fontSize: '0.9rem', color: '#F0F4F8' }}>
                    Compartilhar minha frase marcante no mural do grupo
                  </span>
                  <p style={{ fontSize: '0.75rem', color: 'rgba(240,244,248,0.4)', marginTop: '0.2rem' }}>
                    Só a frase marcante aparece — o restante permanece privado.
                  </p>
                </div>
              </label>
            </div>

            <button className="btn-primary" onClick={handleSalvar} disabled={salvando} style={{ marginTop: '0.5rem' }}>
              {salvando ? 'Salvando...' : 'Salvar nota'}
            </button>
          </>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

const s = {
  page: { maxWidth: 640, margin: '0 auto', padding: '2.5rem 1.5rem 6rem' },
  header: { marginBottom: '2.5rem' },
  eyebrow: { fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#F5A623', fontWeight: 500, marginBottom: '0.4rem' },
  title: { fontFamily: "'Fraunces', serif", fontSize: '2rem', fontWeight: 300, color: '#F0F4F8', marginBottom: '0.4rem' },
  subtitle: { fontSize: '0.82rem', color: 'rgba(240,244,248,0.35)' },
  section: { marginBottom: '2rem' },
  sectionLabel: { fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: '1rem', color: 'rgba(240,244,248,0.6)', marginBottom: '0.75rem' },
  stars: { display: 'flex', gap: '0.25rem' },
  star: (active) => ({
    background: 'none', border: 'none', fontSize: '2rem',
    color: active ? '#F5A623' : 'rgba(240,244,248,0.15)',
    cursor: 'pointer', padding: '0 0.1rem',
    transition: 'color 0.15s',
  }),
  recRow: { display: 'flex', gap: '0.75rem' },
  recBtn: (active) => ({
    padding: '0.6rem 1.25rem', borderRadius: 100,
    background: active ? 'rgba(245,166,35,0.15)' : 'rgba(168,200,232,0.08)',
    border: `1px solid ${active ? 'rgba(245,166,35,0.35)' : 'rgba(168,200,232,0.18)'}`,
    color: active ? '#F5A623' : 'rgba(240,244,248,0.6)',
    fontSize: '0.85rem', cursor: 'pointer',
    transition: 'all 0.15s',
  }),
  checkLabel: { display: 'flex', alignItems: 'flex-start', gap: '0.25rem', cursor: 'pointer' },
}