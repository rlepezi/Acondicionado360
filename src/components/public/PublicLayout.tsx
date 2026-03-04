import { Link, Outlet } from 'react-router-dom'
import { Thermometer, MessageCircle } from 'lucide-react'
import './PublicLayout.css'

const WHATSAPP_NUMERO = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'

export function PublicLayout() {
  const waUrl = `https://wa.me/${WHATSAPP_NUMERO.replace(/\D/g, '')}`

  return (
    <div className="public-layout">
      <header className="public-header">
        <div className="public-header-inner">
          <Link to="/" className="logo">
            <Thermometer size={28} />
            <span>ClimaPro</span>
          </Link>
          <nav className="nav-links">
            <Link to="/servicios">Servicios</Link>
            <Link to="/productos">Productos</Link>
            <Link to="/ofertas">Ofertas</Link>
            <Link to="/contacto">Contacto</Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-wa-header">
              <MessageCircle size={20} />
              WhatsApp
            </a>
            <Link to="/login" className="link-login">Panel técnico</Link>
          </nav>
        </div>
      </header>
      <main className="w-full">
        <Outlet />
      </main>
      <footer className="public-footer">
        <div className="public-footer-inner">
          <span>ClimaPro – Climatización profesional</span>
          <Link to="/contacto">Contacto</Link>
        </div>
      </footer>
    </div>
  )
}
