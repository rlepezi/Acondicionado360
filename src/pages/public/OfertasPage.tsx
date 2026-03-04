import { useState, useEffect } from 'react'
import { getOfertasActivasConProducto } from '../../services/ofertas'
import { getConfigPublica } from '../../services/configPublica'
import { buildWhatsAppUrl, mensajeConsultaOferta } from '../../utils/whatsapp'
import { MessageCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { formatCLP } from '../../utils/formatCLP'
import './PublicPages.css'

const TECNICO_ID = import.meta.env.VITE_TECNICO_ID || ''
const FALLBACK_WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'

export function OfertasPage() {
  const [ofertas, setOfertas] = useState<Awaited<ReturnType<typeof getOfertasActivasConProducto>>>([])
  const [whatsapp, setWhatsapp] = useState(FALLBACK_WHATSAPP)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!TECNICO_ID) {
      setLoading(false)
      return
    }
    Promise.all([
      getOfertasActivasConProducto(TECNICO_ID),
      getConfigPublica(TECNICO_ID),
    ]).then(([list, config]) => {
      setOfertas(list)
      if (config?.whatsapp) setWhatsapp(config.whatsapp)
      setLoading(false)
    })
  }, [])

  const waUrl = buildWhatsAppUrl(whatsapp, 'Hola, me interesa una oferta.')

  return (
    <div className="public-page">
      <section className="section page-intro">
        <h1>Ofertas</h1>
        <p>Promociones vigentes en instalación y equipos.</p>
      </section>

      {loading ? (
        <div className="section">Cargando...</div>
      ) : ofertas.length === 0 ? (
        <div className="section empty-public">
          <p>No hay ofertas vigentes en este momento. Contáctanos por WhatsApp.</p>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <MessageCircle size={20} /> Contactar
          </a>
        </div>
      ) : (
        <section className="section">
          <div className="ofertas-grid">
            {ofertas.map((o) => (
              <div key={o.id} className="card oferta-card">
                {o.producto?.imagenUrl ? (
                  <img src={o.producto.imagenUrl} alt={o.titulo} />
                ) : (
                  <div className="producto-img-placeholder">Sin imagen</div>
                )}
                <div className="oferta-body">
                  <h3>{o.titulo}</h3>
                  <p>{o.producto?.nombre} ({o.producto?.btu} BTU)</p>
                  <p>{o.descripcion}</p>
                  <div className="oferta-precios">
                    <span className="precio-oferta">{formatCLP(o.precioFinal)}</span>
                  </div>
                  <p className="oferta-vigencia">
                    Válido hasta {format(o.fechaFin, 'd MMM yyyy', { locale: es })}
                  </p>
                  <a
                    href={buildWhatsAppUrl(
                      whatsapp,
                      mensajeConsultaOferta(
                        o.titulo,
                        o.producto?.nombre ?? '',
                        o.producto?.btu ?? 0
                      )
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-accent btn-sm"
                  >
                    Consultar por WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
