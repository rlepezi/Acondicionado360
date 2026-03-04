import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Thermometer } from 'lucide-react'
import { signIn, signUp } from '../services/auth'
import './LoginPage.css'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nombreComercial, setNombreComercial] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isSignUp) {
        await signUp(email, password, nombreComercial || email.split('@')[0])
        navigate(from, { replace: true })
      } else {
        await signIn(email, password)
        navigate(from, { replace: true })
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error'
      setError(message.includes('auth/') ? (isSignUp ? 'No se pudo crear la cuenta. Prueba otro correo.' : 'Correo o contraseña incorrectos.') : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card card">
        <div className="login-brand">
          <Thermometer size={48} />
          <h1>ClimaPro</h1>
          <p>Panel del técnico</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          {isSignUp && (
            <>
              <label className="label">Nombre comercial</label>
              <input
                type="text"
                className="input"
                value={nombreComercial}
                onChange={(e) => setNombreComercial(e.target.value)}
                placeholder="Ej: ClimaPro Santiago"
                autoComplete="name"
              />
            </>
          )}
          <label className="label">Correo</label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <label className="label">Contraseña</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            minLength={6}
          />
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? (isSignUp ? 'Creando cuenta...' : 'Entrando...') : isSignUp ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
        </form>
        <button type="button" className="login-toggle" onClick={() => { setIsSignUp(!isSignUp); setError(''); }}>
          {isSignUp ? 'Ya tengo cuenta' : '¿Primera vez? Crear cuenta'}
        </button>
        <Link to="/" className="login-back">Volver al sitio</Link>
      </div>
    </div>
  )
}
