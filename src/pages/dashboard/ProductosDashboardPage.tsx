import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import {
  getProductos,
  updateProducto,
  deleteProducto,
} from '../../services/productos'
import type { Producto } from '../../types'
import { formatCLP } from '../../utils/formatCLP'

export function ProductosDashboardPage() {
  const { tecnicoId } = useAuth()
  const [list, setList] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getProductos(tecnicoId).then((data) => {
      setList(data)
      setLoading(false)
    })
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleToggleVisible = async (p: Producto) => {
    if (!tecnicoId || togglingId) return
    setTogglingId(p.id)
    try {
      await updateProducto(p.id, { visible: !p.visible })
      load()
    } finally {
      setTogglingId(null)
    }
  }

  const handleToggleDestacado = async (p: Producto) => {
    if (!tecnicoId || togglingId) return
    setTogglingId(p.id)
    try {
      await updateProducto(p.id, { destacado: !p.destacado })
      load()
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este producto? Se borrará también su imagen.')) return
    await deleteProducto(id)
    load()
  }

  return (
    <div style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Productos</h1>
          <p className="page-subtitle">
            Catálogo de equipos para el sitio público. Activa visible/destacado.
          </p>
        </div>
        <Link to="/dashboard/productos/nuevo" className="btn btn-primary">
          <Plus size={20} />
          Nuevo producto
        </Link>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
      ) : (
        <div className="dashboard-table-wrap">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: 700 }}>
              <thead className="table-header">
                <tr>
                  <th style={{ width: 72 }}>Imagen</th>
                  <th>Nombre</th>
                  <th style={{ textAlign: 'center' }}>BTU</th>
                  <th style={{ textAlign: 'right' }}>Precio</th>
                  <th style={{ textAlign: 'center' }}>Visible</th>
                  <th style={{ textAlign: 'center' }}>Destacado</th>
                  <th style={{ textAlign: 'right', width: 100 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                      No hay productos. Crea uno desde «Nuevo producto».
                    </td>
                  </tr>
                ) : (
                  list.map((p) => (
                    <tr key={p.id}>
                      <td>
                        {p.imagenUrl ? (
                          <img
                            src={p.imagenUrl}
                            alt=""
                            style={{
                              width: 56,
                              height: 56,
                              objectFit: 'cover',
                              borderRadius: 8,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              background: 'var(--color-border)',
                              borderRadius: 8,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 10,
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            Sin imagen
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{p.nombre}</span>
                        {p.marca && (
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)' }}>
                            {p.marca} {p.modelo}
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>{p.btu ? `${p.btu} BTU` : '-'}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCLP(p.precioLista)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleVisible(p)}
                          disabled={togglingId === p.id}
                          className="btn btn-ghost"
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: 12,
                            opacity: togglingId === p.id ? 0.6 : 1,
                          }}
                          title={p.visible ? 'Ocultar' : 'Mostrar'}
                        >
                          {p.visible ? 'Sí' : 'No'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleDestacado(p)}
                          disabled={togglingId === p.id}
                          className="btn btn-ghost"
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: 12,
                            opacity: togglingId === p.id ? 0.6 : 1,
                          }}
                          title={p.destacado ? 'Quitar destacado' : 'Destacar'}
                        >
                          {p.destacado ? 'Sí' : 'No'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          to={`/dashboard/productos/${p.id}`}
                          className="btn-icon"
                          style={{ marginRight: 4 }}
                          aria-label="Editar"
                        >
                          <Pencil size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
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
