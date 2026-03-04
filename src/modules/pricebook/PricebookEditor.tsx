import { useState, useEffect } from 'react'
import type { PricebookItem, PricebookItemType } from '../../types/pricebook'
import { BTU_OPTIONS } from '../../types/pricebook'
import { createPricebookItem, updatePricebookItem } from '../../services/pricebook'
interface PricebookEditorProps {
  tecnicoId: string
  item: PricebookItem | null
  onClose: () => void
  onSaved: () => void
}

export function PricebookEditor({ tecnicoId, item, onClose, onSaved }: PricebookEditorProps) {
  const [type, setType] = useState<PricebookItemType>(item?.type ?? 'equipo')
  const [nombre, setNombre] = useState(item?.nombre ?? '')
  const [btu, setBtu] = useState<number | ''>(item?.btu ?? '')
  const [unidad, setUnidad] = useState(item?.unidad ?? '')
  const [precioVenta, setPrecioVenta] = useState(item?.precioVenta ?? 0)
  const [costo, setCosto] = useState(item?.costo ?? 0)
  const [activo, setActivo] = useState(item?.activo ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (item) {
      setType(item.type)
      setNombre(item.nombre)
      setBtu(item.btu ?? '')
      setUnidad(item.unidad ?? '')
      setPrecioVenta(item.precioVenta)
      setCosto(item.costo)
      setActivo(item.activo)
    } else {
      setType('equipo')
      setNombre('')
      setBtu('')
      setUnidad('')
      setPrecioVenta(0)
      setCosto(0)
      setActivo(true)
    }
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!nombre.trim()) {
      setError('Nombre es obligatorio')
      return
    }
    if (type === 'equipo' && !btu) {
      setError('BTU es obligatorio para equipos')
      return
    }
    setSaving(true)
    try {
      if (item) {
        await updatePricebookItem(item.id, {
          type,
          nombre: nombre.trim(),
          btu: type === 'equipo' ? Number(btu) : undefined,
          unidad: type === 'insumo' ? unidad || undefined : undefined,
          precioVenta: Number(precioVenta) || 0,
          costo: Number(costo) || 0,
          activo,
        })
      } else {
        await createPricebookItem(tecnicoId, {
          type,
          nombre: nombre.trim(),
          btu: type === 'equipo' ? Number(btu) : undefined,
          unidad: type === 'insumo' ? unidad || undefined : undefined,
          precioVenta: Number(precioVenta) || 0,
          costo: Number(costo) || 0,
          activo,
        })
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{item ? 'Editar ítem' : 'Nuevo ítem'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="label">Tipo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PricebookItemType)}
              className="input"
            >
              <option value="equipo">Equipo (por BTU)</option>
              <option value="servicio">Servicio</option>
              <option value="insumo">Insumo</option>
            </select>
          </div>
          <div>
            <label className="label">Nombre *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="input"
              placeholder={type === 'equipo' ? 'Ej: Split 12000 BTU' : type === 'servicio' ? 'Ej: Instalación estándar' : 'Ej: Tubo cobre'}
            />
          </div>
          {type === 'equipo' && (
            <div>
              <label className="label">BTU *</label>
              <select
                value={btu}
                onChange={(e) => setBtu(e.target.value === '' ? '' : Number(e.target.value))}
                className="input"
              >
                <option value="">Seleccionar</option>
                {BTU_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          )}
          {type === 'insumo' && (
            <div>
              <label className="label">Unidad</label>
              <input
                type="text"
                value={unidad}
                onChange={(e) => setUnidad(e.target.value)}
                className="input"
                placeholder="Ej: metro, unidad, kg"
              />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Precio venta (CLP)</label>
              <input type="number" min={0} value={precioVenta || ''} onChange={(e) => setPrecioVenta(Number(e.target.value) || 0)} className="input" />
            </div>
            <div>
              <label className="label">Costo (CLP)</label>
              <input type="number" min={0} value={costo || ''} onChange={(e) => setCosto(Number(e.target.value) || 0)} className="input" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" id="activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--color-primary)' }} />
            <label htmlFor="activo" className="label" style={{ marginBottom: 0 }}>Activo</label>
          </div>
          {error && <p style={{ fontSize: '0.9rem', color: 'var(--color-danger)' }}>{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', paddingTop: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancelar</button>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ opacity: saving ? 0.7 : 1 }}>{saving ? 'Guardando...' : (item ? 'Actualizar' : 'Crear')}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
