import { useState } from 'react'
import { seedDemo } from '../../seed/seedDemo'
import { seedProductosOfertas } from '../../seed/seedProductosOfertas'

interface DevToolsProps {
  tecnicoId: string | null
}

export function DevTools({ tecnicoId }: DevToolsProps) {
  const [loading, setLoading] = useState(false)
  const [loadingProd, setLoadingProd] = useState(false)
  const [done, setDone] = useState(false)
  const [doneProd, setDoneProd] = useState(false)

  if (import.meta.env.PROD) return null

  const handleSeedDemo = async () => {
    if (!tecnicoId) return
    setLoading(true)
    setDone(false)
    try {
      await seedDemo(tecnicoId)
      setDone(true)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSeedProductosOfertas = async () => {
    if (!tecnicoId) return
    setLoadingProd(true)
    setDoneProd(false)
    try {
      await seedProductosOfertas(tecnicoId)
      setDoneProd(true)
    } catch (err: unknown) {
      console.error(err)
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('permission') || msg.includes('Permission')) {
        console.warn(
          '[DevTools] Si ves "Missing or insufficient permissions": ' +
            '1) Debes estar logueado en el dashboard. ' +
            '2) Despliega las reglas de Firestore: firebase deploy --only firestore:rules'
        )
      }
    } finally {
      setLoadingProd(false)
    }
  }

  return (
    <div className="card" style={{ marginTop: '1.5rem', borderLeft: '4px solid var(--color-warning)' }}>
      <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Herramientas de desarrollo</p>
      <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
        Carga base de precios (5 equipos BTU, 1 servicio, 5 insumos), 2 clientes y 2 cotizaciones.
      </p>
      <button
        type="button"
        onClick={handleSeedDemo}
        disabled={!tecnicoId || loading}
        className="btn btn-ghost"
        style={{ marginRight: '0.5rem', opacity: !tecnicoId || loading ? 0.7 : 1 }}
      >
        {loading ? 'Cargando...' : 'Cargar datos demo'}
      </button>
      {done && <span style={{ fontSize: 12, color: 'var(--color-accent-dark)' }}>Listo.</span>}
      <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
          Productos y ofertas: config pública (WhatsApp), 2 productos visibles, 1 destacado, 1 oferta activa, 1 expirada.
        </p>
        <button
          type="button"
          onClick={handleSeedProductosOfertas}
          disabled={!tecnicoId || loadingProd}
          className="btn btn-ghost"
          style={{ opacity: !tecnicoId || loadingProd ? 0.7 : 1 }}
        >
          {loadingProd ? 'Cargando...' : 'Cargar productos y ofertas demo'}
        </button>
        {doneProd && <span style={{ fontSize: 12, color: 'var(--color-accent-dark)', marginLeft: 8 }}>Listo.</span>}
      </div>
    </div>
  )
}
