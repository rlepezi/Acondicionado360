import { useState, useEffect } from 'react'
import { createInstalacion, updateInstalacion, calcularProximaMantencion } from '../../services/instalaciones'
import type { Cliente } from '../../types'
import type { Instalacion } from '../../types'
import './InstalacionFormModal.css'

const TIPOS_EQUIPO = ['Split', 'Ventana', 'Central', 'Ducto', 'Portátil', 'Otro']

interface Props {
  open: boolean
  onClose: () => void
  tecnicoId: string
  clientes: Cliente[]
  editing: Instalacion | null
}

export function InstalacionFormModal({ open, onClose, tecnicoId, clientes, editing }: Props) {
  const [clienteId, setClienteId] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [btu, setBtu] = useState('')
  const [tipoEquipo, setTipoEquipo] = useState('Split')
  const [fechaInstalacion, setFechaInstalacion] = useState('')
  const [mesesGarantia, setMesesGarantia] = useState(12)
  const [proveedor, setProveedor] = useState('')
  const [costoEquipo, setCostoEquipo] = useState(0)
  const [precioInstalacion, setPrecioInstalacion] = useState(0)
  const [notas, setNotas] = useState('')
  const [saving, setSaving] = useState(false)

  const cliente = clientes.find((c) => c.id === clienteId)
  const proximaMantencion = fechaInstalacion ? calcularProximaMantencion(fechaInstalacion) : ''

  useEffect(() => {
    if (editing) {
      setClienteId(editing.clienteId)
      setMarca(editing.marca)
      setModelo(editing.modelo)
      setBtu(editing.btu)
      setTipoEquipo(editing.tipoEquipo)
      setFechaInstalacion(editing.fechaInstalacion)
      setMesesGarantia(editing.mesesGarantia)
      setProveedor(editing.proveedor)
      setCostoEquipo(editing.costoEquipo)
      setPrecioInstalacion(editing.precioInstalacion)
      setNotas(editing.notas ?? '')
    } else {
      setClienteId('')
      setMarca('')
      setModelo('')
      setBtu('')
      setTipoEquipo('Split')
      setFechaInstalacion('')
      setMesesGarantia(12)
      setProveedor('')
      setCostoEquipo(0)
      setPrecioInstalacion(0)
      setNotas('')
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
        marca,
        modelo,
        btu,
        tipoEquipo,
        fechaInstalacion,
        mesesGarantia,
        proveedor,
        costoEquipo,
        precioInstalacion,
        fotos: editing?.fotos ?? [],
        notas,
      }
      if (editing) {
        await updateInstalacion(editing.id, payload)
      } else {
        await createInstalacion(tecnicoId, payload)
      }
      onClose()
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content card instalacion-modal" onClick={(e) => e.stopPropagation()}>
        <h2>{editing ? 'Editar instalación' : 'Nueva instalación'}</h2>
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
              <label className="label">Marca *</label>
              <input className="input" value={marca} onChange={(e) => setMarca(e.target.value)} required />
            </div>
            <div>
              <label className="label">Modelo *</label>
              <input className="input" value={modelo} onChange={(e) => setModelo(e.target.value)} required />
            </div>
          </div>

          <div className="form-row">
            <div>
              <label className="label">BTU</label>
              <input className="input" value={btu} onChange={(e) => setBtu(e.target.value)} placeholder="Ej: 12000" />
            </div>
            <div>
              <label className="label">Tipo equipo</label>
              <select className="input" value={tipoEquipo} onChange={(e) => setTipoEquipo(e.target.value)}>
                {TIPOS_EQUIPO.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label className="label">Fecha instalación *</label>
              <input className="input" type="date" value={fechaInstalacion} onChange={(e) => setFechaInstalacion(e.target.value)} required />
            </div>
            <div>
              <label className="label">Meses garantía</label>
              <input className="input" type="number" min={0} value={mesesGarantia} onChange={(e) => setMesesGarantia(Number(e.target.value))} />
            </div>
          </div>
          {proximaMantencion && (
            <p className="proxima-mant">Próxima mantención (automático): {proximaMantencion}</p>
          )}

          <label className="label">Proveedor</label>
          <input className="input" value={proveedor} onChange={(e) => setProveedor(e.target.value)} />

          <div className="form-row">
            <div>
              <label className="label">Costo equipo ($)</label>
              <input className="input" type="number" min={0} value={costoEquipo || ''} onChange={(e) => setCostoEquipo(Number(e.target.value) || 0)} />
            </div>
            <div>
              <label className="label">Precio instalación ($)</label>
              <input className="input" type="number" min={0} value={precioInstalacion || ''} onChange={(e) => setPrecioInstalacion(Number(e.target.value) || 0)} />
            </div>
          </div>

          <label className="label">Notas</label>
          <textarea className="input" rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} />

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
