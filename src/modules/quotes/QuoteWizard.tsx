import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClientes } from '../../services/clientes'
import { createCotizacion, changeEstado } from '../../services/quotes'
import type { Cliente } from '../../types'
import type { CotizacionClienteSnapshot, CotizacionItem, CotizacionEstado, DescuentoTipo } from '../../types/quotes'
import { computeTotals } from '../../utils/quotesCalc'
import { buildWhatsAppUrl } from '../../utils/whatsapp'
import { formatCLP } from '../../utils/formatCLP'
import { QuoteItemsEditor } from './QuoteItemsEditor'
import { ArrowRight, ArrowLeft, Send, Check } from 'lucide-react'

interface QuoteWizardProps {
  tecnicoId: string
}

type Step = 1 | 2 | 3

export function QuoteWizard({ tecnicoId }: QuoteWizardProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(1)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [clienteId, setClienteId] = useState('')
  const [clienteLibre, setClienteLibre] = useState<CotizacionClienteSnapshot>({
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
  })
  const [items, setItems] = useState<CotizacionItem[]>([])
  const [descuentoTipo, setDescuentoTipo] = useState<DescuentoTipo | undefined>(undefined)
  const [descuentoValor, setDescuentoValor] = useState(0)
  const [totals, setTotals] = useState({
    subtotal: 0,
    total: 0,
    costoTotal: 0,
    margenBruto: 0,
    margenPct: 0,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!tecnicoId) return
    getClientes(tecnicoId).then(setClientes)
  }, [tecnicoId])

  const clienteSnapshot = (): CotizacionClienteSnapshot => {
    if (clienteId) {
      const c = clientes.find((x) => x.id === clienteId)
      if (c)
        return {
          clienteId: c.id,
          nombre: c.nombre,
          telefono: c.telefono,
          correo: c.correo,
          direccion: c.direccion,
        }
    }
    return clienteLibre
  }

  const canNextStep1 = () => {
    const snap = clienteSnapshot()
    return snap.nombre.trim() && snap.telefono.trim()
  }

  const handleItemsChange = (
    newItems: CotizacionItem[],
    t: { subtotal: number; total: number; costoTotal: number; margenBruto: number; margenPct: number }
  ) => {
    setItems(newItems)
    setTotals(t)
  }

  const handleSave = async (estadoInicial: CotizacionEstado) => {
    setError('')
    const snap = clienteSnapshot()
    if (!snap.nombre.trim() || !snap.telefono.trim()) {
      setError('Cliente: nombre y teléfono son obligatorios')
      return
    }
    if (items.length === 0) {
      setError('Agrega al menos un ítem')
      return
    }
    setSaving(true)
    try {
      const { total, subtotal, costoTotal, margenBruto, margenPct } = computeTotals(
        items,
        descuentoTipo,
        descuentoValor
      )
      const id = await createCotizacion(tecnicoId, {
        estado: estadoInicial,
        cliente: snap,
        items,
        descuentoTipo,
        descuentoValor,
        subtotal,
        total,
        costoTotal,
        margenBruto,
        margenPct,
        enviadaAt: estadoInicial === 'enviada' ? new Date() : undefined,
      })
      navigate(`/dashboard/cotizaciones/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleSendWhatsApp = () => {
    const snap = clienteSnapshot()
    const tel = snap.telefono.replace(/\D/g, '')
    if (!tel) return
    const vigencia = new Date()
    vigencia.setDate(vigencia.getDate() + 15)
    const lineas = items.map((it) => `• ${it.nombre} x${it.cantidad}: ${formatCLP(it.subtotalLinea)}`)
    const mensaje = `Hola ${snap.nombre}, te comparto cotización.
${lineas.join('\n')}
Total: ${formatCLP(totals.total)}
Vigencia: ${vigencia.toLocaleDateString('es-CL')}
Quedo atento.`
    const url = buildWhatsAppUrl(snap.telefono, mensaje)
    window.open(url, '_blank')
  }

  const steps = [
        { num: 1, label: 'Cliente' },
        { num: 2, label: 'Ítems' },
        { num: 3, label: 'Resumen' },
      ]

  return (
    <div className="quote-wizard">
      <div className="quote-wizard-stepper">
        {steps.map((s, i) => (
          <div key={s.num} className="quote-wizard-step">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span
                className={`quote-wizard-step__circle ${
                  step > s.num ? 'done' : step === s.num ? 'current' : 'pending'
                }`}
              >
                {step > s.num ? <Check size={18} strokeWidth={2.5} /> : s.num}
              </span>
              <span className={`quote-wizard-step__label ${step >= s.num ? 'active' : 'pending'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`quote-wizard-connector ${step > s.num ? 'done' : 'pending'}`}
              />
            )}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="quote-wizard-panel">
          <h2>Cliente</h2>
          <div className="quote-wizard-fields" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="label">Usar cliente existente</label>
              <select
                value={clienteId}
                onChange={(e) => {
                  setClienteId(e.target.value)
                  if (e.target.value) {
                    const c = clientes.find((x) => x.id === e.target.value)
                    if (c)
                      setClienteLibre({
                        nombre: c.nombre,
                        telefono: c.telefono,
                        correo: c.correo,
                        direccion: c.direccion,
                      })
                  }
                }}
                className="input"
              >
                <option value="">-- Cliente libre (no guardar) --</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="label">Nombre *</label>
                <input
                  type="text"
                  value={clienteSnapshot().nombre}
                  onChange={(e) => {
                    setClienteLibre((p) => ({ ...p, nombre: e.target.value }))
                    if (clienteId) setClienteId('')
                  }}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Teléfono *</label>
                <input
                  type="text"
                  value={clienteSnapshot().telefono}
                  onChange={(e) => {
                    setClienteLibre((p) => ({ ...p, telefono: e.target.value }))
                    if (clienteId) setClienteId('')
                  }}
                  className="input"
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="label">Correo</label>
                <input
                  type="email"
                  value={clienteSnapshot().correo}
                  onChange={(e) => setClienteLibre((p) => ({ ...p, correo: e.target.value }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Dirección</label>
                <input
                  type="text"
                  value={clienteSnapshot().direccion ?? ''}
                  onChange={(e) => setClienteLibre((p) => ({ ...p, direccion: e.target.value }))}
                  className="input"
                />
              </div>
            </div>
          </div>
          <div className="quote-wizard-actions" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={!canNextStep1()}
              className="btn btn-primary"
              style={{ opacity: canNextStep1() ? 1 : 0.5 }}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="quote-wizard-panel">
          <h2>Ítems y descuento</h2>
          <QuoteItemsEditor
            tecnicoId={tecnicoId}
            items={items}
            descuentoTipo={descuentoTipo}
            descuentoValor={descuentoValor}
            onChange={(newItems, t) => {
              setItems(newItems)
              setTotals(t)
            }}
          />
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <label className="label" style={{ marginBottom: 0 }}>Descuento</label>
            <select
              value={descuentoTipo ?? ''}
              onChange={(e) =>
                setDescuentoTipo(
                  e.target.value === '' ? undefined : (e.target.value as DescuentoTipo)
                )
              }
              className="input"
              style={{ width: 'auto' }}
            >
              <option value="">Ninguno</option>
              <option value="monto">Monto</option>
              <option value="porcentaje">Porcentaje</option>
            </select>
            {(descuentoTipo === 'monto' || descuentoTipo === 'porcentaje') && (
              <input
                type="number"
                min={0}
                value={descuentoValor}
                onChange={(e) => setDescuentoValor(Number(e.target.value) || 0)}
                className="input"
                style={{ width: 100 }}
              />
            )}
          </div>
          <div className="quote-wizard-actions" style={{ justifyContent: 'space-between', marginTop: '1.5rem' }}>
            <button type="button" onClick={() => setStep(1)} className="btn btn-ghost">
              <ArrowLeft size={18} />
              Atrás
            </button>
            <button type="button" onClick={() => setStep(3)} className="btn btn-primary">
              Siguiente
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="quote-wizard-panel">
          <h2>Resumen</h2>
          <div className="quote-wizard-summary-box">
            <p>
              Cliente: <strong>{clienteSnapshot().nombre}</strong> · {clienteSnapshot().telefono}
            </p>
          </div>
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span>Subtotal</span>
              <span>{formatCLP(totals.subtotal)}</span>
            </div>
            {(descuentoTipo === 'monto' || descuentoTipo === 'porcentaje') && descuentoValor > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                <span>Descuento</span>
                <span>
                  {descuentoTipo === 'porcentaje' ? `${descuentoValor}%` : formatCLP(descuentoValor)}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginTop: '0.5rem' }}>
              <span>Total</span>
              <span>{formatCLP(totals.total)}</span>
            </div>
            {totals.costoTotal > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                <span>Margen</span>
                <span>
                  {formatCLP(totals.margenBruto)} ({totals.margenPct.toFixed(1)}%)
                </span>
              </div>
            )}
          </div>
          {error && <p style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--color-danger)' }}>{error}</p>}
          <div className="quote-wizard-actions">
            <button
              type="button"
              onClick={() => handleSave('borrador')}
              disabled={saving}
              className="btn btn-ghost"
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              Guardar como borrador
            </button>
            <button
              type="button"
              onClick={() => handleSave('enviada')}
              disabled={saving}
              className="btn btn-primary"
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              Guardar y marcar enviada
            </button>
            {clienteSnapshot().telefono.replace(/\D/g, '') && (
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="btn btn-accent"
              >
                <Send size={18} />
                Enviar por WhatsApp
              </button>
            )}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn btn-ghost"
              style={{ fontSize: '0.9rem' }}
            >
              ← Atrás a ítems
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
