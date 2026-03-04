import { useState, useEffect } from 'react'
import { createInventarioItem, updateInventarioItem } from '../../services/inventario'
import type { InventarioItem } from '../../types'
import './InventarioFormModal.css'

interface Props {
  open: boolean
  onClose: () => void
  tecnicoId: string
  editing: InventarioItem | null
}

export function InventarioFormModal({ open, onClose, tecnicoId, editing }: Props) {
  const [nombre, setNombre] = useState('')
  const [categoria, setCategoria] = useState('')
  const [stockActual, setStockActual] = useState(0)
  const [stockMinimo, setStockMinimo] = useState(0)
  const [proveedor, setProveedor] = useState('')
  const [costoUnitario, setCostoUnitario] = useState(0)
  const [unidad, setUnidad] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editing) {
      setNombre(editing.nombre)
      setCategoria(editing.categoria)
      setStockActual(editing.stockActual)
      setStockMinimo(editing.stockMinimo)
      setProveedor(editing.proveedor)
      setCostoUnitario(editing.costoUnitario)
      setUnidad(editing.unidad ?? '')
    } else {
      setNombre('')
      setCategoria('')
      setStockActual(0)
      setStockMinimo(0)
      setProveedor('')
      setCostoUnitario(0)
      setUnidad('')
    }
  }, [editing, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await updateInventarioItem(editing.id, {
          nombre,
          categoria,
          stockActual,
          stockMinimo,
          proveedor,
          costoUnitario,
          unidad,
        })
      } else {
        await createInventarioItem(tecnicoId, {
          nombre,
          categoria,
          stockActual,
          stockMinimo,
          proveedor,
          costoUnitario,
          unidad,
        })
      }
      onClose()
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
        <h2>{editing ? 'Editar ítem' : 'Nuevo ítem'}</h2>
        <form onSubmit={handleSubmit}>
          <label className="label">Nombre *</label>
          <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} required />

          <label className="label">Categoría *</label>
          <input className="input" value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ej: Refrigerantes, Filtros" required />

          <div className="form-row">
            <div>
              <label className="label">Stock actual</label>
              <input className="input" type="number" min={0} value={stockActual || ''} onChange={(e) => setStockActual(Number(e.target.value) || 0)} />
            </div>
            <div>
              <label className="label">Stock mínimo</label>
              <input className="input" type="number" min={0} value={stockMinimo || ''} onChange={(e) => setStockMinimo(Number(e.target.value) || 0)} />
            </div>
          </div>

          <label className="label">Proveedor</label>
          <input className="input" value={proveedor} onChange={(e) => setProveedor(e.target.value)} />

          <div className="form-row">
            <div>
              <label className="label">Costo unitario ($)</label>
              <input className="input" type="number" min={0} value={costoUnitario || ''} onChange={(e) => setCostoUnitario(Number(e.target.value) || 0)} />
            </div>
            <div>
              <label className="label">Unidad</label>
              <input className="input" value={unidad} onChange={(e) => setUnidad(e.target.value)} placeholder="Ej: kg, unidades" />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
