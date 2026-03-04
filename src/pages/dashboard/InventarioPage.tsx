import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getInventario, deleteInventarioItem } from '../../services/inventario'
import type { InventarioItem } from '../../types'
import { InventarioFormModal } from '../../components/Inventario/InventarioFormModal'
import './InventarioPage.css'

export function InventarioPage() {
  const { tecnicoId } = useAuth()
  const [items, setItems] = useState<InventarioItem[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<InventarioItem | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getInventario(tecnicoId).then(setItems)
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este ítem?')) return
    await deleteInventarioItem(id)
    load()
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditing(null)
    load()
  }

  const bajo = items.filter((i) => i.stockActual <= i.stockMinimo)

  return (
    <div className="inventario-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventario</h1>
          <p className="page-subtitle">Control de stock e insumos</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={20} />
          Nuevo ítem
        </button>
      </div>

      {bajo.length > 0 && (
        <div className="alert-inventario card">
          <AlertTriangle size={22} />
          <span>{bajo.length} producto(s) con stock bajo o al mínimo.</span>
        </div>
      )}

      <div className="inventario-table-wrap card">
        <table className="inventario-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Stock actual</th>
              <th>Stock mínimo</th>
              <th>Proveedor</th>
              <th>Costo unit.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className={i.stockActual <= i.stockMinimo ? 'bajo' : ''}>
                <td><strong>{i.nombre}</strong></td>
                <td>{i.categoria}</td>
                <td>{i.stockActual}</td>
                <td>{i.stockMinimo}</td>
                <td>{i.proveedor}</td>
                <td>${i.costoUnitario.toLocaleString('es-CL')}</td>
                <td>
                  <button type="button" className="btn btn-ghost" onClick={() => { setEditing(i); setModalOpen(true) }}>
                    <Pencil size={18} />
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => handleDelete(i.id)}>
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {items.length === 0 && (
        <div className="empty-state">
          <p>No hay ítems en inventario.</p>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={20} /> Nuevo ítem
          </button>
        </div>
      )}

      <InventarioFormModal open={modalOpen} onClose={handleCloseModal} tecnicoId={tecnicoId!} editing={editing} />
    </div>
  )
}
