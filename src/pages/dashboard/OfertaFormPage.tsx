import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getProductos } from '../../services/productos'
import {
  getOfertaById,
  createOferta,
  updateOferta,
  calcularPrecioFinal,
} from '../../services/ofertas'
import type { Producto, DescuentoTipoOferta } from '../../types'
import type { OfertaCreate } from '../../services/ofertas'
import { formatCLP } from '../../utils/formatCLP'
import { startOfDay } from '../../utils/dates'

export function OfertaFormPage() {
  const { id } = useParams<{ id: string }>()
  const { tecnicoId } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(!!id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [productos, setProductos] = useState<Producto[]>([])
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null)
  const [form, setForm] = useState<Partial<OfertaCreate>>({
    productoId: '',
    titulo: '',
    descripcion: '',
    descuentoTipo: 'porcentaje',
    descuentoValor: 0,
    precioFinal: 0,
    fechaInicio: startOfDay(new Date()),
    fechaFin: startOfDay(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
    activa: true,
  })

  useEffect(() => {
    if (!tecnicoId) return
    getProductos(tecnicoId).then(setProductos)
  }, [tecnicoId])

  useEffect(() => {
    if (!id) return
    getOfertaById(id).then((o) => {
      if (o) {
        setForm({
          productoId: o.productoId,
          titulo: o.titulo,
          descripcion: o.descripcion,
          descuentoTipo: o.descuentoTipo,
          descuentoValor: o.descuentoValor,
          precioFinal: o.precioFinal,
          fechaInicio: o.fechaInicio,
          fechaFin: o.fechaFin,
          activa: o.activa,
        })
      }
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    const prod = form.productoId
      ? productos.find((p) => p.id === form.productoId)
      : null
    setProductoSeleccionado(prod ?? null)
  }, [form.productoId, productos])

  useEffect(() => {
    if (!productoSeleccionado) return
    const final = calcularPrecioFinal(
      productoSeleccionado.precioLista,
      (form.descuentoTipo as DescuentoTipoOferta) ?? 'porcentaje',
      form.descuentoValor ?? 0
    )
    setForm((f) => ({ ...f, precioFinal: final }))
  }, [
    productoSeleccionado?.id,
    productoSeleccionado?.precioLista,
    form.descuentoTipo,
    form.descuentoValor,
  ])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!tecnicoId) return
    if (!form.productoId?.trim()) {
      setError('Debes seleccionar un producto')
      return
    }
    if (!form.titulo?.trim()) {
      setError('Título es obligatorio')
      return
    }
    if ((form.descuentoValor ?? 0) <= 0) {
      setError('El descuento debe ser mayor a 0')
      return
    }
    const inicio =
      form.fechaInicio instanceof Date
        ? form.fechaInicio
        : new Date(form.fechaInicio)
    const fin =
      form.fechaFin instanceof Date ? form.fechaFin : new Date(form.fechaFin)
    if (fin < inicio) {
      setError('La fecha fin debe ser mayor o igual a la fecha inicio')
      return
    }
    setSaving(true)
    try {
      const payload: OfertaCreate = {
        productoId: form.productoId!,
        titulo: form.titulo!.trim(),
        descripcion: form.descripcion ?? '',
        descuentoTipo: (form.descuentoTipo as DescuentoTipoOferta) ?? 'porcentaje',
        descuentoValor: form.descuentoValor ?? 0,
        precioFinal: form.precioFinal ?? 0,
        fechaInicio: inicio,
        fechaFin: fin,
        activa: form.activa ?? true,
      }
      if (id) {
        await updateOferta(id, payload)
      } else {
        await createOferta(tecnicoId, payload)
      }
      navigate('/dashboard/ofertas')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <Link
        to="/dashboard/ofertas"
        className="btn btn-ghost"
        style={{ marginBottom: '1rem', fontSize: '0.9rem' }}
      >
        <ArrowLeft size={18} />
        Volver a ofertas
      </Link>
      <div className="card">
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>
          {id ? 'Editar oferta' : 'Nueva oferta'}
        </h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="label">Producto *</label>
            <select
              value={form.productoId ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, productoId: e.target.value }))}
              className="input"
            >
              <option value="">Seleccionar producto</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.btu} BTU) – {formatCLP(p.precioLista)}
                  {!p.visible && ' [no visible]'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Título *</label>
            <input
              type="text"
              value={form.titulo ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
              className="input"
              placeholder="Ej: Promo instalación 12.000 BTU"
            />
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea
              value={form.descripcion ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              className="input"
              rows={2}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Tipo descuento</label>
              <select
                value={form.descuentoTipo ?? 'porcentaje'}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    descuentoTipo: e.target.value as DescuentoTipoOferta,
                  }))
                }
                className="input"
              >
                <option value="porcentaje">Porcentaje</option>
                <option value="monto">Monto fijo</option>
              </select>
            </div>
            <div>
              <label className="label">Valor descuento *</label>
              <input
                type="number"
                min={0}
                step={form.descuentoTipo === 'porcentaje' ? 1 : 100}
                value={form.descuentoValor ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    descuentoValor: Number(e.target.value) || 0,
                  }))
                }
                className="input"
              />
              {form.descuentoTipo === 'porcentaje' && (
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}> %</span>
              )}
            </div>
          </div>
          {productoSeleccionado && (
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
              Precio lista: {formatCLP(productoSeleccionado.precioLista)} → Precio
              final: <strong>{formatCLP(form.precioFinal ?? 0)}</strong>
            </p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Fecha inicio</label>
              <input
                type="date"
                value={
                  form.fechaInicio instanceof Date
                    ? form.fechaInicio.toISOString().slice(0, 10)
                    : form.fechaInicio
                    ? new Date(form.fechaInicio).toISOString().slice(0, 10)
                    : ''
                }
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    fechaInicio: startOfDay(new Date(e.target.value)),
                  }))
                }
                className="input"
              />
            </div>
            <div>
              <label className="label">Fecha fin</label>
              <input
                type="date"
                value={
                  form.fechaFin instanceof Date
                    ? form.fechaFin.toISOString().slice(0, 10)
                    : form.fechaFin
                    ? new Date(form.fechaFin).toISOString().slice(0, 10)
                    : ''
                }
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    fechaFin: startOfDay(new Date(e.target.value)),
                  }))
                }
                className="input"
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={form.activa ?? true}
                onChange={(e) => setForm((f) => ({ ...f, activa: e.target.checked }))}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              Oferta activa (visible en sitio si está en vigencia)
            </label>
          </div>
          {error && (
            <p style={{ color: 'var(--color-danger)', fontSize: 14 }}>{error}</p>
          )}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ opacity: saving ? 0.7 : 1 }}
            >
              {saving ? 'Guardando...' : id ? 'Actualizar' : 'Crear oferta'}
            </button>
            <Link to="/dashboard/ofertas" className="btn btn-ghost">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
