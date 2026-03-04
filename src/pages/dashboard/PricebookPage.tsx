import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getPricebookItems, deletePricebookItem } from '../../services/pricebook'
import type { PricebookItem, PricebookItemType } from '../../types/pricebook'
import { formatCLP } from '../../utils/formatCLP'
import { PricebookEditor } from '../../modules/pricebook/PricebookEditor'

const TYPE_LABELS: Record<PricebookItemType, string> = {
  equipo: 'Equipo',
  servicio: 'Servicio',
  insumo: 'Insumo',
}

export function PricebookPage() {
  const { tecnicoId } = useAuth()
  const [items, setItems] = useState<PricebookItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<PricebookItem | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getPricebookItems(tecnicoId).then((list) => {
      setItems(list)
      setLoading(false)
    })
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este ítem?')) return
    await deletePricebookItem(id)
    load()
  }

  const byType = (type: PricebookItemType) => items.filter((i) => i.type === type)

  return (
    <div className="pricebook-page" style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Base de precios</h1>
          <p className="page-subtitle">Equipos por BTU, servicios e insumos para cotizaciones</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => { setEditingItem(null); setEditorOpen(true); }}
        >
          <Plus size={20} />
          Nuevo ítem
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
      ) : (
        <div className="pricebook-sections">
          {(['equipo', 'servicio', 'insumo'] as const).map((type) => (
            <section key={type} className="dashboard-table-wrap" style={{ marginBottom: '2rem' }}>
              <h2 className="dashboard-section-title">{TYPE_LABELS[type]}</h2>
              <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
                <table style={{ width: '100%', minWidth: 600 }}>
                  <thead className="table-header">
                    <tr>
                      <th>Nombre</th>
                      {type === 'equipo' && <th>BTU</th>}
                      {type === 'insumo' && <th>Unidad</th>}
                      <th style={{ textAlign: 'right' }}>Precio venta</th>
                      <th style={{ textAlign: 'right' }}>Costo</th>
                      <th style={{ textAlign: 'center' }}>Estado</th>
                      <th style={{ textAlign: 'right', width: 100 }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byType(type).length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                          Sin ítems. Agrega uno desde «Nuevo ítem».
                        </td>
                      </tr>
                    ) : (
                      byType(type).map((it) => (
                        <tr key={it.id}>
                          <td style={{ fontWeight: 600 }}>{it.nombre}</td>
                          {type === 'equipo' && <td>{it.btu ?? '-'}</td>}
                          {type === 'insumo' && <td>{it.unidad ?? '-'}</td>}
                          <td style={{ textAlign: 'right' }}>{formatCLP(it.precioVenta)}</td>
                          <td style={{ textAlign: 'right' }}>{formatCLP(it.costo)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`badge-state ${it.activo ? 'active' : 'inactive'}`}>
                              {it.activo ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn-icon"
                              onClick={() => { setEditingItem(it); setEditorOpen(true); }}
                              aria-label="Editar"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon danger"
                              onClick={() => handleDelete(it.id)}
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
            </section>
          ))}
        </div>
      )}

      {editorOpen && tecnicoId && (
        <PricebookEditor
          tecnicoId={tecnicoId}
          item={editingItem}
          onClose={() => { setEditorOpen(false); setEditingItem(null); }}
          onSaved={load}
        />
      )}
    </div>
  )
}
