import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { QuoteWizard } from '../../modules/quotes/QuoteWizard'

export function NuevaCotizacionPage() {
  const { tecnicoId } = useAuth()

  if (!tecnicoId) return null

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <Link
        to="/dashboard/cotizaciones"
        className="btn btn-ghost"
        style={{ marginBottom: '1rem', fontSize: '0.9rem' }}
      >
        <ArrowLeft size={18} />
        Volver a cotizaciones
      </Link>
      <QuoteWizard tecnicoId={tecnicoId} />
    </div>
  )
}
