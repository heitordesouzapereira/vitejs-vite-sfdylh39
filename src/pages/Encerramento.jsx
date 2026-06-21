import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  buscarLivroAtivo, buscarMembros, buscarTrechos,
  buscarNota, buscarTodasNotas, encerrarLivro
} from '../lib/supabase'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { PinguimCostas } from '../components/Ilustracoes'
import Navbar from '../components/Navbar'
import jsPDF from 'jspdf'

export default function Encerramento() {
  const { grupoId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [livro, setLivro] = useState(null)
  const [membros, setMembros] = useState([])
  const [membroAtual, setMembroAtual] = useState(null)
  const [trechos, setTrechos] = useState([])
  const [minhaNotaRaw, setMinhaNotaRaw] = useState(null)
  const [notasPublicas, setNotasPublicas] = useState([])
  const [loading, setLoading] = useState(true)
  const [encerrando, setEncerrando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [toast, setToast] = useState('')

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const carregar = useCallback(async () => {
    try {
      const [l, ms] = await Promise.all([buscarLivroAtivo(grupoId), buscarMembros(grupoId)])
      setLivro(l)
      setMembros(ms)
      const membro = ms.find(m => m.user_id === user.id)
      setMembroAtual(membro)
      if (l && membro) {
        const [ts, minhaN, notasPub] = await Promise.all([
          buscarTrechos(l.id),
          buscarNota(l.id, membro.id),
          buscarTodasNotas(l.id),
        ])
        setTrechos(ts)
        setMinhaNotaRaw(minhaN)
        setNotasPublicas(notasPub)
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [grupoId, user])

  useEffect(() => { carregar() }, [carregar])

  const gerarPDF = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    const meusTrechos = trechos.filter(t => t.membro_id === membroAtual?.id)
    const W = 210
    let y = 20

    const addText = (text, x, size, color, bold) => {
      doc.setFontSize(size)
      doc.setTextColor(...color)
      if (bold) doc.setFont('helvetica', 'bold')
      else doc.setFont('helvetica', 'normal')
      const lines = doc.splitTextToSize(String(text ?? ''), W - x * 2)
      doc.text(lines, x, y)
      y += lines.length * (size * 0.45) + 3
    }

    const checkPage = (needed = 20) => {
      if (y + needed > 275) { doc.addPage(); y = 20 }
    }

    doc.setFillColor(27, 47, 78)
    doc.rect(0, 0, W, 297, 'F')
    doc.setFontSize(28); doc.setTextColor(240, 244, 248); doc.setFont('helvetica', 'bold')
    doc.text('IGLU-PO', W / 2, 40, { align: 'center' })
    doc.setFontSize(11); doc.setTextColor(168, 200, 232); doc.setFont('helvetica', 'normal')
    doc.text('de Leitura', W / 2, 48, { align: 'center' })
    doc.setDrawColor(245, 166, 35); doc.setLineWidth(0.5)
    doc.line(20, 55, W - 20, 55)
    doc.setFontSize(20); doc.setTextColor(240, 244, 248); doc.setFont('helvetica', 'normal')
    doc.text(livro?.titulo ?? '', W / 2, 75, { align: 'center' })
    doc.setFontSize(12); doc.setTextColor(168, 200, 232)
    doc.text(livro?.autor ?? '', W / 2, 85, { align: 'center' })
    doc.setFontSize(10); doc.setTextColor(120, 150, 180)
    doc.text(membroAtual?.nome ?? '', W / 2, 100, { align: 'center' })
    doc.text(`${format(parseISO(livro?.data_inicio ?? new Date().toISOString()), "MMM yyyy", { locale: ptBR })} – ${format(new Date(), "MMM yyyy", { locale: ptBR })}`, W / 2, 108, { align: 'center' })

    doc.addPage()
    doc.setFillColor(27, 47, 78); doc.rect(0, 0, W, 297, 'F')
    y = 25
    addText('Minha nota pessoal', 20, 18, [240, 244, 248], true)
    y += 5

    if (minhaNotaRaw?.avaliacao) {
      addText('★'.repeat(minhaNotaRaw.avaliacao) + '☆'.repeat(5 - minhaNotaRaw.avaliacao), 20, 14, [245, 166, 35])
      y += 3
    }
    if (minhaNotaRaw?.nota_livre) {
      checkPage()
      addText('O que esse livro foi para mim', 20, 9, [168, 200, 232])
      addText(minhaNotaRaw.nota_livre, 20, 11, [210, 220, 235])
      y += 5
    }
    if (minhaNotaRaw?.frase_marcante) {
      checkPage(30)
      addText('Frase que fica', 20, 9, [168, 200, 232])
      doc.setFont('helvetica', 'italic')
      addText(`"${minhaNotaRaw.frase_marcante}"`, 20, 12, [240, 244, 248])
      if (minhaNotaRaw.pagina_frase) addText(`pág. ${minhaNotaRaw.pagina_frase}`, 20, 9, [120, 150, 180])
      y += 5
    }
    if (minhaNotaRaw?.momento_de_vida) {
      checkPage()
      addText('Como eu estava quando li', 20, 9, [168, 200, 232])
      addText(minhaNotaRaw.momento_de_vida, 20, 11, [210, 220, 235])
      y += 5
    }
    if (minhaNotaRaw?.recomendaria) {
      checkPage()
      addText('Recomendaria?', 20, 9, [168, 200, 232])
      addText(minhaNotaRaw.recomendaria.charAt(0).toUpperCase() + minhaNotaRaw.recomendaria.slice(1), 20, 11, [240, 244, 248])
      if (minhaNotaRaw.para_quem) addText(`Para: ${minhaNotaRaw.para_quem}`, 20, 10, [168, 200, 232])
    }

    if (meusTrechos.length > 0) {
      doc.addPage()
      doc.setFillColor(27, 47, 78); doc.rect(0, 0, W, 297, 'F')
      y = 25
      addText('Meus trechos', 20, 18, [240, 244, 248], true)
      y += 5
      meusTrechos.forEach(t => {
        checkPage(35)
        doc.setDrawColor(245, 166, 35, 0.3); doc.setLineWidth(0.3)
        doc.line(20, y, W - 20, y)
        y += 5
        addText(`pág. ${t.pagina}`, 20, 8, [120, 150, 180])
        doc.setFont('helvetica', 'italic')
        addText(t.texto, 20, 11, [210, 220, 235])
        if (t.comentario) addText(`— ${t.comentario}`, 20, 10, [168, 200, 232])
        y += 4
      })
    }

    doc.addPage()
    doc.setFillColor(27, 47, 78); doc.rect(0, 0, W, 297, 'F')
    y = 100
    addText('Lemos juntos', W / 2, 10, [168, 200, 232])
    doc.setFontSize(16); doc.setFont('helvetica', 'normal'); doc.setTextColor(240, 244, 248)
    doc.text(livro?.titulo ?? '', W / 2, y, { align: 'center' }); y += 10
    doc.setFontSize(10); doc.setTextColor(120, 150, 180)
    membros.forEach(m => { doc.text(m.nome, W / 2, y, { align: 'center' }); y += 7 })

    doc.save(`iglupo-${(livro?.titulo ?? 'livro').replace(/\s/g, '-').toLowerCase()}.pdf`)
    mostrarToast('PDF baixado!')
  }

  const handleEncerrar = async () => {
    if (!confirmando) { setConfirmando(true); return }
    setEncerrando(true)
    try {
      await encerrarLivro(livro.id)
      mostrarToast('Livro encerrado. Até o próximo iglu!')
      setTimeout(() => navigate(`/grupo/${grupoId}`), 2000)
    } catch (e) { console.error(e) }
    finally { setEncerrando(false) }
  }

  if (loading) return (
    <div><Navbar grupoId={grupoId} />
      <div style={{ padding: '3rem 2rem' }}>
        <div className="skeleton" style={{ height: 300, borderRadius: 20 }} />
      </div>
    </div>
  )

  const frasesMural = [
    ...(minhaNotaRaw?.frase_marcante ? [{ nome: membroAtual?.nome, frase: minhaNotaRaw.frase_marcante, pagina: minhaNotaRaw.pagina_frase, avatar: membroAtual?.avatar_url }] : []),
    ...notasPublicas.filter(n => n.membro_id !== membroAtual?.id && n.frase_marcante).map(n => ({
      nome: n.membro?.nome, frase: n.frase_marcante, pagina: n.pagina_frase, avatar: n.membro?.avatar_url
    }))
  ]

  const membrosSesFrase = membros.filter(m =>
    m.id !== membroAtual?.id &&
    !notasPublicas.some(n => n.membro_id === m.id && n.frase_marcante)
  )

  return (
    <div style={{ background: 'linear-gradient(160deg, #0f1e33 0%, #1B2F4E 40%, #1a2c47 100%)', minHeight: '100vh' }}>
      <Navbar grupoId={grupoId} />

      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 3 + 1}px`,
            height: `${Math.random() * 3 + 1}px`,
            background: 'rgba(240,244,248,0.2)',
            borderRadius: '50%',
            animation: `fall ${Math.random() * 12 + 8}s linear ${Math.random() * 8}s infinite`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 0.4; }
          100% { transform: translateY(100vh) translateX(20px); opacity: 0; }
        }
      `}</style>

      <div style={{ ...s.page, position: 'relative', zIndex: 1 }}>

        <div style={{ marginBottom: '2rem' }}>
          <div className="badge badge-amber" style={{ marginBottom: '1.5rem' }}>
            <span className="pulse-dot" />
            Modo de encerramento
          </div>
          <h1 style={s.title}>{livro?.titulo}<br />chega ao fim.</h1>
          <p style={s.subtitle}>{livro?.autor} · {membros.length} leitores</p>
        </div>

        <div style={s.steps}>
          {[
            { n: 1, title: 'A frase que fica', desc: 'Escolha sua frase marcante na aba "Minha nota".', done: !!minhaNotaRaw?.frase_marcante },
            { n: 2, title: 'Sua nota pessoal', desc: 'Escreva o que esse livro foi para você.', done: !!minhaNotaRaw?.nota_livre },
            { n: 3, title: 'Mural coletivo', desc: 'As frases que cada leitor escolheu.', done: frasesMural.length > 0 },
            { n: 4, title: 'Baixar e encerrar', desc: 'Salve seu PDF e confirme o encerramento.', done: false },
          ].map(({ n, title, desc, done }) => (
            <div key={n} style={{ ...s.stepCard, ...(done ? s.stepDone : {}), ...(n === 4 ? s.stepActive : {}) }}>
              <div style={s.stepCheck(done, n === 4)}>{done ? '✓' : n}</div>
              <p style={s.stepNum}>Etapa {n}</p>
              <h3 style={s.stepTitle}>{title}</h3>
              <p style={s.stepDesc}>{desc}</p>
            </div>
          ))}
        </div>

        <h2 style={s.muralTitle}>Mural de frases</h2>
        <p style={s.muralSub}>O que cada leitor carrega desse livro</p>
        <div style={s.quotesGrid}>
          {frasesMural.map((f, i) => (
            <div key={i} className="card-sm" style={s.quoteCard}>
              <span style={s.quoteMark}>"</span>
              <p style={s.quoteText}>{f.frase}</p>
              <div style={s.quoteFooter}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="avatar avatar-sm">
                    {f.avatar ? <img src={f.avatar} alt="" style={{ borderRadius: '50%' }} /> : f.nome?.[0]}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(240,244,248,0.5)' }}>{f.nome}</span>
                </div>
                {f.pagina && <span style={{ fontSize: '0.7rem', color: 'rgba(240,244,248,0.3)' }}>pág. {f.pagina}</span>}
              </div>
            </div>
          ))}
          {membrosSesFrase.map(m => (
            <div key={m.id} style={{ ...s.quoteCard, opacity: 0.4, borderStyle: 'dashed' }}>
              <p style={{ fontSize: '0.85rem', color: 'rgba(240,244,248,0.4)', fontStyle: 'normal' }}>
                {m.nome} ainda não escolheu uma frase...
              </p>
            </div>
          ))}
        </div>

        <div style={s.downloadBox}>
          <div>
            <h3 style={s.downloadTitle}>Seu registro está pronto</h3>
            <p style={s.downloadDesc}>
              Trechos, nota pessoal e frases do grupo — tudo em um PDF para guardar.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={gerarPDF}>↓ Meu PDF</button>
          </div>
        </div>

        <div style={s.encerrarBox}>
          <div style={s.creditos}>
            <p style={s.creditosLabel}>Lemos juntos</p>
            <h3 style={s.creditosLivro}>{livro?.titulo}</h3>
            <div style={s.creditosMembros}>
              {membros.map(m => <span key={m.id} style={s.creditosMembro}>{m.nome}</span>)}
            </div>
          </div>
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <PinguimCostas size={80} />
          </div>
          {confirmando ? (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <p style={{ fontSize: '0.9rem', color: 'rgba(240,244,248,0.6)', marginBottom: '1rem' }}>
                Tem certeza? Isso apagará todos os dados deste livro do servidor. Baixe o PDF antes.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button className="btn-danger" onClick={handleEncerrar} disabled={encerrando}>
                  {encerrando ? 'Encerrando...' : 'Sim, encerrar'}
                </button>
                <button className="btn-ghost" onClick={() => setConfirmando(false)}>Cancelar</button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button className="btn-ghost" onClick={handleEncerrar}>
                Encerrar este livro
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

const s = {
  page: { maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' },
  title: { fontFamily: "'Fraunces', serif", fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 300, lineHeight: 1.1, color: '#F0F4F8', marginBottom: '0.4rem' },
  subtitle: { fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: '1rem', color: '#A8C8E8', opacity: 0.75, marginBottom: '2.5rem' },
  steps: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '3rem' },
  stepCard: { background: 'rgba(168,200,232,0.07)', border: '1px solid rgba(168,200,232,0.15)', borderRadius: 16, padding: '1.25rem', position: 'relative' },
  stepDone: { opacity: 0.5 },
  stepActive: { borderColor: 'rgba(245,166,35,0.3)', background: 'rgba(245,166,35,0.05)' },
  stepCheck: (done, active) => ({
    position: 'absolute', top: '1rem', right: '1rem',
    width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.65rem',
    background: done ? 'rgba(168,200,232,0.2)' : active ? '#F5A623' : 'rgba(168,200,232,0.1)',
    border: `1px solid ${done ? '#A8C8E8' : active ? '#F5A623' : 'rgba(168,200,232,0.2)'}`,
    color: done ? '#A8C8E8' : active ? '#1B2F4E' : 'rgba(240,244,248,0.4)',
  }),
  stepNum: { fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#A8C8E8', opacity: 0.5, marginBottom: '0.4rem' },
  stepTitle: { fontFamily: "'Fraunces', serif", fontSize: '1rem', fontWeight: 400, marginBottom: '0.3rem', color: '#F0F4F8' },
  stepDesc: { fontSize: '0.78rem', color: 'rgba(240,244,248,0.45)', lineHeight: 1.5 },
  muralTitle: { fontFamily: "'Fraunces', serif", fontSize: '1.4rem', fontWeight: 300, marginBottom: '0.3rem', color: '#F0F4F8' },
  muralSub: { fontSize: '0.8rem', color: 'rgba(240,244,248,0.4)', marginBottom: '1.5rem' },
  quotesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.75rem', marginBottom: '2.5rem' },
  quoteCard: { borderRadius: 14 },
  quoteMark: { fontFamily: "'Fraunces', serif", fontSize: '2.5rem', lineHeight: 0.5, color: '#F5A623', opacity: 0.2, display: 'block', marginBottom: '0.75rem' },
  quoteText: { fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: '0.9rem', lineHeight: 1.65, color: 'rgba(240,244,248,0.85)', marginBottom: '1rem' },
  quoteFooter: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  downloadBox: { background: 'rgba(245,166,35,0.06)', border: '1px solid rgba(245,166,35,0.18)', borderRadius: 16, padding: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', marginBottom: '3rem', flexWrap: 'wrap' },
  downloadTitle: { fontFamily: "'Fraunces', serif", fontSize: '1.1rem', marginBottom: '0.25rem', color: '#F0F4F8' },
  downloadDesc: { fontSize: '0.8rem', color: 'rgba(240,244,248,0.45)', lineHeight: 1.5 },
  encerrarBox: { borderTop: '1px solid rgba(168,200,232,0.12)', paddingTop: '2.5rem' },
  creditos: { textAlign: 'center' },
  creditosLabel: { fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(240,244,248,0.25)', marginBottom: '0.75rem' },
  creditosLivro: { fontFamily: "'Fraunces', serif", fontSize: '1.5rem', fontWeight: 300, color: '#F0F4F8', marginBottom: '0.3rem' },
  creditosMembros: { display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '0.75rem' },
  creditosMembro: { fontSize: '0.8rem', color: 'rgba(240,244,248,0.35)', letterSpacing: '0.06em' },
}