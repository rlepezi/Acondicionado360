import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import {
  getOfertasConProducto,
  updateOferta,
  deleteOferta,
} from '../../services/ofertas'
import type { OfertaConProducto } from '../../services/ofertas'
import { formatCLP } from '../../utils/formatCLP'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { isBetween } from '../../utils/dates'

export function OfertasDashboardPage() {
  const { tecnicoId } = useAuth()
  const [list, setList] = useState<OfertaConProducto[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getOfertasConProducto(tecnicoId).then((data) => {
      setList(data)
      setLoading(false)
    })
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleToggleActiva = async (o: OfertaConProducto) => {
    if (!tecnicoId || togglingId) return
    setTogglingId(o.id)
    try {
      await updateOferta(o.id, { activa: !o.activa })
      load()
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta oferta?')) return
    await deleteOferta(id)
    load()
  }

  const hoy = new Date()
  const vigente = (o: OfertaConProducto) =>
    isBetween(hoy, o.fechaInicio, o.fechaFin)

  return (
    <div style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ofertas</h1>
          <p className="page-subtitle">
            Promociones por producto. Solo las activas y vigentes se muestran en el sitio.
          </p>
        </div>
        <Link to="/dashboard/ofertas/nueva" className="btn btn-primary">
          <Plus size={20} />
          Nueva oferta
        </Link>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
      ) : (
        <div className="dashboard-table-wrap">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: 800 }}>
              <thead className="table-header">
                <tr>
                  <th>Producto</th>
                  <th>Título</th>
                  <th style={{ textAlign: 'right' }}>Precio lista</th>
                  <th style={{ textAlign: 'center' }}>Descuento</th>
                  <th style={{ textAlign: 'right' }}>Precio final</th>
                  <th>Vigencia</th>
                  <th style={{ textAlign: 'center' }}>Activa</th>
                  <th style={{ textAlign: 'right', width: 100 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                      No hay ofertas. Crea una desde «Nueva oferta».
                    </td>
                  </tr>
                ) : (
                  list.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>
                          {o.producto?.nombre ?? '—'}
                        </span>
                        {o.producto && (
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)' }}>
                            {o.producto.btu} BTU
                          </span>
                        )}
                      </td>
                      <td>{o.titulo}</td>
                      <td style={{ textAlign: 'right' }}>
                        {o.producto?.precioLista != null
                          ? formatCLP(o.producto.precioLista)
                          : '—'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {o.descuentoTipo === 'porcentaje'
                          ? `${o.descuentoValor}%`
                          : formatCLP(o.descuentoValor)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {formatCLP(o.precioFinal)}
                      </td>
                      <td>
                        {format(o.fechaInicio, 'd MMM yyyy', { locale: es })} –{' '}
                        {format(o.fechaFin, 'd MMM yyyy', { locale: es })}
                        {!vigente(o) && (
                          <span
                            style={{
                              display: 'block',
                              fontSize: 11,
                              color: 'var(--color-danger)',
                            }}
                          >
                            Expirada
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleActiva(o)}
                          disabled={togglingId === o.id}
                          className="btn btn-ghost"
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: 12,
                            opacity: togglingId === o.id ? 0.6 : 1,
                          }}
                        >
                          {o.activa ? 'Sí' : 'No'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          to={`/dashboard/ofertas/${o.id}`}
                          className="btn-icon"
                          style={{ marginRight: 4 }}
                          aria-label="Editar"
                        >
                          <Pencil size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(o.id)}
                          className="btn-icon danger"
                          aria-label="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
