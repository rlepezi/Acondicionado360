import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageCircle,
  Thermometer,
  Calendar,
  ThumbsUp,
  CheckCircle2,
  FileCheck,
  UserCheck,
  Wrench,
  Zap,
  Headphones,
} from 'lucide-react'
import { getHomeData } from '../../services/publicHome'
import { FloatingWhatsApp } from '../../components/public/FloatingWhatsApp'
import { ProductCard } from '../../components/public/ProductCard'
import { OfferCard } from '../../components/public/OfferCard'
import { ProductCardSkeleton } from '../../components/public/CardSkeleton'
import './PublicPages.css'

const TECNICO_ID = import.meta.env.VITE_TECNICO_ID || ''
const FALLBACK_WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'
const CIUDAD = import.meta.env.VITE_CIUDAD || 'Chile'

const BENEFITS = [
  { icon: CheckCircle2, title: 'Instalación certificada', text: 'Procedimiento estándar y seguro en cada instalación.' },
  { icon: FileCheck, title: 'Garantía real por escrito', text: 'Documentación clara y respaldo en todos nuestros trabajos.' },
  { icon: UserCheck, title: 'Atención personalizada', text: 'Asesoría según tu espacio, uso y presupuesto.' },
  { icon: Wrench, title: 'Técnicos especializados', text: 'Profesionales con experiencia en marcas líderes.' },
  { icon: Zap, title: 'Equipos inverter eficientes', text: 'Menor consumo y mayor confort todo el año.' },
  { icon: Headphones, title: 'Soporte post venta', text: 'Seguimiento y soporte después de la instalación.' },
]

const STATS = [
  { value: 300, prefix: '+', suffix: '', label: 'Instalaciones realizadas', icon: Thermometer },
  { value: 5, prefix: '+', suffix: '', label: 'Años de experiencia', icon: Calendar },
  { value: 98, prefix: '', suffix: '%', label: 'Clientes satisfechos', icon: ThumbsUp },
]

