import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getCotizaciones } from '../../services/quotes'
import type { Cotizacion, CotizacionEstado } from '../../types/quotes'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatCLP } from '../../utils/formatCLP'
import { COTIZACION_ESTADOS } from '../../types/quotes'

export function CotizacionesPage() {
  const { tecnicoId } = useAuth()
  const [list, setList] = useState<Cotizacion[]>([])
  const [loading, setLoading] = useState(true)
  const [filterEstado, setFilterEstado] = useState<CotizacionEstado | 'todos'>('todos')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!tecnicoId) return
    getCotizaciones(tecnicoId).then((data) => {
      setList(data)
      setLoading(false)
    })
  }, [tecnicoId])

  const filtered = list.filter((c) => {
    const matchEstado = filterEstado === 'todos' || c.estado === filterEstado
    const matchSearch =
      !search.trim() ||
      c.numero.toLowerCase().includes(search.toLowerCase()) ||
      c.cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
      c.cliente.telefono.includes(search)
    return matchEstado && matchSearch
  })

  return (
    <div className="cotizaciones-page" style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Cotizaciones</h1>
          <p className="page-subtitle">Crear y gestionar cotizaciones con base de precios</p>
        </div>
        <Link to="/dashboard/cotizaciones/nueva" className="btn btn-primary">
          <Plus size={20} />
          Nueva cotización
        </Link>
      </div>

      <div className="filter-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
        <select
          value={filterEstado}
          onChange={(e) =>
            setFilterEstado(
              e.target.value === 'todos' ? 'todos' : (e.target.value as CotizacionEstado)
            )
          }
          className="input"
          style={{ width: 'auto', minWidth: 180 }}
        >
          <option value="todos">Todos los estados</option>
          {COTIZACION_ESTADOS.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Buscar por número o cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
            style={{ paddingLeft: 40 }}
          />
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
      ) : (
        <div className="dashboard-table-wrap" style={{ maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' }}>
          <table style={{ width: '100%', minWidth: 600 }}>
            <thead className="table-header">
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th style={{ textAlign: 'center' }}>Estado</th>
                <th style={{ textAlign: 'right', width: 80 }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    No hay cotizaciones. Crea una desde «Nueva cotización».
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.numero}</td>
                    <td>{c.cliente.nombre}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCLP(c.total)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <StatusBadge estado={c.estado} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/dashboard/cotizaciones/${c.id}`} className="link-primary">
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
