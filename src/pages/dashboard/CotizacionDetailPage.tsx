import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Send, History } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import {
  getCotizacionById,
  getHistorial,
  updateCotizacion,
  changeEstado,
} from '../../services/quotes'
import type { Cotizacion, CotizacionEstado } from '../../types/quotes'
import { computeTotals } from '../../utils/quotesCalc'
import { buildWhatsAppUrl } from '../../utils/whatsapp'
import { formatCLP } from '../../utils/formatCLP'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { QuoteItemsEditor } from '../../modules/quotes/QuoteItemsEditor'
import { COTIZACION_ESTADOS } from '../../types/quotes'
import type { CotizacionHistorialEntry } from '../../types/quotes'

const BLOCKED_EDIT: CotizacionEstado[] = ['finalizada', 'cancelada']

export function CotizacionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { tecnicoId } = useAuth()
  const [cot, setCot] = useState<Cotizacion | null>(null)
  const [historial, setHistorial] = useState<CotizacionHistorialEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [newEstado, setNewEstado] = useState<CotizacionEstado | ''>('')
  const [nota, setNota] = useState('')
  const [updating, setUpdating] = useState(false)
  const [savingItems, setSavingItems] = useState(false)

  useEffect(() => {
    if (!id) return
    getCotizacionById(id).then((c) => {
      setCot(c)
      setLoading(false)
    })
    getHistorial(id).then(setHistorial)
  }, [id])

  const canEdit = cot && tecnicoId && !BLOCKED_EDIT.includes(cot.estado)

  const handleChangeEstado = async () => {
    if (!id || !tecnicoId || !newEstado) return
    setUpdating(true)
    try {
      await changeEstado(id, tecnicoId, newEstado as CotizacionEstado, nota || undefined)
      const updated = await getCotizacionById(id)
      setCot(updated)
      getHistorial(id).then(setHistorial)
      setNewEstado('')
      setNota('')
    } finally {
      setUpdating(false)
    }
  }

  const handleItemsChange = (
    items: Cotizacion['items'],
    totals: { subtotal: number; total: number; costoTotal: number; margenBruto: number; margenPct: number }
  ) => {
    if (!cot || !id) return
    setSavingItems(true)
    updateCotizacion(id, {
      items,
      subtotal: totals.subtotal,
      total: totals.total,
      costoTotal: totals.costoTotal,
      margenBruto: totals.margenBruto,
      margenPct: totals.margenPct,
    })
      .then(() => getCotizacionById(id).then(setCot))
      .finally(() => setSavingItems(false))
  }

  const handleSendWhatsApp = () => {
    if (!cot) return
    const tel = cot.cliente.telefono.replace(/\D/g, '')
    if (!tel) return
    const vigencia = cot.vencimientoAt
      ? new Date(cot.vencimientoAt).toLocaleDateString('es-CL')
      : new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString('es-CL')
    const lineas = cot.items.map((it) => `• ${it.nombre} x${it.cantidad}: ${formatCLP(it.subtotalLinea)}`)
    const mensaje = `Hola ${cot.cliente.nombre}, te comparto cotización ${cot.numero}.
${lineas.join('\n')}
Total: ${formatCLP(cot.total)}
Vigencia: ${vigencia}
Quedo atento.`
    window.open(buildWhatsAppUrl(cot.cliente.telefono, mensaje), '_blank')
  }

  if (loading || !cot) {
    return (
      <div style={{ padding: '1rem' }}>
        {!cot && !loading && <p style={{ color: 'var(--color-text-muted)' }}>Cotización no encontrada</p>}
        {loading && <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <Link to="/dashboard/cotizaciones" className="btn btn-ghost" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
        <ArrowLeft size={18} />
        Volver a cotizaciones
      </Link>

      <div className="page-header">
        <div>
          <h1 className="page-title">{cot.numero}</h1>
          <div style={{ marginTop: '0.25rem' }}>
            <StatusBadge estado={cot.estado} />
          </div>
        </div>
        {cot.cliente.telefono.replace(/\D/g, '') && (
          <button type="button" onClick={handleSendWhatsApp} className="btn btn-accent">
            <Send size={18} />
            Enviar por WhatsApp
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text)' }}>Cliente</h2>
          <p style={{ fontWeight: 600 }}>{cot.cliente.nombre}</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{cot.cliente.telefono}</p>
          {cot.cliente.correo && <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{cot.cliente.correo}</p>}
          {cot.cliente.direccion && <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{cot.cliente.direccion}</p>}
        </div>
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text)' }}>Totales</h2>
          <div style={{ fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Subtotal</span>
              <span>{formatCLP(cot.subtotal)}</span>
            </div>
            {cot.descuentoValor > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Descuento</span>
                <span>
                  {cot.descuentoTipo === 'porcentaje' ? `${cot.descuentoValor}%` : formatCLP(cot.descuentoValor)}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginTop: '0.25rem' }}>
              <span>Total</span>
              <span>{formatCLP(cot.total)}</span>
            </div>
            {cot.costoTotal != null && cot.costoTotal > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                  <span>Costo</span>
                  <span>{formatCLP(cot.costoTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-accent-dark)', marginTop: '0.25rem' }}>
                  <span>Margen</span>
                  <span>
                    {formatCLP(cot.margenBruto ?? 0)} ({cot.margenPct?.toFixed(1)}%)
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text)' }}>Ítems</h2>
        {tecnicoId && (
          <QuoteItemsEditor
            tecnicoId={tecnicoId}
            items={cot.items}
            descuentoTipo={cot.descuentoTipo}
            descuentoValor={cot.descuentoValor}
            onChange={handleItemsChange}
            readOnly={!canEdit}
          />
        )}
        {savingItems && <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Guardando...</p>}
      </div>

      {!BLOCKED_EDIT.includes(cot.estado) && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text)' }}>Cambiar estado</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '0.75rem' }}>
            <div>
              <label className="label">Nuevo estado</label>
              <select
                value={newEstado}
                onChange={(e) => setNewEstado(e.target.value as CotizacionEstado | '')}
                className="input"
                style={{ width: 'auto', minWidth: 160 }}
              >
                <option value="">Seleccionar</option>
                {COTIZACION_ESTADOS.filter((e) => e !== cot.estado).map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
            <div style={{ minWidth: 200 }}>
              <label className="label">Nota (opcional)</label>
              <input
                type="text"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                placeholder="Ej: Cliente aceptó precio"
                className="input"
              />
            </div>
            <button
              type="button"
              onClick={handleChangeEstado}
              disabled={!newEstado || updating}
              className="btn btn-primary"
              style={{ opacity: !newEstado || updating ? 0.7 : 1 }}
            >
              {updating ? 'Actualizando...' : 'Cambiar'}
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={20} />
          Historial
        </h2>
        {historial.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Sin cambios de estado aún.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {historial.map((h, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', padding: '0.35rem 0', borderBottom: '1px solid var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{h.from} → {h.to}</span>
                {h.nota && <span style={{ color: 'var(--color-text-muted)' }}>· {h.nota}</span>}
                <span style={{ marginLeft: 'auto', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  {new Date(h.createdAt).toLocaleString('es-CL')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
