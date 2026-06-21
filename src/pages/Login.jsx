import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { signInWithGoogle } from '../lib/supabase'
import { PinguimLogo, IgluHero } from '../components/Ilustracoes'

export default function Login() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && user) navigate('/grupos')
  }, [user, loading, navigate])

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.logo}>
          <PinguimLogo size={44} />
          <span style={s.logoText}>IGLU<span style={s.logoSpan}>-PO</span></span>
        </div>

        <div style={s.content}>
          <p style={s.eyebrow}>Grupo de leitura</p>
          <h1 style={s.title}>
            Um iglu para cada livro que vocês
            <em style={s.titleItalic}> habitam juntos</em>
          </h1>
          <p style={s.body}>
            Registre trechos, acompanhe o ritmo do grupo, anote o que
            esse livro significa para você — e ao final, leve tudo no bolso.
          </p>

          <button onClick={signInWithGoogle} style={s.googleBtn}>
            <GoogleIcon />
            Entrar com Google
          </button>

          <p style={s.disclaimer}>
            Ao entrar, você concorda em compartilhar seu nome e foto
            com os membros do seu grupo de leitura.
          </p>
        </div>
      </div>

      <div style={s.right} className="hide-mobile">
        <IgluHero />
      </div>
    </div>
  )
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
    <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/>
  </svg>
)

const s = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    alignItems: 'center',
  },
  left: {
    padding: '3rem 3.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '3rem',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '0.75rem',
  },
  logoText: {
    fontFamily: "'Fraunces', serif", fontSize: '1.3rem',
    fontWeight: 700, color: '#F0F4F8',
  },
  logoSpan: { color: '#F5A623' },
  content: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  eyebrow: {
    fontSize: '0.72rem', letterSpacing: '0.14em',
    textTransform: 'uppercase', color: '#F5A623', fontWeight: 500,
  },
  title: {
    fontFamily: "'Fraunces', serif",
    fontSize: 'clamp(2rem, 3.5vw, 3rem)',
    fontWeight: 300, lineHeight: 1.12,
    color: '#F0F4F8',
  },
  titleItalic: { fontStyle: 'italic', color: '#A8C8E8' },
  body: {
    fontSize: '1rem', lineHeight: 1.75,
    color: 'rgba(240,244,248,0.65)', maxWidth: 400,
  },
  googleBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '0.75rem',
    background: '#F0F4F8', color: '#1B2F4E',
    padding: '0.9rem 1.75rem', borderRadius: 100,
    fontSize: '0.95rem', fontWeight: 500, border: 'none',
    cursor: 'pointer', width: 'fit-content',
    transition: 'background 0.2s, transform 0.15s',
    fontFamily: "'DM Sans', sans-serif",
    marginTop: '0.5rem',
  },
  disclaimer: {
    fontSize: '0.75rem', color: 'rgba(240,244,248,0.3)',
    lineHeight: 1.6, maxWidth: 340,
  },
  right: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '2rem',
  },
}