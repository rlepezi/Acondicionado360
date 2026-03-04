import { MessageCircle, Mail } from 'lucide-react'
import './PublicPages.css'

const WHATSAPP_NUMERO = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'
const EMAIL = import.meta.env.VITE_EMAIL_CONTACTO || 'contacto@climapro.cl'

export function ContactoPage() {
  const waUrl = `https://wa.me/${WHATSAPP_NUMERO.replace(/\D/g, '')}?text=Hola,%20quiero%20más%20información.`

  return (
    <div className="public-page">
      <section className="section page-intro">
        <h1>Contacto</h1>
        <p>Escríbenos por WhatsApp o correo. Te respondemos a la brevedad.</p>
      </section>

      <section className="section">
        <div className="contacto-cards">
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="card contacto-card">
            <MessageCircle size={48} />
            <h3>WhatsApp</h3>
            <p>Respuesta rápida</p>
            <span className="numero">+56 {WHATSAPP_NUMERO.replace(/\D/g, '').slice(2)}</span>
          </a>
          <a href={`mailto:${EMAIL}`} className="card contacto-card">
            <Mail size={48} />
            <h3>Correo</h3>
            <p>Para consultas formales</p>
            <span className="email">{EMAIL}</span>
          </a>
        </div>
      </section>
    </div>
  )
}
