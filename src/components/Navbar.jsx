import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { signOut } from '../lib/supabase'
import { PinguimLogo } from './Ilustracoes'

const styles = {
  nav: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '1.25rem 2rem',
    borderBottom: '1px solid rgba(168,200,232,0.18)',
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(27,47,78,0.92)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '0.65rem',
    textDecoration: 'none',
  },
  logoText: {
    fontFamily: "'Fraunces', serif", fontSize: '1.15rem',
    fontWeight: 700, color: '#F0F4F8', letterSpacing: '0.02em',
  },
  logoSpan: { color: '#F5A623' },
  links: {
    display: 'flex', alignItems: 'center', gap: '1.5rem', listStyle: 'none',
  },
  link: {
    color: 'rgba(168,200,232,0.8)', textDecoration: 'none',
    fontSize: '0.85rem', transition: 'color 0.2s',
  },
  avatar: {
    width: 32, height: 32, borderRadius: '50%',
    border: '1px solid rgba(168,200,232,0.25)',
    cursor: 'pointer', objectFit: 'cover',
    background: '#243d63',
  },
  signout: {
    background: 'none', border: 'none',
    color: 'rgba(168,200,232,0.6)', fontSize: '0.8rem',
    cursor: 'pointer', padding: '0.25rem 0.5rem',
    borderRadius: 6, transition: 'color 0.2s',
  }
}

export default function Navbar({ grupoId }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <nav style={styles.nav}>
      <Link to={grupoId ? `/grupo/${grupoId}` : '/'} style={styles.logo}>
        <PinguimLogo size={34} />
        <span style={styles.logoText}>
          IGLU<span style={styles.logoSpan}>-PO</span>
        </span>
      </Link>

      {user && (
        <ul style={styles.links}>
          {grupoId && (
            <>
              <li><Link to={`/grupo/${grupoId}`} style={styles.link}>Início</Link></li>
              <li><Link to={`/grupo/${grupoId}/trechos`} style={styles.link}>Trechos</Link></li>
              <li><Link to={`/grupo/${grupoId}/nota`} style={styles.link} className="hide-mobile">Minha nota</Link></li>
              <li><Link to={`/grupo/${grupoId}/historico`} style={styles.link} className="hide-mobile">Histórico</Link></li>
            </>
          )}
          <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user.user_metadata?.avatar_url
              ? <img src={user.user_metadata.avatar_url} alt="" style={styles.avatar} />
              : <div style={{ ...styles.avatar, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Fraunces', serif", fontSize: '0.8rem', color: '#A8C8E8' }}>
                  {user.user_metadata?.full_name?.[0] ?? '?'}
                </div>
            }
            <button onClick={handleSignOut} style={styles.signout} className="hide-mobile">
              Sair
            </button>
          </li>
        </ul>
      )}
    </nav>
  )
}