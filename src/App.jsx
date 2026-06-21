import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import './styles/global.css'

import Login from './pages/Login'
import Grupos from './pages/Grupos'
import GrupoHome from './pages/GrupoHome'
import Trechos from './pages/Trechos'
import NotaPessoal from './pages/NotaPessoal'
import Encerramento from './pages/Encerramento'

const RotaProtegida = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🐧</div>
        <p style={{ color: 'rgba(240,244,248,0.4)', fontSize: '0.85rem' }}>Carregando...</p>
      </div>
    </div>
  )
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/grupos" element={<RotaProtegida><Grupos /></RotaProtegida>} />
          <Route path="/grupo/:grupoId" element={<RotaProtegida><GrupoHome /></RotaProtegida>} />
          <Route path="/grupo/:grupoId/trechos" element={<RotaProtegida><Trechos /></RotaProtegida>} />
          <Route path="/grupo/:grupoId/nota" element={<RotaProtegida><NotaPessoal /></RotaProtegida>} />
          <Route path="/grupo/:grupoId/encerramento" element={<RotaProtegida><Encerramento /></RotaProtegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}