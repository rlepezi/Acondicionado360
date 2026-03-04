import { useState, useEffect } from 'react'
import { createCliente, updateCliente } from '../../services/clientes'
import type { Cliente } from '../../types'
import './ClienteFormModal.css'

interface Props {
  open: boolean
  onClose: () => void
  tecnicoId: string
  editing: Cliente | null
}

export function ClienteFormModal({ open, onClose, tecnicoId, editing }: Props) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [correo, setCorreo] = useState('')
  const [direccion, setDireccion] = useState('')
  const [notas, setNotas] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editing) {
      setNombre(editing.nombre)
      setTelefono(editing.telefono)
      setCorreo(editing.correo)
      setDireccion(editing.direccion)
      setNotas(editing.notas)
    } else {
      setNombre('')
      setTelefono('')
      setCorreo('')
      setDireccion('')
      setNotas('')
    }
  }, [editing, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await updateCliente(editing.id, { nombre, telefono, correo, direccion, notas })
      } else {
        await createCliente(tecnicoId, { nombre, telefono, correo, direccion, notas })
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
        <h2>{editing ? 'Editar cliente' : 'Nuevo cliente'}</h2>
        <form onSubmit={handleSubmit}>
          <label className="label">Nombre *</label>
          <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <label className="label">Teléfono</label>
          <input className="input" type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          <label className="label">Correo</label>
          <input className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          <label className="label">Dirección</label>
          <input className="input" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
          <label className="label">Notas</label>
          <textarea className="input" rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} />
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
