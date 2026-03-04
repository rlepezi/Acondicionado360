import { useState, useEffect } from 'react'
import { createServicio, updateServicio } from '../../services/servicios'
import type { Cliente } from '../../types'
import type { Servicio } from '../../types'
import '../Clientes/ClienteFormModal.css'

interface Props {
  open: boolean
  onClose: () => void
  tecnicoId: string
  clientes: Cliente[]
  editing: Servicio | null
}

export function ServicioFormModal({ open, onClose, tecnicoId, clientes, editing }: Props) {
  const [clienteId, setClienteId] = useState('')
  const [tipo, setTipo] = useState<'mantencion' | 'reparacion'>('mantencion')
  const [fecha, setFecha] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [costo, setCosto] = useState(0)
  const [insumosUsados, setInsumosUsados] = useState('')
  const [saving, setSaving] = useState(false)

  const cliente = clientes.find((c) => c.id === clienteId)

  useEffect(() => {
    if (editing) {
      setClienteId(editing.clienteId)
      setTipo(editing.tipo)
      setFecha(editing.fecha)
      setDescripcion(editing.descripcion)
      setCosto(editing.costo)
      setInsumosUsados(editing.insumosUsados ?? '')
    } else {
      setClienteId('')
      setTipo('mantencion')
      setFecha(new Date().toISOString().slice(0, 10))
      setDescripcion('')
      setCosto(0)
      setInsumosUsados('')
    }
  }, [editing, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cliente) return
    setSaving(true)
    try {
      const payload = {
        clienteId,
        clienteNombre: cliente.nombre,
        tipo,
        fecha,
        descripcion,
        costo,
        insumosUsados,
      }
      if (editing) {
        await updateServicio(editing.id, payload)
      } else {
        await createServicio(tecnicoId, payload)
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
        <h2>{editing ? 'Editar servicio' : 'Nuevo servicio'}</h2>
        <form onSubmit={handleSubmit}>
          <label className="label">Cliente *</label>
          <select className="input" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
            <option value="">Seleccionar...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>

          <div className="form-row">
            <div>
              <label className="label">Tipo *</label>
              <select className="input" value={tipo} onChange={(e) => setTipo(e.target.value as 'mantencion' | 'reparacion')}>
                <option value="mantencion">Mantención</option>
                <option value="reparacion">Reparación</option>
              </select>
            </div>
            <div>
              <label className="label">Fecha *</label>
              <input className="input" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
            </div>
          </div>

          <label className="label">Descripción *</label>
          <textarea className="input" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />

          <label className="label">Costo ($)</label>
          <input className="input" type="number" min={0} value={costo || ''} onChange={(e) => setCosto(Number(e.target.value) || 0)} />

          <label className="label">Insumos usados</label>
          <input className="input" value={insumosUsados} onChange={(e) => setInsumosUsados(e.target.value)} placeholder="Ej: Gas R410a, filtros" />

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