function buildWaUrl(whatsapp: string, text: string) {
  const num = whatsapp.replace(/\D/g, '')
  const n = num.startsWith('56') ? num : `56${num}`
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

function StatItem({
  value,
  prefix,
  suffix,
  label,
  icon: Icon,
}: {
  value: number
  prefix: string
  suffix: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const done = useRef(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (done.current) return
        if (!entries[0].isIntersecting) return
        done.current = true
        const duration = 1500
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min((now - start) / duration, 1)
          const eased = 1 - (1 - t) * (1 - t)
          setCount(Math.round(value * eased))
          if (t < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      },
      { threshold: 0.2 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [value])
  return (
    <div ref={ref} className="flex flex-col items-center text-center">
      <Icon className="h-8 w-8 shrink-0 text-slate-500" aria-hidden />
      <span className="mt-2 text-3xl font-bold tabular-nums text-slate-900">
        {prefix}{count.toLocaleString('es-CL')}{suffix}
      </span>
      <span className="mt-1 text-sm text-slate-600">{label}</span>
    </div>
  )
}

export function HomePage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getHomeData>> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!TECNICO_ID) {
      setLoading(false)
      return
    }
    getHomeData(TECNICO_ID).then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  const whatsapp = data?.config?.whatsapp?.replace(/\D/g, '') || FALLBACK_WHATSAPP.replace(/\D/g, '')
  const nombreComercial = data?.config?.nombreComercial || 'ClimaPro'
  const waUrl = buildWaUrl(whatsapp, 'Hola, quiero información sobre sus servicios.')

  useEffect(() => {
    document.title = `Instalación Aire Acondicionado en ${CIUDAD} | ${nombreComercial}`
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'description')
      document.head.appendChild(meta)
    }
    meta.setAttribute(
      'content',
      `Instalación profesional de aire acondicionado en ${CIUDAD}. Equipos inverter, instalación certificada y garantía. Cotiza por WhatsApp con ${nombreComercial}.`
    )
  }, [nombreComercial])

  const whatsappForCards = data?.config?.whatsapp || FALLBACK_WHATSAPP
  const productosVisibles = data?.productosVisibles ?? null
  const ofertasActivas = data?.ofertasActivas ?? null
  const destacado = data?.destacado ?? null

  return (
    <div className="public-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Instalación profesional de aire acondicionado en {CIUDAD}</h1>
          <p>Equipos inverter, instalación certificada y garantía real. Cotiza por WhatsApp.</p>
          <div className="cta-buttons">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hero"
            >
              <MessageCircle size={20} aria-hidden />
              Cotizar por WhatsApp
            </a>
            <Link to="/productos" className="btn btn-primary">
              Ver equipos
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="home-section">
        <h2 className="home-section-title">Números que nos respaldan</h2>
        <p className="home-section-subtitle">Experiencia y compromiso con cada cliente.</p>
        <div className="home-section-content">
          <div className="card-grid" style={{ marginTop: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
            {STATS.map((stat) => (
              <div key={stat.label} className="card">
                <StatItem
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  label={stat.label}
                  icon={stat.icon}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="home-section">
        <h2 id="beneficios-heading" className="home-section-title">Por qué elegirnos</h2>
        <p className="home-section-subtitle">Confianza y calidad en cada proyecto.</p>
        <div className="home-section-content card-grid">
          {BENEFITS.map((item) => (
            <div key={item.title} className="card card-service">
              <item.icon className="h-10 w-10 mx-auto text-emerald-600" aria-hidden />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Productos */}
      <section className="home-section">
        {loading && (
          <>
            <h2 className="home-section-title">Productos destacados</h2>
            <p className="home-section-subtitle">Equipos en stock.</p>
            <div className="home-section-content card-grid">
              {[1, 2, 3].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </>
        )}
        {!loading && destacado && (
          <>
            <h2 className="home-section-title">Producto destacado</h2>
            <p className="home-section-subtitle">Recomendado del mes.</p>
            <div className="home-section-content" style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ maxWidth: '360px', width: '100%' }}>
                <ProductCard product={destacado} whatsapp={whatsappForCards} destacado />
              </div>
            </div>
          </>
        )}
        {!loading && !destacado && productosVisibles && productosVisibles.length > 0 && (
          <>
            <h2 className="home-section-title">Equipos disponibles</h2>
            <p className="home-section-subtitle">Catálogo en stock. Consulta disponibilidad.</p>
            <div className="home-section-content card-grid">
              {productosVisibles.slice(0, 6).map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  whatsapp={whatsappForCards}
                  destacado={p.destacado}
                />
              ))}
            </div>
            <Link to="/productos" className="home-link-more">Ver todos los productos</Link>
          </>
        )}
        {!loading && !destacado && (!productosVisibles || productosVisibles.length === 0) && TECNICO_ID && (
          <>
            <h2 className="home-section-title">Equipos disponibles</h2>
            <p className="home-section-subtitle">Pronto más equipos en catálogo.</p>
            <div className="home-section-content empty-public">
              <p>Pronto habrá equipos disponibles.</p>
              <p className="mt-1 text-sm">Contáctanos por WhatsApp para cotizar.</p>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4">
                <MessageCircle size={20} aria-hidden />
                Contactar
              </a>
            </div>
          </>
        )}
      </section>

      {/* Ofertas */}
      <section className="home-section">
        <h2 className="home-section-title">Ofertas activas</h2>
        <p className="home-section-subtitle">Promociones vigentes.</p>
        {(!ofertasActivas || ofertasActivas.length === 0) ? (
          <div className="home-section-content empty-public">
            <p>Pronto habrá ofertas disponibles.</p>
            <p className="mt-1 text-sm">Contáctanos por WhatsApp para más información.</p>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4">
              <MessageCircle size={20} aria-hidden />
              Contactar
            </a>
          </div>
        ) : (
          <>
            <div className="home-section-content card-grid">
              {ofertasActivas.map((o) => (
                <OfferCard key={o.id} offer={o} whatsapp={whatsappForCards} />
              ))}
            </div>
            <Link to="/ofertas" className="home-link-more">Ver todas las ofertas</Link>
          </>
        )}
      </section>

      {/* CTA final */}
      <section className="cta" style={{ background: 'var(--color-primary-dark)', color: 'white', padding: '3rem 1rem', textAlign: 'center' }}>
        <div className="cta-content" style={{ maxWidth: '36rem', margin: '0 auto' }}>
          <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>¿Listo para climatizar tu hogar o empresa?</h2>
          <p style={{ opacity: 0.9, marginBottom: '1.5rem' }}>Agenda hoy y recibe asesoría personalizada.</p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hero"
          >
            <MessageCircle size={24} aria-hidden />
            Cotizar ahora
          </a>
        </div>
      </section>

      <FloatingWhatsApp waUrl={waUrl} />
    </div>
  )
}
