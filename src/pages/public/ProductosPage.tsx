import { useState, useEffect } from 'react'
import { getProductosVisibles } from '../../services/productos'
import { getConfigPublica } from '../../services/configPublica'
import { buildWhatsAppUrl, mensajeConsultaProducto } from '../../utils/whatsapp'
import { MessageCircle } from 'lucide-react'
import { formatCLP } from '../../utils/formatCLP'
import './PublicPages.css'

const TECNICO_ID = import.meta.env.VITE_TECNICO_ID || ''
const FALLBACK_WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'

export function ProductosPage() {
  const [productos, setProductos] = useState<Awaited<ReturnType<typeof getProductosVisibles>>>([])
  const [whatsapp, setWhatsapp] = useState(FALLBACK_WHATSAPP)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!TECNICO_ID) {
      setLoading(false)
      return
    }
    Promise.all([
      getProductosVisibles(TECNICO_ID),
      getConfigPublica(TECNICO_ID),
    ])
      .then(([list, config]) => {
        setProductos(list)
        if (config?.whatsapp) setWhatsapp(config.whatsapp)
      })
      .catch((err) => {
        console.error('Error cargando productos:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const waUrl = buildWhatsAppUrl(whatsapp, 'Hola, me interesa un producto.')

  return (
    <div className="public-page">
      <section className="section page-intro">
        <h1>Productos</h1>
        <p>Equipos y productos que trabajamos. Consulta por disponibilidad y precios.</p>
      </section>

      {loading ? (
        <div className="section">Cargando...</div>
      ) : productos.length === 0 ? (
        <div className="section empty-public">
          <p>Próximamente más productos. Contáctanos por WhatsApp.</p>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <MessageCircle size={20} /> Contactar
          </a>
        </div>
      ) : (
        <section className="section">
          <div className="productos-grid">
            {productos.map((p) => (
              <div key={p.id} className="card producto-card">
                {p.imagenUrl ? (
                  <img src={p.imagenUrl} alt={p.nombre} />
                ) : (
                  <div className="producto-img-placeholder">Sin imagen</div>
                )}
                <div className="producto-body">
                  <h3>{p.nombre}</h3>
                  <p>{p.marca && `${p.marca} `}{p.modelo && `${p.modelo} · `}{p.btu} BTU</p>
                  <p>{p.descripcion}</p>
                  <p className="producto-precio">{formatCLP(p.precioLista)}</p>
                  <a
                    href={buildWhatsAppUrl(whatsapp, mensajeConsultaProducto(p.nombre, p.btu))}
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
